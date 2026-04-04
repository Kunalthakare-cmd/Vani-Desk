from flask import Blueprint, request, jsonify
import jwt
import os
from functools import wraps
from app.services.db import (
    beds_collection, doctors_collection, opd_collection,
    bookings_collection, hospital_profile_collection,
    book_bed, book_checkup
)

data_bp = Blueprint('data', __name__, url_prefix='/data')
JWT_SECRET = os.environ.get('JWT_SECRET', 'super_secret_hospital_key')


def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = request.headers.get('Authorization', '')
        if not token:
            return jsonify({'error': 'Token is missing'}), 401
        try:
            if token.startswith('Bearer '):
                token = token[7:]
            data = jwt.decode(token, JWT_SECRET, algorithms=['HS256'])
        except Exception:
            return jsonify({'error': 'Token is invalid'}), 401
        return f(data, *args, **kwargs)
    return decorated


@data_bp.route('/get-business-data', methods=['GET'])
def get_business_data():
    try:
        beds = list(beds_collection.find({}, {'_id': 0}))
        doctors = list(doctors_collection.find({}, {'_id': 0}))
        opd = opd_collection.find_one({}, {'_id': 0})
        bookings = list(bookings_collection.find({}, {'_id': 0}))
        profile = hospital_profile_collection.find_one({}, {'_id': 0})

        # Fetch custom fields stored in profile
        custom_fields = profile.pop('customFields', []) if profile else []

        return jsonify({
            'data': {
                'beds': beds,
                'doctors': doctors,
                'opd': opd or {},
                'bookings': bookings,
                'profile': profile or {},
                'customFields': custom_fields,
            }
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@data_bp.route('/save-business-data', methods=['POST'])
@token_required
def save_business_data(current_user):
    if current_user.get('role') != 'business':
        return jsonify({'error': 'Unauthorized'}), 403

    try:
        payload = request.get_json()

        # ── Beds ──────────────────────────────────────────────────────────
        for bed in (payload.get('beds') or []):
            beds_collection.update_one(
                {'type': bed['type']},
                {'$set': {
                    'available': int(bed.get('available', 0)),
                    'total': int(bed.get('total', 0)),
                    'price': int(bed.get('price', 0)),
                }},
                upsert=True
            )

        # ── Doctors (full fields including time + date) ────────────────────
        # Replace all doctors with the new list for simplicity
        doctors_collection.delete_many({})
        for doc in (payload.get('doctors') or []):
            if doc.get('name', '').strip():
                doctors_collection.insert_one({
                    'name': doc['name'],
                    'specialty': doc.get('specialty', 'General Physician'),
                    'start_time': doc.get('start_time', '09:00'),
                    'end_time': doc.get('end_time', '17:00'),
                    'available_date': doc.get('available_date', ''),
                    'available': bool(doc.get('available', True)),
                })

        # ── OPD ───────────────────────────────────────────────────────────
        opd = payload.get('opd')
        if opd:
            opd_collection.update_one(
                {},
                {'$set': {
                    'status': opd.get('status', 'Open'),
                    'start_time': opd.get('start_time', '09:00'),
                    'end_time': opd.get('end_time', '17:00'),
                    'date': opd.get('date', ''),
                    'current_queue': int(opd.get('current_queue', 0)),
                    'timings': f"{opd.get('start_time','09:00')} - {opd.get('end_time','17:00')}",
                }},
                upsert=True
            )

        # ── Hospital profile + custom fields ──────────────────────────────
        profile = payload.get('profile') or {}
        profile['customFields'] = payload.get('customFields') or []
        hospital_profile_collection.update_one(
            {},
            {'$set': profile},
            upsert=True
        )

        return jsonify({'message': 'Data saved successfully'}), 200

    except Exception as e:
        return jsonify({'error': str(e)}), 500


@data_bp.route('/book-service', methods=['POST'])
def book_service():
    try:
        data = request.get_json()
        action = data.get('action')
        if action == 'book_bed':
            return jsonify({'message': book_bed(data.get('name'), data.get('type'), data.get('time'))}), 200
        elif action == 'book_checkup':
            return jsonify({'message': book_checkup(data.get('name'), data.get('doctor'), data.get('time'))}), 200
        return jsonify({'error': 'Invalid action'}), 400
    except Exception as e:
        return jsonify({'error': str(e)}), 500
