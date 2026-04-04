import json
import os
from datetime import datetime
import google.generativeai as genai
from dotenv import load_dotenv

from app.services.db import get_hospital_status, book_bed, book_checkup

# Load .env explicitly from the backend root so the key is always available
load_dotenv(dotenv_path=os.path.join(os.path.dirname(__file__), '../../.env'))


def _get_api_key():
    """Read the Gemini API key fresh each call and reconfigure genai."""
    key = os.environ.get('GEMINI_API_KEY', '').strip()
    if key:
        genai.configure(api_key=key)
    return key or None


class AgentService:
    """Service for agent operations"""

    def __init__(self, storage_dir='./agents_data'):
        self.storage_dir = storage_dir
        os.makedirs(storage_dir, exist_ok=True)
        self.chat_sessions = {}

    # ------------------------------------------------------------------
    # CRUD helpers
    # ------------------------------------------------------------------

    def create_agent(self, agent_data):
        agent_id = agent_data['id']
        agent_data['createdAt'] = datetime.now().isoformat()
        agent_data['updatedAt'] = datetime.now().isoformat()
        with open(os.path.join(self.storage_dir, f'{agent_id}.json'), 'w') as f:
            json.dump(agent_data, f, indent=2)
        return agent_data

    def get_agent(self, agent_id):
        if agent_id == 'test':
            return {
                'id': 'test',
                'name': 'Hospital Bot',
                'personality': 'friendly',
                'prompt': 'You are a hospital voice assistant. Help patients with bed availability, doctor appointments, and OPD status.',
            }
        agent_file = os.path.join(self.storage_dir, f'{agent_id}.json')
        if not os.path.exists(agent_file):
            return None
        with open(agent_file, 'r') as f:
            return json.load(f)

    def list_agents(self):
        agents = []
        for filename in os.listdir(self.storage_dir):
            if filename.endswith('.json'):
                agent = self.get_agent(filename[:-5])
                if agent:
                    agents.append(agent)
        return agents

    def build_agent(self, agent_id):
        agent = self.get_agent(agent_id)
        if not agent:
            return None
        agent['status'] = 'ready'
        agent['updatedAt'] = datetime.now().isoformat()
        agent['builtAt'] = datetime.now().isoformat()
        if agent_id != 'test':
            with open(os.path.join(self.storage_dir, f'{agent_id}.json'), 'w') as f:
                json.dump(agent, f, indent=2)
        return agent

    def get_agent_status(self, agent_id):
        agent = self.get_agent(agent_id)
        if not agent:
            return None
        return {
            'agentId': agent_id,
            'status': agent.get('status', 'pending'),
            'builtAt': agent.get('builtAt'),
            'createdAt': agent.get('createdAt'),
        }

    def update_agent(self, agent_id, updates):
        agent = self.get_agent(agent_id)
        if not agent:
            return None
        agent.update(updates)
        agent['updatedAt'] = datetime.now().isoformat()
        with open(os.path.join(self.storage_dir, f'{agent_id}.json'), 'w') as f:
            json.dump(agent, f, indent=2)
        return agent

    def delete_agent(self, agent_id):
        agent_file = os.path.join(self.storage_dir, f'{agent_id}.json')
        if os.path.exists(agent_file):
            os.remove(agent_file)
            return True
        return False

    # ------------------------------------------------------------------
    # HEALTHCARE BOT — uses real-time MongoDB data
    # ------------------------------------------------------------------

    def generate_response(self, agent_id, user_message):
        """Healthcare bot: always injects live hospital data from MongoDB."""
        agent = self.get_agent(agent_id)
        if not agent:
            return "Agent not found."

        api_key = _get_api_key()
        if not api_key:
            return "Gemini API key is missing. Please set GEMINI_API_KEY in the .env file."

        personality = agent.get('personality', 'friendly')
        agent_prompt = agent.get('prompt', '')

        # --- Knowledge context from files ---
        knowledge_context = ""
        knowledge_dir = os.path.join('./knowledge_data', agent_id)
        if os.path.exists(knowledge_dir):
            desc_file = os.path.join(knowledge_dir, 'description.txt')
            if os.path.exists(desc_file):
                with open(desc_file, 'r', encoding='utf-8') as f:
                    knowledge_context += f.read() + "\n"
            for filename in os.listdir(knowledge_dir):
                if filename.endswith('.txt') and filename != 'description.txt':
                    with open(os.path.join(knowledge_dir, filename), 'r', encoding='utf-8') as f:
                        knowledge_context += f.read() + "\n"

        # --- Structured knowledge from MongoDB ---
        from app.services.db import extracted_knowledge_collection
        extracted_docs = list(extracted_knowledge_collection.find({'agent_id': agent_id}, {'_id': 0}))
        if extracted_docs:
            knowledge_context += "\n--- Extracted Knowledge ---\n"
            for doc in extracted_docs:
                knowledge_context += f"Source ({doc.get('source')}): {json.dumps(doc.get('data'))}\n"

        # --- Real-time hospital status from MongoDB ---
        hospital_status = get_hospital_status()

        system_prompt = (
            f"You are a helpful hospital voice AI assistant. Your personality is {personality}.\n"
            f"Keep answers conversational and brief — they are spoken aloud.\n"
            f"Use this REAL-TIME hospital data to answer accurately:\n{hospital_status}\n\n"
            f"Users can book beds or checkups. Ask for their name and preferred time if they want to book.\n"
            f"BOOKING RULE: When you have the user's name, the service (bed type or doctor name), and the time, "
            f"output ONLY a JSON block starting with [BOOKING_JSON] like:\n"
            f'[BOOKING_JSON] {{"action": "book_bed", "name": "John", "type": "ICU", "time": "4 PM"}}\n'
            f'or [BOOKING_JSON] {{"action": "book_checkup", "name": "John", "doctor": "Dr. Smith", "time": "4 PM"}}\n'
            f"Do NOT mix conversational text with the JSON. If info is missing, ask for it conversationally."
        )

        if agent_prompt:
            system_prompt += f"\n\nSpecific instructions:\n{agent_prompt}"
        if knowledge_context:
            system_prompt += f"\n\nKnowledge context:\n{knowledge_context}"

        try:
            if agent_id not in self.chat_sessions:
                model = genai.GenerativeModel('gemini-2.5-flash', system_instruction=system_prompt)
                self.chat_sessions[agent_id] = model.start_chat(history=[])

            chat = self.chat_sessions[agent_id]
            response = chat.send_message(user_message)
            text_response = response.text

            if '[BOOKING_JSON]' in text_response:
                try:
                    json_str = text_response.split('[BOOKING_JSON]')[1].strip()
                    for fence in ['```json', '```']:
                        json_str = json_str.replace(fence, '')
                    json_str = json_str.strip()
                    data = json.loads(json_str)
                    if data.get('action') == 'book_bed':
                        return book_bed(data.get('name'), data.get('type'), data.get('time'))
                    elif data.get('action') == 'book_checkup':
                        return book_checkup(data.get('name'), data.get('doctor'), data.get('time'))
                except Exception as parse_err:
                    print(f"Booking JSON parse error: {parse_err}")
                    return "I had trouble processing your booking details. Could you repeat your name and preferred time?"

            return text_response

        except Exception as e:
            print(f"Gemini API Error (healthcare) [{type(e).__name__}]: {e}")
            self.chat_sessions.pop(agent_id, None)
            return f"I encountered an error: {str(e)}"

    # ------------------------------------------------------------------
    # GENERAL BOT — domain-aware, no hospital data
    # ------------------------------------------------------------------

    def generate_general_response(self, domain, user_message, agent_id=None):
        """General bot: domain-aware responses without hospital-specific data."""
        api_key = _get_api_key()
        if not api_key:
            return "Gemini API key is missing. Please set GEMINI_API_KEY in the .env file."

        domain_prompts = {
            'banking': (
                "You are a professional banking assistant. Help users with loan inquiries, "
                "account information, EMI calculations, and financial products. Be clear and accurate."
            ),
            'hotel': (
                "You are a friendly hotel concierge. Help guests with room reservations, "
                "check-in/out details, room service, and general hotel inquiries."
            ),
            'retail': (
                "You are a helpful retail assistant. Assist customers with orders, "
                "product information, availability, and complaints."
            ),
            'education': (
                "You are a knowledgeable education assistant. Help students with enrollment, "
                "class schedules, exam results, and fee payments."
            ),
            'other': "You are a helpful general AI assistant. Answer questions clearly across any topic.",
        }

        system_prompt = domain_prompts.get(domain, domain_prompts['other'])
        system_prompt += "\nKeep answers conversational and brief — they may be spoken aloud."

        # Attach any uploaded knowledge for this agent
        if agent_id and agent_id not in ('general', None):
            knowledge_context = ""
            knowledge_dir = os.path.join('./knowledge_data', agent_id)
            if os.path.exists(knowledge_dir):
                for filename in os.listdir(knowledge_dir):
                    if filename.endswith('.txt'):
                        with open(os.path.join(knowledge_dir, filename), 'r', encoding='utf-8') as f:
                            knowledge_context += f.read() + "\n"
            if knowledge_context:
                system_prompt += f"\n\nKnowledge context:\n{knowledge_context}"

        session_key = f"general_{domain}_{agent_id or 'default'}"
        try:
            if session_key not in self.chat_sessions:
                model = genai.GenerativeModel('gemini-2.5-flash', system_instruction=system_prompt)
                self.chat_sessions[session_key] = model.start_chat(history=[])

            chat = self.chat_sessions[session_key]
            response = chat.send_message(user_message)
            return response.text

        except Exception as e:
            print(f"Gemini API Error (general) [{type(e).__name__}]: {e}")
            self.chat_sessions.pop(session_key, None)
            return f"I encountered an error: {str(e)}"
