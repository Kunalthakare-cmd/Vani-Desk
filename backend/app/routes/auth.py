from flask import Blueprint, request, jsonify
from werkzeug.security import generate_password_hash, check_password_hash
import jwt
import datetime
import os
import uuid
from app.services.db import users_collection

auth_bp = Blueprint('auth', __name__, url_prefix='/auth')
JWT_SECRET = os.environ.get('JWT_SECRET', 'super_secret_hospital_key')


@auth_bp.route('/register', methods=['POST'])
def register():
    try:
        data = request.get_json()
        name = data.get('name', '').strip()
        email = data.get('email', '').strip().lower()
        password = data.get('password', '')
        role = data.get('role', 'user')
        city = data.get('city', '').strip()

        if not name or not email or not password:
            return jsonify({'error': 'Name, email and password are required'}), 400
        if not city:
            return jsonify({'error': 'City is required'}), 400

        if users_collection.find_one({'email': email}):
            return jsonify({'error': 'Email already registered'}), 400

        user_id = str(uuid.uuid4())
        new_user = {
            'user_id': user_id,
            'name': name,
            'email': email,
            'password': generate_password_hash(password),
            'role': role,
            'city': city,
            'created_at': datetime.datetime.now().isoformat(),
        }
        users_collection.insert_one(new_user)
        return jsonify({'message': 'User registered successfully', 'user_id': user_id}), 201

    except Exception as e:
        return jsonify({'error': str(e)}), 500


@auth_bp.route('/login', methods=['POST'])
def login():
    try:
        data = request.get_json()
        email = data.get('email', '').strip().lower()
        password = data.get('password', '')
        city = data.get('city', '').strip()   # city sent on every login

        if not email or not password:
            return jsonify({'error': 'Email and password are required'}), 400
        if not city:
            return jsonify({'error': 'City is required'}), 400

        user = users_collection.find_one({'email': email})
        if not user or not check_password_hash(user['password'], password):
            return jsonify({'error': 'Invalid credentials'}), 401

        # Update city on every login so it stays current
        users_collection.update_one(
            {'email': email},
            {'$set': {'city': city, 'last_login': datetime.datetime.now().isoformat()}}
        )

        token = jwt.encode({
            'user_id': user['user_id'],
            'role': user['role'],
            'exp': datetime.datetime.now() + datetime.timedelta(days=1),
        }, JWT_SECRET, algorithm='HS256')

        return jsonify({
            'message': 'Login successful',
            'token': token,
            'user': {
                'user_id': user['user_id'],
                'name': user['name'],
                'email': user['email'],
                'role': user['role'],
                'city': city,                  # always return the current city
            },
        }), 200

    except Exception as e:
        return jsonify({'error': str(e)}), 500


@auth_bp.route('/update-city', methods=['POST'])
def update_city():
    """Allow a logged-in user to update their city."""
    try:
        token = request.headers.get('Authorization', '')
        if token.startswith('Bearer '):
            token = token[7:]
        payload = jwt.decode(token, JWT_SECRET, algorithms=['HS256'])
        user_id = payload.get('user_id')

        city = (request.get_json() or {}).get('city', '').strip()
        if not city:
            return jsonify({'error': 'City is required'}), 400

        users_collection.update_one({'user_id': user_id}, {'$set': {'city': city}})
        return jsonify({'message': 'City updated', 'city': city}), 200

    except Exception as e:
        return jsonify({'error': str(e)}), 500
