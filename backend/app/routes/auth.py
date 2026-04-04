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
        name = data.get('name')
        email = data.get('email')
        password = data.get('password')
        role = data.get('role', 'user')  # 'user', 'business'

        if not name or not email or not password:
            return jsonify({'error': 'Missing required fields'}), 400

        # Check existing
        if users_collection.find_one({'email': email}):
            return jsonify({'error': 'Email already registered'}), 400

        user_id = str(uuid.uuid4())
        hashed_password = generate_password_hash(password)

        new_user = {
            'user_id': user_id,
            'name': name,
            'email': email,
            'password': hashed_password,
            'role': role,
            'created_at': datetime.datetime.now().isoformat()
        }

        users_collection.insert_one(new_user)
        return jsonify({'message': 'User registered successfully', 'user_id': user_id}), 201

    except Exception as e:
        return jsonify({'error': str(e)}), 500

@auth_bp.route('/login', methods=['POST'])
def login():
    try:
        data = request.get_json()
        email = data.get('email')
        password = data.get('password')

        if not email or not password:
            return jsonify({'error': 'Missing email or password'}), 400

        user = users_collection.find_one({'email': email})
        if not user or not check_password_hash(user['password'], password):
            return jsonify({'error': 'Invalid credentials'}), 401

        token = jwt.encode({
            'user_id': user['user_id'],
            'role': user['role'],
            'exp': datetime.datetime.now() + datetime.timedelta(days=1)
        }, JWT_SECRET, algorithm='HS256')

        return jsonify({
            'message': 'Login successful',
            'token': token,
            'user': {
                'user_id': user['user_id'],
                'name': user['name'],
                'email': user['email'],
                'role': user['role']
            }
        }), 200

    except Exception as e:
        return jsonify({'error': str(e)}), 500
