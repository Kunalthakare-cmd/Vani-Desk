"""Agent creation and management routes"""

import uuid
import datetime
from flask import Blueprint, request, jsonify
from app.services.agent_service import AgentService
from app.services.knowledge_service import KnowledgeService
from app.services.db import save_business_config, get_business_config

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

        return jsonify({
            'agentId': agent_id,
            'message': 'Agent created successfully',
            'agent': agent_data
        }), 201

    except Exception as e:
        return jsonify({'error': str(e)}), 500


# ---------------- BUSINESS CONFIG (custom prompt, rules, voice) ----------------
@agents_bp.route('/<agent_id>/config', methods=['GET'])
def get_config(agent_id):
    try:
        cfg = get_business_config(agent_id)
        return jsonify(cfg), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@agents_bp.route('/<agent_id>/config', methods=['POST'])
def save_config(agent_id):
    """
    Save custom system_prompt, business_rules, greeting, voice_gender, tone for a business.
    Body: { system_prompt, business_rules, greeting, voice_gender, tone }
    """
    try:
        data = request.get_json(silent=True) or {}
        allowed = {'system_prompt', 'business_rules', 'greeting', 'voice_gender', 'tone', 'language'}
        config  = {k: v for k, v in data.items() if k in allowed}
        if not config:
            return jsonify({'error': 'No valid config fields provided'}), 400
        save_business_config(agent_id, config)
        # Invalidate any cached Gemini session for this agent so new config takes effect
        agent_service.sessions = {k: v for k, v in agent_service.sessions.items()
                                   if agent_id not in k}
        return jsonify({'success': True, 'message': 'Config saved. Bot will use new settings immediately.'}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


# ---------------- GENERAL BOT ----------------
@agents_bp.route('/general/chat', methods=['POST'])
def general_chat():
    try:
        data = request.get_json()

        message = data.get('message', '').strip()
        domain = data.get('domain', 'other')
        agent_id = data.get('agentId', 'general')
        city = data.get('city', '').strip() or None
        language = data.get('language', 'English').strip()

        if not message:
            return jsonify({'error': 'message is required'}), 400

        response = agent_service.generate_general_response(
            domain, message, agent_id, city=city, language=language
        )

        return jsonify({
            'agentId': agent_id,
            'domain': domain,
            'userMessage': message,
            'agentResponse': response,
            'timestamp': datetime.datetime.now().isoformat(),
        }), 200

    except Exception as e:
        return jsonify({'error': str(e)}), 500


# ---------------- GET AGENT ----------------
@agents_bp.route('/<agent_id>', methods=['GET'])
def get_agent(agent_id):
    try:
        agent = agent_service.get_agent(agent_id)
        if not agent:
            return jsonify({'error': 'Agent not found'}), 404
        return jsonify(agent), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


# ---------------- EXTRACT HOSPITAL FIELDS ----------------
@agents_bp.route('/extract-hospital-fields', methods=['POST'])
def extract_hospital_fields():
    """
    Upload a file or provide a URL/text and get back AI-extracted hospital fields.
    No agent_id required — used before agent creation for auto-fill.
    Body: multipart/form-data with 'file', or form field 'url' or 'text'
    Returns: { hospital_name, address, phone, doctors, beds, services, facilities, ... }
    """
    try:
        content = ''

        if 'file' in request.files:
            f = request.files['file']
            ext = f.filename.rsplit('.', 1)[-1].lower() if '.' in f.filename else ''
            import tempfile, os
            with tempfile.NamedTemporaryFile(delete=False, suffix=f'.{ext}') as tmp:
                f.save(tmp.name)
                content = knowledge_service._extract_content(tmp.name, ext)
            os.unlink(tmp.name)

        elif request.form.get('url'):
            content = knowledge_service._scrape(request.form.get('url'))

        elif request.form.get('text'):
            content = request.form.get('text')

        elif request.is_json:
            body = request.get_json(silent=True) or {}
            content = body.get('text', '') or body.get('url', '')
            if content.startswith('http'):
                content = knowledge_service._scrape(content)

        if not content:
            return jsonify({'error': 'No content provided or could not extract text'}), 400

        fields = knowledge_service.extract_hospital_fields(content)
        if 'error' in fields:
            return jsonify(fields), 500

        return jsonify({'success': True, 'fields': fields}), 200

    except Exception as e:
        return jsonify({'error': str(e)}), 500


# ---------------- KNOWLEDGE ----------------
@agents_bp.route('/<agent_id>/knowledge', methods=['POST'])
def upload_knowledge(agent_id):
    try:
        agent = agent_service.get_agent(agent_id)
        if not agent:
            return jsonify({'error': 'Agent not found'}), 404

        if 'file' in request.files:
            return jsonify(
                knowledge_service.process_file(agent_id, request.files['file'])
            ), 200

        if 'url' in request.form:
            return jsonify(
                knowledge_service.scrape_url(agent_id, request.form.get('url'))
            ), 200

        if 'description' in request.form:
            return jsonify(
                knowledge_service.add_description(agent_id, request.form.get('description'))
            ), 200

        return jsonify({'error': 'No knowledge data provided'}), 400

    except Exception as e:
        return jsonify({'error': str(e)}), 500


# ---------------- BUILD ----------------
@agents_bp.route('/<agent_id>/build', methods=['POST'])
def build_agent(agent_id):
    try:
        agent = agent_service.get_agent(agent_id)
        if not agent:
            return jsonify({'error': 'Agent not found'}), 404

        agent_service.build_agent(agent_id)

        return jsonify({
            'agentId': agent_id,
            'status': 'ready',
            'message': 'Agent built successfully',
            'buildTime': 6.5
        }), 200

    except Exception as e:
        return jsonify({'error': str(e)}), 500


# ---------------- TEST AGENT ----------------
@agents_bp.route('/<agent_id>/test', methods=['POST'])
def test_agent(agent_id):
    try:
        data = request.get_json()

        message = data.get('message', '').strip()
        city = data.get('city', '').strip() or None
        session_id = data.get('session_id', '').strip() or None
        language = data.get('language', 'English').strip()

        agent = agent_service.get_agent(agent_id)
        if not agent:
            return jsonify({'error': 'Agent not found'}), 404

        response = agent_service.generate_response(
            agent_id,
            message,
            city=city,
            session_id=session_id,
            language=language
        )

        return jsonify({
            'agentId': agent_id,
            'userMessage': message,
            'agentResponse': response,
            'timestamp': datetime.datetime.now().isoformat(),
        }), 200

    except Exception as e:
        return jsonify({'error': str(e)}), 500


# ---------------- RESET SESSION ----------------
@agents_bp.route('/<agent_id>/reset-session', methods=['POST'])
def reset_session(agent_id):
    try:
        session_id = (request.get_json() or {}).get('session_id', agent_id)
        agent_service.reset_session(session_id)

        return jsonify({'message': 'Session reset'}), 200

    except Exception as e:
        return jsonify({'error': str(e)}), 500


# ---------------- STATUS ----------------
@agents_bp.route('/<agent_id>/status', methods=['GET'])
def get_agent_status(agent_id):
    try:
        status = agent_service.get_agent_status(agent_id)

        if not status:
            return jsonify({'error': 'Agent not found'}), 404

        return jsonify(status), 200

    except Exception as e:
        return jsonify({'error': str(e)}), 500
