"""Agent creation and management routes"""

import uuid
import datetime
from flask import Blueprint, request, jsonify
from app.services.agent_service import AgentService
from app.services.knowledge_service import KnowledgeService

agents_bp = Blueprint('agents', __name__, url_prefix='/agents')
agent_service = AgentService()
knowledge_service = KnowledgeService()


@agents_bp.route('', methods=['GET'])
def list_agents():
    return jsonify(agent_service.list_agents()), 200


@agents_bp.route('/create', methods=['POST'])
def create_agent():
    try:
        data = request.get_json()
        required = ['agentName', 'personality', 'voice', 'language']
        if not all(f in data for f in required):
            return jsonify({'error': 'Missing required fields'}), 400

        agent_id = str(uuid.uuid4())
        agent_data = {
            'id': agent_id,
            'name': data.get('agentName'),
            'type': data.get('assistantType', 'business'),
            'personality': data.get('personality'),
            'voice': data.get('voice'),
            'language': data.get('language'),
            'prompt': data.get('prompt', ''),
            'businessCategory': data.get('businessCategory'),
            'serviceType': data.get('serviceType'),
            'status': 'created',
        }
        agent_service.create_agent(agent_data)
        return jsonify({'agentId': agent_id, 'message': 'Agent created successfully', 'agent': agent_data}), 201
    except Exception as e:
        return jsonify({'error': str(e)}), 500


# -----------------------------------------------------------------------
# GENERAL BOT endpoint — must be defined BEFORE /<agent_id> routes
# so Flask doesn't treat "general" as an agent_id
# -----------------------------------------------------------------------
@agents_bp.route('/general/chat', methods=['POST'])
def general_chat():
    """Domain-aware general bot — does NOT inject hospital data."""
    try:
        data = request.get_json()
        message = data.get('message', '').strip()
        domain = data.get('domain', 'other')
        agent_id = data.get('agentId', 'general')

        if not message:
            return jsonify({'error': 'message is required'}), 400

        response = agent_service.generate_general_response(domain, message, agent_id)
        return jsonify({
            'agentId': agent_id,
            'domain': domain,
            'userMessage': message,
            'agentResponse': response,
            'timestamp': datetime.datetime.now().isoformat(),
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


# -----------------------------------------------------------------------
# Per-agent routes — keep these AFTER the static routes above
# -----------------------------------------------------------------------
@agents_bp.route('/<agent_id>', methods=['GET'])
def get_agent(agent_id):
    try:
        agent = agent_service.get_agent(agent_id)
        if not agent:
            return jsonify({'error': 'Agent not found'}), 404
        return jsonify(agent), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@agents_bp.route('/<agent_id>/knowledge', methods=['POST'])
def upload_knowledge(agent_id):
    try:
        agent = agent_service.get_agent(agent_id)
        if not agent:
            return jsonify({'error': 'Agent not found'}), 404

        if 'file' in request.files:
            return jsonify(knowledge_service.process_file(agent_id, request.files['file'])), 200
        if 'url' in request.form:
            return jsonify(knowledge_service.scrape_url(agent_id, request.form.get('url'))), 200
        if 'description' in request.form:
            return jsonify(knowledge_service.add_description(agent_id, request.form.get('description'))), 200

        return jsonify({'error': 'No knowledge data provided'}), 400
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@agents_bp.route('/<agent_id>/build', methods=['POST'])
def build_agent(agent_id):
    try:
        agent = agent_service.get_agent(agent_id)
        if not agent:
            return jsonify({'error': 'Agent not found'}), 404
        agent_service.build_agent(agent_id)
        return jsonify({'agentId': agent_id, 'status': 'ready', 'message': 'Agent built successfully', 'buildTime': 6.5}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@agents_bp.route('/<agent_id>/test', methods=['POST'])
def test_agent(agent_id):
    """Healthcare bot — fetches real-time MongoDB hospital data."""
    try:
        data = request.get_json()
        message = data.get('message', '').strip()

        agent = agent_service.get_agent(agent_id)
        if not agent:
            return jsonify({'error': 'Agent not found'}), 404

        response = agent_service.generate_response(agent_id, message)
        return jsonify({
            'agentId': agent_id,
            'userMessage': message,
            'agentResponse': response,
            'timestamp': datetime.datetime.now().isoformat(),
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@agents_bp.route('/<agent_id>/status', methods=['GET'])
def get_agent_status(agent_id):
    try:
        status = agent_service.get_agent_status(agent_id)
        if not status:
            return jsonify({'error': 'Agent not found'}), 404
        return jsonify(status), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500
