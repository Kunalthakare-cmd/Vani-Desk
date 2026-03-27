"""Agent service for managing agent lifecycle"""

import json
import os
from datetime import datetime

class AgentService:
    """Service for agent operations"""
    
    def __init__(self, storage_dir='./agents_data'):
        self.storage_dir = storage_dir
        os.makedirs(storage_dir, exist_ok=True)
    
    def create_agent(self, agent_data):
        """Create and save a new agent"""
        agent_id = agent_data['id']
        agent_file = os.path.join(self.storage_dir, f'{agent_id}.json')
        
        # Add metadata
        agent_data['createdAt'] = datetime.now().isoformat()
        agent_data['updatedAt'] = datetime.now().isoformat()
        
        with open(agent_file, 'w') as f:
            json.dump(agent_data, f, indent=2)
        
        return agent_data
    
    def get_agent(self, agent_id):
        """Retrieve agent details"""
        agent_file = os.path.join(self.storage_dir, f'{agent_id}.json')
        
        if not os.path.exists(agent_file):
            return None
        
        with open(agent_file, 'r') as f:
            return json.load(f)
    
    def list_agents(self):
        """List all agents"""
        agents = []
        for filename in os.listdir(self.storage_dir):
            if filename.endswith('.json'):
                agent_id = filename[:-5]
                agent = self.get_agent(agent_id)
                if agent:
                    agents.append(agent)
        return agents
    
    def build_agent(self, agent_id):
        """Build and train the agent"""
        agent = self.get_agent(agent_id)
        if not agent:
            return None
        
        # Update agent status
        agent['status'] = 'ready'
        agent['updatedAt'] = datetime.now().isoformat()
        agent['builtAt'] = datetime.now().isoformat()
        
        # Save updated agent
        agent_file = os.path.join(self.storage_dir, f'{agent_id}.json')
        with open(agent_file, 'w') as f:
            json.dump(agent, f, indent=2)
        
        return agent
    
    def get_agent_status(self, agent_id):
        """Get agent status"""
        agent = self.get_agent(agent_id)
        if not agent:
            return None
        
        return {
            'agentId': agent_id,
            'status': agent.get('status', 'pending'),
            'builtAt': agent.get('builtAt'),
            'createdAt': agent.get('createdAt')
        }
    
    def generate_response(self, agent_id, user_message):
        """Generate agent response (simulated)"""
        agent = self.get_agent(agent_id)
        if not agent:
            return "Agent not found"
        
        # Simulated intelligent responses based on agent personality
        responses = {
            'friendly': [
                "That's a great question! Let me help you with that.",
                "I'd be happy to assist you with that.",
                "Thanks for asking! Here's what I found...",
            ],
            'professional': [
                "Certainly. Let me provide you with the information.",
                "I can assist you with that matter.",
                "Based on your inquiry, here's what I can tell you.",
            ],
            'formal': [
                "Understood. Please allow me to address your question.",
                "I shall provide you with the relevant information.",
                "As requested, here is the information you need.",
            ],
            'casual': [
                "Oh cool! Let me check that out for you.",
                "No problem at all! Here's the scoop...",
                "Sure thing! Let me help you with that.",
            ],
        }
        
        personality = agent.get('personality', 'friendly')
        import random
        response_options = responses.get(personality, responses['friendly'])
        return random.choice(response_options)
    
    def update_agent(self, agent_id, updates):
        """Update agent configuration"""
        agent = self.get_agent(agent_id)
        if not agent:
            return None
        
        agent.update(updates)
        agent['updatedAt'] = datetime.now().isoformat()
        
        agent_file = os.path.join(self.storage_dir, f'{agent_id}.json')
        with open(agent_file, 'w') as f:
            json.dump(agent, f, indent=2)
        
        return agent
    
    def delete_agent(self, agent_id):
        """Delete an agent"""
        agent_file = os.path.join(self.storage_dir, f'{agent_id}.json')
        
        if os.path.exists(agent_file):
            os.remove(agent_file)
            return True
        
        return False
