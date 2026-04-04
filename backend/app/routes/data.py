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
    """
    Fetch hospital data for the logged-in business owner.
    Reads from hospital_profile_collection by hospital_id (from JWT).
    Bookings are filtered to only show this hospital's bookings.
    """
    try:
<<<<<<< HEAD
        beds = list(beds_collection.find({}, {'_id': 0}))
        doctors = list(doctors_collection.find({}, {'_id': 0}))
        opd = opd_collection.find_one({}, {'_id': 0})
        bookings = list(bookings_collection.find({}, {'_id': 0}))
        profile = hospital_profile_collection.find_one({}, {'_id': 0})

        # Fetch custom fields stored in profile
        custom_fields = profile.pop('customFields', []) if profile else []
=======
        # Identify the owner from the token (optional — works without auth too)
        hospital_id = None
        hospital_name = None
        auth_header = request.headers.get('Authorization', '')
        if auth_header.startswith('Bearer '):
            try:
                payload = jwt.decode(auth_header[7:], JWT_SECRET, algorithms=['HS256'])
                hospital_id = payload.get('user_id')
            except Exception:
                pass

        # Fetch the profile for this owner
        if hospital_id:
            profile = hospital_profile_collection.find_one({'hospital_id': hospital_id}, {'_id': 0})
        else:
            profile = hospital_profile_collection.find_one({}, {'_id': 0})

        if profile:
            hospital_name = profile.get('hospital_name')
            beds          = profile.pop('beds', [])
            doctors       = profile.pop('doctors', [])
            opd           = profile.pop('opd', {})
            custom_fields = profile.pop('customFields', [])
        else:
            # Fallback to legacy global collections
            beds          = list(beds_collection.find({}, {'_id': 0}))
            doctors       = list(doctors_collection.find({}, {'_id': 0}))
            opd           = opd_collection.find_one({}, {'_id': 0}) or {}
            custom_fields = []
            profile       = {}

        # Filter bookings to only this hospital
        if hospital_name:
            bookings = list(bookings_collection.find(
                {'hospital': {'$regex': hospital_name, '$options': 'i'}},
                {'_id': 0}
            ))
        else:
            bookings = list(bookings_collection.find({}, {'_id': 0}))
>>>>>>> ba90f48 (Hospital Bot 100% done)

        return jsonify({
            'data': {
                'beds': beds,
                'doctors': doctors,
<<<<<<< HEAD
                'opd': opd or {},
                'bookings': bookings,
                'profile': profile or {},
=======
                'opd': opd,
                'bookings': bookings,
                'profile': profile,
>>>>>>> ba90f48 (Hospital Bot 100% done)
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
<<<<<<< HEAD
        hospital_profile_collection.update_one(
            {},
=======
        # Store beds/doctors/opd inside the profile so get_hospital_status_for() can read them
        profile['beds']    = payload.get('beds') or []
        profile['doctors'] = payload.get('doctors') or []
        profile['opd']     = payload.get('opd') or {}
        # Tag with the owner's user_id and city for multi-hospital filtering
        profile['hospital_id'] = current_user.get('user_id', '')
        if not profile.get('city') and profile.get('address'):
            # Try to extract city from address as fallback
            pass
        hospital_profile_collection.update_one(
            {'hospital_id': profile['hospital_id']} if profile['hospital_id'] else {},
>>>>>>> ba90f48 (Hospital Bot 100% done)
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
