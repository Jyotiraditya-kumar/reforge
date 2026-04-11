from flask import Blueprint, jsonify, request
from app.models import db
from app.models.flash_cards import FlashcardList, Flashcard
from sqlalchemy import func


import csv
from io import StringIO, BytesIO
import pandas as pd
import re

from app.utils.decorators import cache_response,de_cache


flashcards_bp = Blueprint('flashcards', __name__)

@flashcards_bp.route('list/<int:list_id>/cards', methods=['GET'])
@cache_response(timeout=6000)
def get_cards_in_list(list_id):
    cards = db.session.query(Flashcard).filter(Flashcard.list_id == list_id).all()
    return jsonify([{
        "id": c.id,
        "front": c.front,
        "back": c.back,
        "problem_id": c.problem_id,
        "list_id": c.list_id,
        "tags": c.tags
    } for c in cards])

@flashcards_bp.route('list/<int:list_id>/cards', methods=['POST'])
@de_cache("/flashcards/list/{list_id}/cards*")
@de_cache("/flashcards/tags/global*")
@de_cache("/workspaces/*/flashcard-lists*")
def add_card(list_id):
    data = request.get_json()
    
    if not data.get('front') or not data.get('back'):
        return jsonify({"error": "Front and Back content are required"}), 400

    new_card = Flashcard(
        list_id=list_id,
        front=data.get('front'),
        back=data.get('back'),
        problem_id=data.get('problem_id'),
        tags=data.get('tags')
    )
    
    db.session.add(new_card)
    db.session.commit()
    
    return jsonify({"message": "Card synthesized", "id": new_card.id}), 201

@flashcards_bp.route('/card/<int:card_id>', methods=['PUT'])
@de_cache("/flashcards/list/*") 
@de_cache("/flashcards/tags/global*")
def edit_card(card_id):
    data = request.get_json()
    card = db.session.query(Flashcard).get(card_id)
    
    if not card:
        return jsonify({"error": "Card not found"}), 404
        
    if 'front' in data: card.front = data['front']
    if 'back' in data: card.back = data['back']
    if 'problem_id' in data: card.problem_id = data['problem_id']
    if 'tags' in data: card.tags = data['tags']
    
    db.session.commit()
    return jsonify({"message": "Card updated"})

@flashcards_bp.route('/card/<int:card_id>', methods=['DELETE'])
@de_cache("/flashcards/list/*")
@de_cache("/workspaces/*/flashcard-lists*")
def delete_card(card_id):
    card = db.session.query(Flashcard).get(card_id)
    
    if not card:
        return jsonify({"error": "Card not found"}), 404
        
    db.session.delete(card)
    db.session.commit()
    return jsonify({"message": "Card deleted from vault"})


def process_bulk_upload(file_bytes):
    data_buffer = BytesIO(file_bytes)
    
    try:
        df = pd.read_csv(
            data_buffer, 
            sep=None, 
            engine='python', 
            quoting=0, 
            skipinitialspace=True
        )
        df.columns = df.columns.str.strip().str.lower()
        df['front'] = df['front'].fillna('').astype(str).apply(lambda x: x.replace("\\n", "\n"))
        df['back'] = df['back'].fillna('').astype(str).apply(lambda x: x.replace("\\n", "\n"))
        df['tags'] = df['tags'].fillna('').astype(str).apply(
            lambda x: [t.strip().lower() for t in re.split(r'[,|;]', x) if t.strip()]
        )
        return df.to_dict(orient='records')

    except Exception as e:
        print(f"System Error in Sector Ingestion: {e}")
        return None


@flashcards_bp.route('/<int:list_id>/bulk-import', methods=['POST'])
@de_cache("/flashcards/list/{list_id}/cards*")  
@de_cache("/flashcards/tags/global*")
def bulk_import_cards(list_id):
    if 'file' not in request.files:
        return jsonify({"error": "No file provided"}), 400
        
    file = request.files['file']
    if not file.filename.endswith('.csv'):
        return jsonify({"error": "File must be a CSV"}), 400

    cards = process_bulk_upload(file.stream.read())
    
    new_cards = []
    try:
        for card in cards:
            card = Flashcard(
                list_id=list_id,
                front=card['front'],
                back=card['back'],
                tags=card['tags']
            )
            db.session.add(card)
            new_cards.append(card)
            
        db.session.commit()
        return jsonify({"message": f"Successfully imported {len(new_cards)} cards"}), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500
    

@flashcards_bp.route('/list/<int:list_id>', methods=['DELETE'])
@de_cache("/flashcards/list/{list_id}/cards*")
@de_cache("/workspaces/*/flashcard-lists*")
def delete_list(list_id):
    deck = db.session.query(FlashcardList).get_or_404(list_id)
    db.session.query(Flashcard).filter_by(list_id=list_id).delete()
    db.session.delete(deck)
    db.session.commit()
    return jsonify({"message": "Vault sector purged"}), 200

@flashcards_bp.route('/list/<int:list_id>', methods=['PUT'])
def update_list(list_id):
    data = request.get_json()
    deck = db.session.query(FlashcardList).get_or_404(list_id)
    
    if 'name' in data:
        deck.name = data['name']
    if 'description' in data:
        deck.description = data['description']
    db.session.commit()
    return jsonify({"message": "Vault sector updated"}), 200



@flashcards_bp.route('/tags/global', methods=['GET'])
@cache_response(timeout=3600)
def get_global_tags():
    try:
        query = db.session.query(
            func.distinct(func.unnest(Flashcard.tags))
        ).filter(Flashcard.tags != None)        
        tags = [tag[0] for tag in query.all() if tag[0]]
        return jsonify(sorted(tags)), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500