import json
import os
from datetime import datetime
import google.generativeai as genai
from dotenv import load_dotenv

from app.services.db import get_hospital_status, book_bed, book_checkup

load_dotenv()
api_key = os.environ.get('GEMINI_API_KEY')
if api_key:
    genai.configure(api_key=api_key)

class AgentService:
    """Service for agent operations"""
    
    def __init__(self, storage_dir='./agents_data'):
        self.storage_dir = storage_dir
        os.makedirs(storage_dir, exist_ok=True)
        # Store active chat sessions
        self.chat_sessions = {}
    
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
        if agent_id == 'test':
            return {
                'id': 'test',
                'name': 'Test Bot',
                'personality': 'friendly',
                'prompt': 'You are a test bot. Someone might ask you about bed availability, act like a hotel receptionist.'
            }
            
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
        if agent_id != 'test':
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
        """Generate agent response using Gemini API with Database Context"""
        agent = self.get_agent(agent_id)
        if not agent:
            return "Agent not found"
            
        if not api_key:
            return "I am missing my Gemini API Key configuration."
        
        personality = agent.get('personality', 'friendly')
        agent_prompt = agent.get('prompt', '')
        
        # Read knowledge context if available
        knowledge_context = ""
        knowledge_dir = os.path.join('./knowledge_data', agent_id)
        if os.path.exists(knowledge_dir):
            desc_file = os.path.join(knowledge_dir, 'description.txt')
            if os.path.exists(desc_file):
                with open(desc_file, 'r', encoding='utf-8') as f:
                    knowledge_context += f.read() + "\n"
            
            # Read first available txt file
            for filename in os.listdir(knowledge_dir):
                if filename.endswith('.txt') and filename != 'description.txt':
                    with open(os.path.join(knowledge_dir, filename), 'r', encoding='utf-8') as f:
                        knowledge_context += f.read() + "\n"

        # Read Structured Knowledge from MongoDB (from Uploaded Documents)
        from app.services.db import extracted_knowledge_collection
        extracted_docs = list(extracted_knowledge_collection.find({'agent_id': agent_id}, {'_id': 0}))
        if extracted_docs:
            knowledge_context += "\n--- Extracted Structured Knowledge from Business Documents ---\n"
            for doc in extracted_docs:
                knowledge_context += f"Source ({doc.get('source')}): {json.dumps(doc.get('data'))}\n"

        # Fetch Real-time DB Context
        hospital_status = get_hospital_status()
        
        system_prompt = f"You are a helpful hospital voice AI assistant. Your personality is {personality}.\nKeep answers conversational, mindful, and brief because they are spoken aloud. Ensure you refer to this real-time hospital database status to answer accurately:\n{hospital_status}\n\nUser can book beds or checkups. Ask for time and name if they want to book.\nIMPORTANT RULE: If the user provides their name, the service they want (bed type or doctor name), and the time they want, you MUST output a JSON object starting exactly with `[BOOKING_JSON]` followed by the JSON string. For example: `[BOOKING_JSON] {{\"action\": \"book_bed\", \"name\": \"John\", \"type\": \"ICU\", \"time\": \"4 PM\"}}` or `[BOOKING_JSON] {{\"action\": \"book_checkup\", \"name\": \"John\", \"doctor\": \"Dr. Smith\", \"time\": \"4 PM\"}}`. Do not output conversational text if you output this JSON! If you are missing information to make the booking, just conversationally ask for it."
        
        if agent_prompt:
            system_prompt += f"\n\nHere are your specific instructions:\n{agent_prompt}"
            
        if knowledge_context:
            system_prompt += f"\n\nAnd specific knowledge context:\n{knowledge_context}"
            
        try:
            # Maintain chat session per agent to have short term memory
            if agent_id not in self.chat_sessions:
                model = genai.GenerativeModel("gemini-2.5-flash", system_instruction=system_prompt)
                self.chat_sessions[agent_id] = model.start_chat(history=[])
                
            chat = self.chat_sessions[agent_id]
            response = chat.send_message(user_message)
            text_response = response.text
            
            if "[BOOKING_JSON]" in text_response:
                try:
                    json_str = text_response.split("[BOOKING_JSON]")[1].strip()
                    if json_str.startswith("```json"):
                        json_str = json_str.replace("```json", "").replace("```", "").strip()
                    elif json_str.startswith("```"):
                        json_str = json_str.replace("```", "").strip()
                        
                    data = json.loads(json_str)
                    if data.get('action') == 'book_bed':
                        res = book_bed(data.get('name'), data.get('type'), data.get('time'))
                        return res
                    elif data.get('action') == 'book_checkup':
                        res = book_checkup(data.get('name'), data.get('doctor'), data.get('time'))
                        return res
                except Exception as eval_e:
                    print(f"Failed to parse booking JSON from Gemini: {eval_e}")
                    return "Sorry, I had trouble processing the details of your booking. Could you verify your name and time again?"
                    
            return text_response
        except Exception as e:
            print(f"Gemini API Error: {e}")
            return "Sorry, I encountered an issue while processing your hospital request. Let's try again."
    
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
