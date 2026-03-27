"""Agent creation and management routes"""

from flask import Blueprint, request, jsonify
from app.services.agent_service import AgentService
from app.services.knowledge_service import KnowledgeService
import uuid

agents_bp = Blueprint('agents', __name__, url_prefix='/agents')
agent_service = AgentService()
knowledge_service = KnowledgeService()

@agents_bp.route('', methods=['GET'])
def list_agents():
    """List all agents"""
    agents = agent_service.list_agents()
    return jsonify(agents), 200

@agents_bp.route('/create', methods=['POST'])
def create_agent():
    """Create a new agent"""
    try:
        data = request.get_json()
        
        # Validate required fields
        required_fields = ['agentName', 'personality', 'voice', 'language']
        if not all(field in data for field in required_fields):
            return jsonify({'error': 'Missing required fields'}), 400
        
        # Create agent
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
        
        # Save agent
        agent_service.create_agent(agent_data)
        
        return jsonify({
            'agentId': agent_id,
            'message': 'Agent created successfully',
            'agent': agent_data
        }), 201
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@agents_bp.route('/<agent_id>', methods=['GET'])
def get_agent(agent_id):
    """Get agent details"""
    try:
        agent = agent_service.get_agent(agent_id)
        if not agent:
            return jsonify({'error': 'Agent not found'}), 404
        return jsonify(agent), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@agents_bp.route('/<agent_id>/knowledge', methods=['POST'])
def upload_knowledge(agent_id):
    """Upload knowledge/documents for an agent"""
    try:
        # Get agent to verify it exists
        agent = agent_service.get_agent(agent_id)
        if not agent:
            return jsonify({'error': 'Agent not found'}), 404
        
        # Handle file upload
        if 'file' in request.files:
            file = request.files['file']
            result = knowledge_service.process_file(agent_id, file)
            return jsonify(result), 200
        
        # Handle URL
        if 'url' in request.form:
            url = request.form.get('url')
            result = knowledge_service.scrape_url(agent_id, url)
            return jsonify(result), 200
        
        # Handle description
        if 'description' in request.form:
            description = request.form.get('description')
            result = knowledge_service.add_description(agent_id, description)
            return jsonify(result), 200
        
        return jsonify({'error': 'No knowledge data provided'}), 400
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@agents_bp.route('/<agent_id>/build', methods=['POST'])
def build_agent(agent_id):
    """Build and train the agent"""
    try:
        agent = agent_service.get_agent(agent_id)
        if not agent:
            return jsonify({'error': 'Agent not found'}), 404
        
        # Simulate agent building process (6-7 seconds)
        result = agent_service.build_agent(agent_id)
        
        return jsonify({
            'agentId': agent_id,
            'status': 'ready',
            'message': 'Agent built successfully',
            'buildTime': 6.5
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@agents_bp.route('/<agent_id>/test', methods=['POST'])
def test_agent(agent_id):
    """Test the agent with a voice call simulation"""
    try:
        data = request.get_json()
        message = data.get('message', '')
        
        agent = agent_service.get_agent(agent_id)
        if not agent:
            return jsonify({'error': 'Agent not found'}), 404
        
        # Simulate agent response
        response = agent_service.generate_response(agent_id, message)
        
        return jsonify({
            'agentId': agent_id,
            'userMessage': message,
            'agentResponse': response,
            'timestamp': str(__import__('datetime').datetime.now())
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@agents_bp.route('/<agent_id>/status', methods=['GET'])
def get_agent_status(agent_id):
    """Get agent building/training status"""
    try:
        status = agent_service.get_agent_status(agent_id)
        if not status:
            return jsonify({'error': 'Agent not found'}), 404
        return jsonify(status), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500
