import json
import paramiko
import os
from sqlalchemy import text, create_engine
from app import db, create_app
from app.models import Workspace, Grouping, Problem, Tag, User, UserProblem, ReviewSession
from contextlib import contextmanager
from sshtunnel import SSHTunnelForwarder

if not hasattr(paramiko, 'DSSKey'):
    paramiko.DSSKey = paramiko.RSAKey

# SSH & REMOTE CONFIG
SSH_HOST = "jrtyagi.duckdns.org"
SSH_USER = "ubuntu"
SSH_PKEY = "~/.ssh/test_server.pem"
REMOTE_DB_URI = "postgresql://user:password@localhost:5439/dsa_tracker"

@contextmanager
def remote_db_session():
    aws_key = paramiko.RSAKey.from_private_key_file(os.path.expanduser(SSH_PKEY))
    with SSHTunnelForwarder(
        (SSH_HOST, 22),
        ssh_username=SSH_USER,
        ssh_pkey=aws_key,
        remote_bind_address=("localhost", 5432),
        local_bind_address=("127.0.0.1", 5439)
    ) as tunnel:
        engine = create_engine(REMOTE_DB_URI)
        with engine.connect() as connection:
            yield connection

def get_or_create_grouping(name, workspace_id, parent_id=None):
    if not name: return None
    grouping = db.session.query(Grouping).filter_by(name=name, workspace_id=workspace_id, parent_id=parent_id).first()
    if not grouping:
        grouping = Grouping(name=name, workspace_id=workspace_id, parent_id=parent_id)
        db.session.add(grouping)
        db.session.flush()
    return grouping

def get_or_create_tag(name, workspace_id, tag_type="topic"):
    tag = db.session.query(Tag).filter_by(name=name, workspace_id=workspace_id, tag_type=tag_type).first()
    if not tag:
        tag = Tag(name=name, workspace_id=workspace_id, tag_type=tag_type)
        db.session.add(tag)
        db.session.flush()
    return tag

def migrate():
    user_map = {} 
    problem_map = {}
    up_map = {}

    dsa_config = {
        "color": "indigo",
        "fields": ["difficulty", "company"],
        "labels": {"grouping": "Patterns"},
        "curated_lists": [
            {
                "id": "lc",
                "label": "LeetCode Lists",
                "options": [{"label": "Blind 75", "value": "blind75"},{"label": "NeetCode 150", "value": "neetcode150"}],
            }
        ],
        "virtual_filters": [{ "label": 'Difficulty', "tag_type": 'difficulty', "path": 'difficulty' }],
        "filterable_tag_types": ["topic", "company",'difficulty'],
    }
    gate_config = {
        "color": "violet",
        "fields": ["marks", "year"],
        "labels": {"grouping": "Subjects"},
        "curated_lists": [],
        "virtual_filters": [
            {"path": "year", "label": "Year", "tag_type": "year"},
            {"path": "marks", "label": "Marks", "tag_type": "marks"},
        ],
        "filterable_tag_types": ["topic", "year", "marks"],
    }

    dsa_ws = db.session.query(Workspace).filter_by(key="dsa").first()
    if not dsa_ws:
        dsa_ws = Workspace(name="DSA Leetcode", key="dsa", config=dsa_config)
        db.session.add(dsa_ws)
    else:
        dsa_ws.config = dsa_config # Update config if workspace exists

    gate_ws = db.session.query(Workspace).filter_by(key="gate").first()
    if not gate_ws:
        gate_ws = Workspace(name="GATE CSE", key="gate", config=gate_config)
        db.session.add(gate_ws)
    else:
        gate_ws.config = gate_config

    db.session.flush()

    with remote_db_session() as remote:
        print("👤 Mapping User Identities...")
        users = remote.execute(text("""SELECT id, username, password_hash, "name", is_admin, profile_picture, preferences FROM public."user";""")).fetchall()
        for u in users:
            new_u = User(username=u.username, password_hash=u.password_hash, is_admin=u.is_admin, profile_picture=u.profile_picture, preferences=u.preferences)
            db.session.add(new_u)
            db.session.flush()
            user_map[u.id] = new_u.id

        print("📡 Ingesting DSA Problems & Multi-Groupings...")
        p_query = text("""
            SELECT p.id as old_id, p.title, p.link, p.is_locked, d.name as diff, 
                   sub.name as sub_name, pat.name as pat_name,is_blind75, is_neetcode150,review_interval,title_slug,mirror_links,
                   ARRAY(SELECT t.name FROM tag t JOIN problem_tags pt ON t.id = pt.tag_id WHERE pt.problem_id = p.id) as tags,
                   ARRAY(SELECT c.name FROM company c JOIN company_tags pc ON c.id = pc.company_id WHERE pc.problem_id = p.id) as company_names
            FROM problem p
            LEFT JOIN difficulty d ON p.difficulty_id = d.id
            LEFT JOIN subtopic_problems sp ON p.id = sp.problem_id
            LEFT JOIN subtopics sub ON sp.subtopic_id = sub.id
            LEFT JOIN patterns pat ON sub.pattern_id = pat.id
        """)
        problems = remote.execute(p_query).fetchall()
        for p in problems:
            # Check if problem already created in this migration run
            new_p = problem_map.get(p.old_id)

            if not new_p:
                new_p = Problem(
                    workspace_id=dsa_ws.id,
                    title=p.title, link=p.link,
                    metadata_bag={"difficulty": p.diff or "Medium", "is_locked": bool(p.is_locked), "is_blind75": bool(p.is_blind75),
                     "is_neetcode150": bool(p.is_neetcode150), "mirror_links": p.mirror_links, "review_interval": p.review_interval, "title_slug": p.title_slug},
                )
                db.session.add(new_p)
                db.session.flush()
                problem_map[p.old_id] = new_p

                # Tags only need to be added once per problem
                for t_name in p.tags:
                    new_p.tags.append(get_or_create_tag(t_name, dsa_ws.id))
                for c_name in p.company_names:
                    comp_obj = get_or_create_tag(c_name, dsa_ws.id, tag_type="company")
                    new_p.tags.append(comp_obj)

            # Handle Groupings (Topic -> Subject hierarchy)
            parent_grp = get_or_create_grouping(p.pat_name or "General DSA", dsa_ws.id)
            final_grp = get_or_create_grouping(p.sub_name, dsa_ws.id, parent_id=parent_grp.id) if p.sub_name else parent_grp

            # Add to many-to-many relationship if not already linked
            if final_grp and final_grp not in new_p.groupings:
                new_p.groupings.append(final_grp)

        # --- PHASE 3: NEURAL LINKS (UserProblem) ---
        print("🧠 Linking User Statuses...")
        up_query = text("SELECT id, user_id, problem_id, status, note, last_reviewed, next_review,total_reviews,current_interval FROM user_problem")
        ups = remote.execute(up_query).fetchall()
        for up in ups:
            new_u_id = user_map.get(up.user_id)
            new_p_obj = problem_map.get(up.problem_id)
            if new_u_id and new_p_obj:
                new_up = UserProblem(
                    user_id=new_u_id, problem_id=new_p_obj.id, status=up.status,
                    note=up.note, last_reviewed=up.last_reviewed, next_review=up.next_review,
                    total_reviews=up.total_reviews, current_interval=up.current_interval
                )
                db.session.add(new_up)
                db.session.flush()
                up_map[up.id] = new_up.id

        # --- PHASE 4: REFORGE HISTORY (ReviewSession) ---
        print("🔨 Hardening History (Strikes)...")
        rs_query = text("SELECT user_problem_id, rating, session_note, reviewed_at FROM review_session")
        sessions = remote.execute(rs_query).fetchall()
        for rs in sessions:
            new_up_link = up_map.get(rs.user_problem_id)
            if new_up_link:
                new_rs = ReviewSession(
                    user_problem_id=new_up_link, rating=rs.rating,
                    session_note=rs.session_note, reviewed_at=rs.reviewed_at
                )
                db.session.add(new_rs)

    db.session.commit()
    print("✅ REFORGE: Engine Synchronization Complete.")

if __name__ == "__main__":
    app = create_app()
    with app.app_context():
        migrate()
