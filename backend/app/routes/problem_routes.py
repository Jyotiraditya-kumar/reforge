from flask import Blueprint, request, jsonify
from app.models import db
from app.models.models import (
    Problem,
    Tag,
    Grouping,
    UserProblem,
    Workspace,UserWorkspaceSetting
)
from datetime import datetime, timedelta, timezone
from flask_login import login_required, current_user
from sqlalchemy import asc, desc, or_, text,func
from sqlalchemy.orm import contains_eager,joinedload
from sqlalchemy import cast, Date,True_,Boolean,Integer
from datetime import date
from app.utils.decorators import cache_response, de_cache

problems_bp = Blueprint('problems', __name__)

from sqlalchemy import func

from sqlalchemy import func, or_

from sqlalchemy import and_, or_, func, cast, Integer, Boolean

@problems_bp.route('/all', methods=['GET'])
@cache_response(timeout=6000)
def get_problems():
    ws_id = request.args.get('workspace_id', type=int)
    grouping_id = request.args.get('grouping_id', type=int)
    search = request.args.get('search', '')
    sort = request.args.get('sort', 'next_review_asc')
    due_only = request.args.get('dueOnly') == 'true'
    hide_completed = request.args.get('hideCompleted') == 'true'
    page = request.args.get('page', 1, type=int)
    page_size = request.args.get('page_size', 12, type=int)
    curated_list = request.args.get('list')
    company = request.args.get('company')
    
    workspace = db.session.query(Workspace).filter_by(id=ws_id).first_or_404()
    config = workspace.config or {}
    if current_user.is_authenticated:
        personal = db.session.get(UserWorkspaceSetting, (current_user.id, ws_id))
        if personal and personal.personal_config:
            config.update(personal.personal_config)
    virtual_filters = config.get('virtual_filters', [])

    query = db.session.query(Problem).options(
        joinedload(Problem.groupings), 
        joinedload(Problem.tags)
    ).filter(Problem.workspace_id == ws_id)

    if current_user.is_authenticated:
        query = query.outerjoin(
            UserProblem, 
            (UserProblem.problem_id == Problem.id) & (UserProblem.user_id == current_user.id)
        )

    if grouping_id:
        subgroup_ids = db.session.query(Grouping.id).filter(
            or_(Grouping.id == grouping_id, Grouping.parent_id == grouping_id)
        ).all()
        ids = [sid[0] for sid in subgroup_ids]        
        query = query.join(Problem.groupings).filter(Grouping.id.in_(ids))

    if due_only and current_user.is_authenticated:
        now = datetime.now(timezone.utc)
        query = query.filter(UserProblem.next_review <= now)
    
    if hide_completed:
        query = query.filter(
            or_(
                UserProblem.id == None,
                ~UserProblem.status.in_(["Completed", "Mastered", "Solved"]),
            )
        )

    selected_topic_ids = request.args.get('topic')
    selected_company_ids = request.args.get('company')
    company_topic_ids=[]
    if selected_topic_ids:
        t_ids = [int(tid) for tid in selected_topic_ids.split(',')]
        company_topic_ids=company_topic_ids+t_ids
    if selected_company_ids:
        c_ids = [int(cid) for cid in selected_company_ids.split(',')]
        company_topic_ids=company_topic_ids+c_ids
    if company_topic_ids:
        query = query.join(Problem.tags).filter(Tag.id.in_(company_topic_ids))
        query = query.group_by(Problem.id, UserProblem.id).having(
            func.count(Tag.id) == len(company_topic_ids)
        )

    for v_def in virtual_filters:
        tag_type = v_def['tag_type']
        path = v_def['path']
        val = request.args.get(tag_type)
        if val:
            val_list = val.split(',')
            query = query.filter(Problem.metadata_bag[path].astext.in_(val_list))

    if search:
        query = query.filter(Problem.title.ilike(f'%{search}%'))

    if curated_list:
        query = query.filter(Problem.metadata_bag[f'is_{curated_list}'].astext.cast(Boolean).is_(True))

    natural_sort_raw = func.regexp_replace(Problem.title, r'[^0-9]', '', 'g')
    natural_sort_key = func.cast(
        func.coalesce(func.nullif(natural_sort_raw, ''), '0'), 
        Integer
    )
    if sort == 'next_review_asc' and current_user.is_authenticated:
        query = query.order_by(UserProblem.next_review.asc().nullslast(), natural_sort_key)
    elif sort == 'difficulty_asc':
        query = query.order_by(Problem.metadata_bag['difficulty'].astext.asc(), natural_sort_key)
    else:
        query = query.order_by(natural_sort_key)

    pagination = query.paginate(page=page, per_page=page_size, error_out=False)
    
    return jsonify({
        "problems": [p.to_dict(user_id=current_user.id if current_user.is_authenticated else None) for p in pagination.items],
        "total_pages": pagination.pages,
        "total_items": pagination.total
    })

@problems_bp.route('/patterns', methods=['GET'])
@login_required
@cache_response(timeout=6000)
def get_mastery_stats():
    workspace_id = request.args.get('workspace_id', type=int)
    parent_id = request.args.get('parent_id', type=int)

    if not workspace_id:
        return jsonify({"error": "workspace_id is required"}), 400

    mastery_query = text("""
        WITH RECURSIVE hierarchy_tree AS (
    SELECT 
        id AS top_level_parent_id,
        id AS current_group_id,
        name AS current_group_name,
        0 as depth
    FROM public.groupings
    WHERE workspace_id = :workspace_id
      AND (:parent_id IS NULL AND parent_id IS NULL OR parent_id = :parent_id)
    AND LOWER(name) NOT LIKE '%general dsa%'

    UNION ALL

    SELECT 
        ht.top_level_parent_id,
        g.id AS current_group_id,
        g.name AS current_group_name,
        ht.depth + 1
    FROM public.groupings g
    JOIN hierarchy_tree ht ON g.parent_id = ht.current_group_id
),
user_prog AS (
    SELECT 
        up.problem_id, 
        up.id AS user_problem_id,
        up.status, 
        up.next_review,
        up.last_reviewed,
        CASE
            WHEN up.last_reviewed IS NULL THEN 'Never'
            ELSE 
                CASE
                    WHEN (NOW()::date - up.last_reviewed::date) = 0 THEN 'Today'
                    WHEN (NOW()::date - up.last_reviewed::date) = 1 THEN 'Yesterday'
                    ELSE ((NOW()::date - up.last_reviewed::date)::text || ' days ago')
                END 
        END AS last_completed_relative
    FROM public.user_problems up
    WHERE up.user_id = :user_id
),
subgroup_data AS (
    SELECT 
        ht.top_level_parent_id,
        ht.current_group_id,
        ht.current_group_name,
        jsonb_agg(
            jsonb_build_object(
                'id', p.id,
                'title', p.title,
                'link', p.link,
                'metadata_bag', p.metadata_bag,
                'status', COALESCE(up.status, 'New'),
                'next_review', up.next_review,
                'last_reviewed',up.last_reviewed,
                'last_completed_relative',up.last_completed_relative,
                'history', COALESCE(
                    (SELECT jsonb_agg(jsonb_build_object('reviewed_at', rs.reviewed_at, 'rating', rs.rating) ORDER BY rs.reviewed_at DESC) 
                     FROM public.review_sessions rs WHERE rs.user_problem_id = up.user_problem_id),
                '[]'::jsonb)
            ) ORDER BY p.id ASC
        ) AS problems_list,
        COUNT(p.id) AS sub_total,
        COUNT(CASE WHEN up.status = 'Mastered' THEN 1 END) AS sub_mastered,
        COUNT(CASE WHEN up.next_review <= NOW() THEN 1 END) AS sub_overdue
    FROM public.problems p
    JOIN public.problem_groupings pg ON p.id = pg.problem_id
    JOIN hierarchy_tree ht ON pg.grouping_id = ht.current_group_id
    LEFT JOIN user_prog up ON p.id = up.problem_id
    GROUP BY ht.top_level_parent_id, ht.current_group_id, ht.current_group_name 
),
parent_totals AS (
    SELECT 
        top_level_parent_id,
        SUM(sub_total) as total,
        SUM(sub_mastered) as mastered,
        SUM(sub_overdue) as overdue
    FROM subgroup_data
    GROUP BY top_level_parent_id
)
SELECT 
    jsonb_agg(
        jsonb_build_object(
            'id', g.id,
            'name', g.name,
            'stats', jsonb_build_object(
                'total', pt.total,
                'mastered', pt.mastered,
                'overdue', pt.overdue,
                'progress', CASE WHEN pt.total > 0 THEN ROUND((pt.mastered::float / pt.total::float) * 100) ELSE 0 END
            ),
            'subgroups', (
                SELECT jsonb_agg(
                    jsonb_build_object(
                        'id', sd.current_group_id,
                        'name', sd.current_group_name,
                        'is_fully_cleared', (sd.sub_total > 0 AND sd.sub_total = sd.sub_mastered AND sd.sub_overdue = 0),
                        'problems', sd.problems_list
                    ) ORDER BY sd.current_group_id ASC
                ) 
                FROM subgroup_data sd 
                WHERE sd.top_level_parent_id = g.id
            )
        ) ORDER BY g.id ASC
    )
FROM public.groupings g
JOIN parent_totals pt ON g.id = pt.top_level_parent_id;
    """)

    try:
        result = db.session.execute(mastery_query, {
            "workspace_id": workspace_id,
            "user_id": current_user.id,
            "parent_id": parent_id
        }).scalar()
        
        return jsonify(result)

    except Exception as e:
        print(f"Mastery API Error: {str(e)}")
        return jsonify({"error": "Internal Server Error"}), 500

@problems_bp.route('/<int:id>', methods=['PUT'])
@de_cache("/problems/all*")    
@de_cache("/problems/patterns*")
def update_problem(id):
    p = db.session.query(Problem).get_or_404(id)
    data = request.json
    
    if 'metadata_bag' in data:
        p.metadata_bag = {**p.metadata_bag, **data['metadata_bag']}
    
    if 'grouping_id' in data:
        p.grouping_id = data['grouping_id']
    
    db.session.commit()
    return jsonify({"message": "Updated", "id": p.id})


