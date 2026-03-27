"""Voice selection and audio routes"""

from flask import Blueprint, jsonify

voices_bp = Blueprint('voices', __name__, url_prefix='/voices')

VOICES_DATA = [
    {
        'id': 'voice1',
        'name': 'Sarah',
        'gender': 'Female',
        'language': 'English',
        'accent': 'American',
        'audioUrl': '/audio/voice1.mp3'
    },
    {
        'id': 'voice2',
        'name': 'James',
        'gender': 'Male',
        'language': 'English',
        'accent': 'British',
        'audioUrl': '/audio/voice2.mp3'
    },
    {
        'id': 'voice3',
        'name': 'Priya',
        'gender': 'Female',
        'language': 'Hindi',
        'accent': 'Indian',
        'audioUrl': '/audio/voice3.mp3'
    },
    {
        'id': 'voice4',
        'name': 'Rajesh',
        'gender': 'Male',
        'language': 'English',
        'accent': 'Indian',
        'audioUrl': '/audio/voice4.mp3'
    },
]

@voices_bp.route('', methods=['GET'])
def get_voices():
    """Get all available voices"""
    return jsonify(VOICES_DATA), 200

@voices_bp.route('/<voice_id>', methods=['GET'])
def get_voice(voice_id):
    """Get specific voice details"""
    voice = next((v for v in VOICES_DATA if v['id'] == voice_id), None)
    if not voice:
        return jsonify({'error': 'Voice not found'}), 404
    return jsonify(voice), 200

@voices_bp.route('/<voice_id>/preview', methods=['GET'])
def preview_voice(voice_id):
    """Get voice preview audio"""
    voice = next((v for v in VOICES_DATA if v['id'] == voice_id), None)
    if not voice:
        return jsonify({'error': 'Voice not found'}), 404
    return jsonify({'audioUrl': voice['audioUrl']}), 200
