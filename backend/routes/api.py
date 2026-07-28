import json
import os
from flask import Blueprint, request, jsonify
from datetime import datetime

api = Blueprint('api', __name__)

DATA_FILE = os.path.join(os.path.dirname(__file__), '..', 'data', 'submissions.json')

def load_data():
    if not os.path.exists(DATA_FILE):
        return {"contacts": [], "quotes": [], "pickups": []}
    with open(DATA_FILE, 'r') as f:
        try:
            return json.load(f)
        except json.JSONDecodeError:
            return {"contacts": [], "quotes": [], "pickups": []}

def save_data(data):
    # Ensure directory exists
    os.makedirs(os.path.dirname(DATA_FILE), exist_ok=True)
    with open(DATA_FILE, 'w') as f:
        json.dump(data, f, indent=2)

@api.route('/contact', methods=['POST'])
def handle_contact():
    data = request.json
    if not data or not data.get('name') or not data.get('email') or not data.get('message'):
        return jsonify({"error": "Missing required fields"}), 400
        
    submission = {
        "id": datetime.now().strftime("%Y%m%d%H%M%S"),
        "date": datetime.now().isoformat(),
        "type": "contact",
        "name": data.get('name'),
        "phone": data.get('phone', ''),
        "email": data.get('email'),
        "message": data.get('message')
    }
    
    db = load_data()
    db['contacts'].append(submission)
    save_data(db)
    
    return jsonify({"success": True, "message": "Contact message received"}), 201

@api.route('/quote', methods=['POST'])
def handle_quote():
    data = request.json
    if not data or not data.get('name') or not data.get('email') or not data.get('material') or not data.get('weight'):
        return jsonify({"error": "Missing required fields"}), 400
        
    submission = {
        "id": datetime.now().strftime("%Y%m%d%H%M%S"),
        "date": datetime.now().isoformat(),
        "type": "quote",
        "name": data.get('name'),
        "phone": data.get('phone', ''),
        "email": data.get('email'),
        "company": data.get('company', ''),
        "material": data.get('material'),
        "weight": data.get('weight'),
        "details": data.get('details', '')
    }
    
    db = load_data()
    db['quotes'].append(submission)
    save_data(db)
    
    return jsonify({"success": True, "message": "Quote request received"}), 201

@api.route('/pickup', methods=['POST'])
def handle_pickup():
    data = request.json
    if not data or not data.get('name') or not data.get('phone') or not data.get('address') or not data.get('materials') or not data.get('date'):
        return jsonify({"error": "Missing required fields"}), 400
        
    submission = {
        "id": datetime.now().strftime("%Y%m%d%H%M%S"),
        "date": datetime.now().isoformat(),
        "type": "pickup",
        "name": data.get('name'),
        "phone": data.get('phone'),
        "email": data.get('email', ''),
        "address": data.get('address'),
        "propertyType": data.get('propertyType', ''),
        "materials": data.get('materials'),
        "equipment": data.get('equipment', []),
        "pickupDate": data.get('date'),
        "pickupTime": data.get('time', ''),
        "instructions": data.get('instructions', '')
    }
    
    db = load_data()
    db['pickups'].append(submission)
    save_data(db)
    
    return jsonify({"success": True, "message": "Pickup scheduled successfully"}), 201
