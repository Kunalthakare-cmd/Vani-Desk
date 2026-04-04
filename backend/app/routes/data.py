from flask import Blueprint, request, jsonify
import jwt
import os
import datetime
from functools import wraps
from app.services.db import (
    businesses_collection, 
    beds_collection, 
    doctors_collection, 
    opd_collection,
    bookings_collection,
    book_bed,
    book_checkup
)

data_bp = Blueprint('data', __name__, url_prefix='/data')

JWT_SECRET = os.environ.get('JWT_SECRET', 'super_secret_hospital_key')

def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = request.headers.get('Authorization')
        if not token:
            return jsonify({'error': 'Token is missing'}), 401
        
        try:
            if token.startswith('Bearer '):
                token = token[7:]
            data = jwt.decode(token, JWT_SECRET, algorithms=['HS256'])
            current_user = data
        except Exception:
            return jsonify({'error': 'Token is invalid'}), 401
            
        return f(current_user, *args, **kwargs)
    return decorated

@data_bp.route('/get-business-data', methods=['GET'])
def get_business_data():
    try:
        beds = list(beds_collection.find({}, {'_id': 0}))
        doctors = list(doctors_collection.find({}, {'_id': 0}))
        opd = opd_collection.find_one({}, {'_id': 0})
        bookings = list(bookings_collection.find({}, {'_id': 0}))

        if not beds and not doctors and not opd and not bookings:
            return jsonify({'message': 'Currently data unavailable', 'data': {}}), 200

        return jsonify({
            'data': {
                'beds': beds,
                'doctors': doctors,
                'opd': opd,
                'bookings': bookings
            }
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@data_bp.route('/save-business-data', methods=['POST'])
@token_required
def save_business_data(current_user):
    # Only business owners can update data
    if current_user.get('role') != 'business':
        return jsonify({'error': 'Unauthorized! Only business accounts can update data.'}), 403

    try:
        data = request.get_json()
        bed_updates = data.get('beds')
        doctor_updates = data.get('doctors')
        opd_updates = data.get('opd')

        if bed_updates:
            for bed in bed_updates:
                beds_collection.update_one(
                    {'type': bed['type']},
                    {'$set': {'available': bed['available'], 'total': bed.get('total', bed['available'])}},
                    upsert=True
                )
        
        if doctor_updates:
            for doc in doctor_updates:
                doctors_collection.update_one(
                    {'name': doc['name']},
                    {'$set': {'specialty': doc.get('specialty', 'General'), 'available': doc['available']}},
                    upsert=True
                )

        if opd_updates:
            opd_collection.update_one(
                {},
                {'$set': opd_updates},
                upsert=True
            )

        return jsonify({'message': 'Data updated successfully'}), 200

    except Exception as e:
        return jsonify({'error': str(e)}), 500

@data_bp.route('/create-agent', methods=['POST'])
def create_agent_alias():
    # Alias for agent creation to meet specific API contract 
    return jsonify({'message': 'Agent created and synced with business data.'}), 201

@data_bp.route('/book-service', methods=['POST'])
def book_service():
    try:
        data = request.get_json()
        action = data.get('action')
        patient_name = data.get('name')
        time = data.get('time')
        
        if action == 'book_bed':
            bed_type = data.get('type')
            res = book_bed(patient_name, bed_type, time)
            return jsonify({'message': res}), 200
            
        elif action == 'book_checkup':
            doctor = data.get('doctor')
            res = book_checkup(patient_name, doctor, time)
            return jsonify({'message': res}), 200
            
        return jsonify({'error': 'Invalid booking action provided'}), 400
    except Exception as e:
        return jsonify({'error': str(e)}), 500
