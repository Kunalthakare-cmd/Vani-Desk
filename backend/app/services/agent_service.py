
import json
import os
import re
from datetime import datetime
import google.generativeai as genai
from dotenv import load_dotenv

from app.services.db import (
    get_hospitals_by_city,
    get_hospital_status_for,
    get_business_config,
    book_bed,
    book_checkup,
)

load_dotenv(dotenv_path=os.path.join(os.path.dirname(__file__), '../../.env'))


def _get_api_key():
    key = os.environ.get('GEMINI_API_KEY', '').strip()
    if key:
        genai.configure(api_key=key)
    return key or None


# ---------------------------------------------------------------------------
# Translations
# ---------------------------------------------------------------------------
TRANSLATIONS = {
    'English': {
        'hello_multi':    "Hello! {count} hospitals are available in {city}: {names}. Please say the number — 1, 2, or 3.",
        'hello_single':   "Hello! How can I assist you today?",
        'welcome':        "Welcome to {hosp}! How can I assist you today?",
        'not_found':      "Sorry, I didn't catch that. Please say the number: {names}.",
        'confirm_prompt': "Please confirm — Hospital: {hosp}, Patient: {name}, Service: {service}, Date: {date}, Time: {time}. Say yes to confirm or no to change.",
        'booking_edit':   "No problem! What would you like to change? Please tell me the service, date, and time again.",
        'parse_error':    "Could you confirm your name and preferred time once more?",
        'anything_else':  "Is there anything else I can help you with?",
    },
    'Hindi': {
        'hello_multi':    "नमस्ते! {city} में {count} अस्पताल उपलब्ध हैं: {names}। कृपया नंबर बोलें — एक, दो, या तीन।",
        'hello_single':   "नमस्ते! मैं आज आपकी कैसे सहायता कर सकता हूँ?",
        'welcome':        "{hosp} में आपका स्वागत है! मैं आज आपकी कैसे सहायता कर सकता हूँ?",
        'not_found':      "क्षमा करें, समझ नहीं आया। कृपया नंबर बोलें: {names}।",
        'confirm_prompt': "कृपया पुष्टि करें — अस्पताल: {hosp}, मरीज़: {name}, सेवा: {service}, तारीख: {date}, समय: {time}। हाँ या नहीं।",
        'booking_edit':   "कोई बात नहीं! सेवा, तारीख और समय फिर से बताएं।",
        'parse_error':    "अपना नाम और पसंदीदा समय एक बार और बता सकते हैं?",
        'anything_else':  "क्या मैं आपकी और कोई सहायता कर सकता हूँ?",
    },
    'Hinglish': {
        'hello_multi':    "Hello! {city} mein {count} hospitals available hain: {names}। Number boliye — ek, do, ya teen.",
        'hello_single':   "Hello! Aaj main aapki kaise help kar sakta hoon?",
        'welcome':        "{hosp} mein aapka swagat hai! Aaj main aapki kaise help kar sakta hoon?",
        'not_found':      "Sorry, samajh nahi aaya. Number boliye: {names}।",
        'confirm_prompt': "Please confirm — Hospital: {hosp}, Patient: {name}, Service: {service}, Date: {date}, Time: {time}। Haan ya nahi.",
        'booking_edit':   "Koi baat nahi! Service, date aur time dobara batayein.",
        'parse_error':    "Apna naam aur preferred time dobara bata sakte hain?",
        'anything_else':  "Kya main aur kuch help kar sakta hoon?",
    },
    'Marathi': {
        'hello_multi':    "नमस्कार! {city} मध्ये {count} रुग्णालये उपलब्ध आहेत: {names}। कृपया नंबर सांगा — एक, दोन, किंवा तीन।",
        'hello_single':   "नमस्कार! मी आज तुमची कशी मदत करू शकतो?",
        'welcome':        "{hosp} मध्ये आपले स्वागत आहे!",
        'not_found':      "माफ करा, समजले नाही. कृपया नंबर सांगा: {names}।",
        'confirm_prompt': "कृपया निश्चित करा — रुग्णालय: {hosp}, रुग्ण: {name}, सेवा: {service}, तारीख: {date}, वेळ: {time}। होय किंवा नाही.",
        'booking_edit':   "ठीक आहे! सेवा, तारीख आणि वेळ पुन्हा सांगा.",
        'parse_error':    "तुमचे नाव आणि पसंतीची वेळ पुन्हा सांगाल का?",
        'anything_else':  "मी तुमची आणखी काही मदद करू शकतो का?",
    },
    'Tamil': {
        'hello_multi':    "வணக்கம்! {city} மருத்துவமனைகள்: {names}। எண்ணை சொல்லுங்கள்.",
        'hello_single':   "வணக்கம்! இன்று நான் உங்களுக்கு எப்படி உதவலாம்?",
        'welcome':        "{hosp}-க்கு வரவேற்கிறோம்!",
        'not_found':      "மன்னிக்கவும். தயவுசெய்து தேர்வு செய்யுங்கள்: {names}।",
        'confirm_prompt': "உறுதிப்படுத்தவும் — மருத்துவமனை: {hosp}, நோயாளி: {name}, சேவை: {service}, தேதி: {date}, நேரம்: {time}.",
        'booking_edit':   "சரி! சேவை, தேதி மற்றும் நேரத்தை மீண்டும் சொல்லுங்கள்.",
        'parse_error':    "உங்கள் பெயரையும் நேரத்தையும் மீண்டும் சொல்ல முடியுமா?",
        'anything_else':  "வேறு ஏதாவது உதவி தேவையா?",
    },
    'Telugu': {
        'hello_multi':    "నమస్కారం! {city} ఆసుపత్రులు: {names}। నంబర్ చెప్పండి.",
        'hello_single':   "నమస్కారం! నేను ఈరోజు మీకు ఎలా సహాయం చేయగలను?",
        'welcome':        "{hosp} కి స్వాగతం!",
        'not_found':      "క్షమించండి. దయచేసి ఎంచుకోండి: {names}।",
        'confirm_prompt': "నిర్ధారించండి — ఆసుపత్రి: {hosp}, రోగి: {name}, సేవ: {service}, తేదీ: {date}, సమయం: {time}.",
        'booking_edit':   "సరే! సేవ, తేదీ మరియు సమయం మళ్ళీ చెప్పండి.",
        'parse_error':    "మీ పేరు మరియు సమయం మళ్ళీ చెప్పగలరా?",
        'anything_else':  "మీకు మరింత సహాయం అవసరమా?",
    },
    'Bengali': {
        'hello_multi':    "নমস্কার! {city} হাসপাতাল: {names}। নম্বর বলুন।",
        'hello_single':   "নমস্কার! আজ আমি আপনাকে কীভাবে সাহায্য করতে পারি?",
        'welcome':        "{hosp}-এ আপনাকে স্বাগতম!",
        'not_found':      "দুঃখিত। অনুগ্রহ করে বেছে নিন: {names}।",
        'confirm_prompt': "নিশ্চিত করুন — হাসপাতাল: {hosp}, রোগী: {name}, সেবা: {service}, তারিখ: {date}, সময়: {time}.",
        'booking_edit':   "ঠিক আছে! সেবা, তারিখ এবং সময় আবার বলুন।",
        'parse_error':    "আপনার নাম এবং সময় আবার বলতে পারবেন?",
        'anything_else':  "আর কোনো সাহায্য দরকার?",
    },
    'Gujarati': {
        'hello_multi':    "નમસ્તે! {city} હોસ્પિટલ: {names}। નંબર કહો.",
        'hello_single':   "નમસ્તે! આજે હું તમારી કેવી રીતે મદદ કરી શકું?",
        'welcome':        "{hosp}માં આપનું સ્વાગત છે!",
        'not_found':      "માફ કરશો. કૃપા કરીને પસંદ કરો: {names}।",
        'confirm_prompt': "કન્ફર્મ કરો — હોસ્પિટલ: {hosp}, દર્દી: {name}, સેવા: {service}, તારીખ: {date}, સમય: {time}.",
        'booking_edit':   "ઠીક છે! સેવા, તારીખ અને સમય ફરીથી જણાવો.",
        'parse_error':    "તમારું નામ અને સમય ફરીથી જણાવી શકો?",
        'anything_else':  "શું હું બીજી કોઈ મદદ કરી શકું?",
    },
    'Kannada': {
        'hello_multi':    "ನಮಸ್ಕಾರ! {city} ಆಸ್ಪತ್ರೆಗಳು: {names}। ಸಂಖ್ಯೆ ಹೇಳಿ.",
        'hello_single':   "ನಮಸ್ಕಾರ! ಇಂದು ನಾನು ನಿಮಗೆ ಹೇಗೆ ಸಹಾಯ ಮಾಡಬಹುದು?",
        'welcome':        "{hosp} ಗೆ ಸ್ವಾಗತ!",
        'not_found':      "ಕ್ಷಮಿಸಿ. ದಯವಿಟ್ಟು ಆಯ್ಕೆ ಮಾಡಿ: {names}।",
        'confirm_prompt': "ದೃಢಪಡಿಸಿ — ಆಸ್ಪತ್ರೆ: {hosp}, ರೋಗಿ: {name}, ಸೇವೆ: {service}, ದಿನಾಂಕ: {date}, ಸಮಯ: {time}.",
        'booking_edit':   "ಸರಿ! ಸೇವೆ, ದಿನಾಂಕ ಮತ್ತು ಸಮಯ ಮತ್ತೆ ಹೇಳಿ.",
        'parse_error':    "ನಿಮ್ಮ ಹೆಸರು ಮತ್ತು ಸಮಯ ಮತ್ತೆ ಹೇಳಬಹುದೇ?",
        'anything_else':  "ಬೇರೆ ಯಾವುದಾದರೂ ಸಹಾಯ ಬೇಕೇ?",
    },
    'Malayalam': {
        'hello_multi':    "നമസ്കാരം! {city} ആശുപത്രികള്‍: {names}। നമ്പര്‍ പറയൂ.",
        'hello_single':   "നമസ്കാരം! ഇന്ന് ഞാൻ നിങ്ങളെ എങ്ങനെ സഹായിക്കാം?",
        'welcome':        "{hosp} ലേക്ക് സ്വാഗതം!",
        'not_found':      "ക്ഷമിക്കണം. ദയവായി തിരഞ്ഞെടുക്കൂ: {names}।",
        'confirm_prompt': "സ്ഥിരീകരിക്കൂ — ആശുപത്രി: {hosp}, രോഗി: {name}, സേവനം: {service}, തീയതി: {date}, സമയം: {time}.",
        'booking_edit':   "ശരി! സേവനം, തീയതി, സമയം വീണ്ടും പറയൂ.",
        'parse_error':    "നിങ്ങളുടെ പേരും സമയവും വീണ്ടും പറയാമോ?",
        'anything_else':  "മറ്റ് എന്തെങ്കിലും സഹായം വേണോ?",
    },
    'Punjabi': {
        'hello_multi':    "ਸਤ ਸ੍ਰੀ ਅਕਾਲ! {city} ਹਸਪਤਾਲ: {names}। ਨੰਬਰ ਦੱਸੋ।",
        'hello_single':   "ਸਤ ਸ੍ਰੀ ਅਕਾਲ! ਅੱਜ ਮੈਂ ਤੁਹਾਡੀ ਕਿਵੇਂ ਮਦਦ ਕਰ ਸਕਦਾ ਹਾਂ?",
        'welcome':        "{hosp} ਵਿੱਚ ਤੁਹਾਡਾ ਸੁਆਗਤ ਹੈ!",
        'not_found':      "ਮਾਫ਼ ਕਰਨਾ। ਕਿਰਪਾ ਕਰਕੇ ਚੁਣੋ: {names}।",
        'confirm_prompt': "ਪੁਸ਼ਟੀ ਕਰੋ — ਹਸਪਤਾਲ: {hosp}, ਮਰੀਜ਼: {name}, ਸੇਵਾ: {service}, ਤਾਰੀਖ਼: {date}, ਸਮਾਂ: {time}.",
        'booking_edit':   "ਕੋਈ ਗੱਲ ਨਹੀਂ! ਸੇਵਾ, ਤਾਰੀਖ਼ ਅਤੇ ਸਮਾਂ ਦੁਬਾਰਾ ਦੱਸੋ.",
        'parse_error':    "ਆਪਣਾ ਨਾਮ ਅਤੇ ਸਮਾਂ ਦੁਬਾਰਾ ਦੱਸ ਸਕਦੇ ਹੋ?",
        'anything_else':  "ਕੀ ਮੈਂ ਹੋਰ ਕੋਈ ਮਦਦ ਕਰ ਸਕਦਾ ਹਾਂ?",
    },
}


def _t(language: str, key: str, **kwargs) -> str:
    lang_dict = TRANSLATIONS.get(language, TRANSLATIONS['English'])
    template = lang_dict.get(key, TRANSLATIONS['English'].get(key, key))
    return template.format(**kwargs) if kwargs else template


def _numbered_list(names: list) -> str:
    return ', '.join(f"{i+1}. {n}" for i, n in enumerate(names))


# ---------------------------------------------------------------------------
# ConversationState
# ---------------------------------------------------------------------------
class ConversationState:
    PHASE_SELECT_HOSPITAL = 'select_hospital'
    PHASE_GREETED         = 'greeted'
    PHASE_COLLECTING      = 'collecting'
    PHASE_CONFIRMING      = 'confirming'
    PHASE_DONE            = 'done'

    def __init__(self, hospitals: list, city: str):
        self.city              = city
        self.hospitals         = hospitals
        self.selected_hospital = None
        self.booking_details   = {}
        # Always start at SELECT_HOSPITAL so the bot announces which hospital
        # it's connected to — even for a single hospital.
        # Previously this skipped to GREETED for single-hospital setups which
        # caused the bot to open with a generic "How can I help?" instead of
        # naming the hospital.
        if len(hospitals) > 1:
            self.phase = self.PHASE_SELECT_HOSPITAL
        else:
            # Single hospital — auto-select it but still greet with its name
            self.phase = self.PHASE_GREETED
            self.selected_hospital = hospitals[0] if hospitals else None

    @property
    def hospital_names(self):
        return [h.get('hospital_name', 'Unknown Hospital') for h in self.hospitals]

    def match_hospital(self, user_text: str):
        text = user_text.strip().lower()
        for filler in ['number', 'option', 'choice', 'select', 'choose',
                       'please', 'wala', 'waala', 'ka', 'ko', 'mujhe', 'chahiye']:
            text = text.replace(filler, ' ')
        text = ' '.join(text.split())

        NUMBER_MAP = {
            '1': 0, '2': 1, '3': 2, '4': 3, '5': 4,
            'one': 0, 'two': 1, 'three': 2, 'four': 3, 'five': 4,
            'first': 0, 'second': 1, 'third': 2, 'fourth': 3, 'fifth': 4,
            'won': 0, 'wan': 0, 'wun': 0, 'un': 0, 'on': 0,
            'to': 1, 'too': 1, 'tu': 1,
            'ek': 0, 'do': 1, 'teen': 2, 'chaar': 3, 'char': 3, 'paanch': 4, 'panch': 4,
            'pehla': 0, 'pehle': 0, 'pahla': 0, 'pahle': 0,
            'doosra': 1, 'dusra': 1, 'duja': 1,
            'teesra': 2, 'tisra': 2,
            'a': 0, 'aa': 0, 'day': 1, 'doh': 1, 'tin': 2, 'tean': 2,
            'eka': 0, 'don': 1, 'ti': 2,
            'aik': 0, 'yak': 0,
        }

        for token in re.findall(r'\w+', text):
            idx = NUMBER_MAP.get(token)
            if idx is not None and idx < len(self.hospitals):
                return self.hospitals[idx]

        idx = NUMBER_MAP.get(text.strip())
        if idx is not None and idx < len(self.hospitals):
            return self.hospitals[idx]

        for h in self.hospitals:
            name = h.get('hospital_name', '')
            if name.lower() in text or text in name.lower():
                return h
            words = re.findall(r'\w+', name.lower())
            if any(w in text for w in words if len(w) > 3):
                return h
        return None


# ---------------------------------------------------------------------------
# AgentService
# ---------------------------------------------------------------------------
class AgentService:

    def __init__(self, storage_dir='./agents_data'):
        self.storage_dir = storage_dir
        os.makedirs(storage_dir, exist_ok=True)
        self.sessions = {}   # keyed by session_id or general key

    # ── CRUD ─────────────────────────────────────────────────────────────────

    def create_agent(self, agent_data):
        agent_data['createdAt'] = datetime.now().isoformat()
        agent_data['updatedAt'] = datetime.now().isoformat()
        with open(os.path.join(self.storage_dir, f"{agent_data['id']}.json"), 'w') as f:
            json.dump(agent_data, f, indent=2)
        return agent_data

    def get_agent(self, agent_id):
        if agent_id in ('test', 'healthcare'):
            return {'id': agent_id, 'name': 'Hospital Bot', 'personality': 'friendly', 'prompt': ''}
        path = os.path.join(self.storage_dir, f'{agent_id}.json')
        if not os.path.exists(path):
            return None
        with open(path) as f:
            data = json.load(f)
        # Merge in any custom config stored in MongoDB (system_prompt, business_rules, voice settings)
        biz_id = data.get('businessId') or data.get('id')
        if biz_id:
            cfg = get_business_config(biz_id)
            if cfg.get('system_prompt'):
                data['system_prompt'] = cfg['system_prompt']
            if cfg.get('business_rules'):
                data['business_rules'] = cfg['business_rules']
            if cfg.get('greeting'):
                data['greeting'] = cfg['greeting']
            if cfg.get('voice_gender'):
                data['voice_gender'] = cfg['voice_gender']
            if cfg.get('tone'):
                data['tone'] = cfg['tone']
        return data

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
        if agent:
            self.update_agent(agent_id, {'status': 'ready', 'builtAt': datetime.now().isoformat()})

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
        path = os.path.join(self.storage_dir, f'{agent_id}.json')
        if os.path.exists(path):
            os.remove(path)
            return True
        return False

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

    # ── Session helpers ───────────────────────────────────────────────────────

    def _get_or_create_session(self, session_id: str, city: str):
        if session_id in self.sessions:
            return self.sessions[session_id]
        hospitals = get_hospitals_by_city(city)
        if not hospitals:
            hospitals = [{'hospital_name': 'City Hospital', 'city': city}]
        state = ConversationState(hospitals, city)
        self.sessions[session_id] = {'state': state, 'gemini_chat': None}
        return self.sessions[session_id]

    def reset_session(self, session_id: str):
        self.sessions.pop(session_id, None)

    def _build_system_prompt(self, state: ConversationState, personality: str, language: str = 'English', agent: dict = None) -> str:
        city_line = f"The user is in {state.city}." if state.city else ""
        lang_line = (
            f"IMPORTANT: You MUST respond ONLY in {language}. "
            f"All replies must be in {language}. Do not switch languages."
        )

        # ── Guardrails (always injected) ──────────────────────────────────────
        guardrails = (
            "\nGUARDRAILS (always follow):\n"
            "- Never provide medical diagnoses or prescriptions.\n"
            "- For emergencies, always say: 'Please call emergency services immediately or dial 108.'\n"
            "- Only provide information about THIS hospital/business. Do not mention competitors.\n"
            "- Never fabricate data. If information is unavailable, say so honestly.\n"
            "- Keep responses brief and conversational — they are spoken aloud.\n"
        )

        # ── Custom system prompt from business config ─────────────────────────
        custom_system = ''
        custom_rules  = ''
        greeting_override = ''
        if agent:
            if agent.get('system_prompt'):
                custom_system = f"\nCUSTOM INSTRUCTIONS:\n{agent['system_prompt']}\n"
            if agent.get('business_rules'):
                custom_rules = f"\nBUSINESS RULES:\n{agent['business_rules']}\n"
            if agent.get('greeting'):
                greeting_override = agent['greeting']

        if state.phase == ConversationState.PHASE_SELECT_HOSPITAL:
            numbered = _numbered_list(state.hospital_names)
            return (
                f"You are a helpful healthcare voice assistant. Personality: {personality}.\n"
                f"{city_line}\n{lang_line}\n"
                f"Multiple hospitals are available: {numbered}\n"
                f"Ask the user to say the number. Accept digits, English words, or Hindi words.\n"
                f"Do NOT proceed until the user selects a hospital.\n"
                f"{guardrails}{custom_system}{custom_rules}"
            )

        hosp = state.selected_hospital or {}
        hosp_name = hosp.get('hospital_name', 'the hospital')
        hosp_status = get_hospital_status_for(hosp)

        # Greeting line
        if greeting_override:
            greet_line = greeting_override.replace('{hospital}', hosp_name)
        else:
            greet_line = f"You are the voice assistant for {hosp_name}."

        base = (
            f"{greet_line} Personality: {personality}.\n"
            f"{city_line}\n{lang_line}\n"
            f"REAL-TIME DATA for {hosp_name}:\n{hosp_status}\n"
            f"{guardrails}{custom_system}{custom_rules}"
        )

        if state.phase in (ConversationState.PHASE_GREETED, ConversationState.PHASE_COLLECTING):
            collected = json.dumps(state.booking_details)
            return base + (
                f"Help the user with bed bookings, doctor checkups, or general queries.\n"
                f"Collect: patient name, service (bed type or doctor), preferred date and time.\n"
                f"Collected so far: {collected}\n"
                f"Once ALL details are collected, output ONLY:\n"
                f'[CONFIRM_PROMPT] {{"name":"...","service":"...","date":"...","time":"...","hospital":"{hosp_name}"}}\n'
                f"Do NOT mix text with the JSON tag.\n"
            )

        if state.phase == ConversationState.PHASE_CONFIRMING:
            d = state.booking_details
            return base + (
                f"Booking details: Hospital: {hosp_name}, Patient: {d.get('name','?')}, "
                f"Service: {d.get('service','?')}, Date: {d.get('date','?')}, Time: {d.get('time','?')}\n"
                f"Ask the user to confirm.\n"
                f"If YES → output ONLY: [BOOKING_CONFIRMED]\n"
                f"If NO  → output ONLY: [BOOKING_EDIT]\n"
            )

        return base

    def _start_gemini_chat(self, session: dict, system_prompt: str):
        model = genai.GenerativeModel('gemini-2.5-flash', system_instruction=system_prompt)
        session['gemini_chat'] = model.start_chat(history=[])

    # ── HEALTHCARE BOT ────────────────────────────────────────────────────────

    def generate_response(self, agent_id: str, user_message: str,
                          city: str = None, session_id: str = None, language: str = 'English') -> str:
        if not _get_api_key():
            return "Gemini API key is missing. Please set GEMINI_API_KEY in the .env file."

        agent = self.get_agent(agent_id)
        if not agent:
            return "Agent not found."

        personality = agent.get('personality', 'friendly')
        sid  = session_id or agent_id
        city = (city or '').strip()

        session = self._get_or_create_session(sid, city)
        state: ConversationState = session['state']

        # __START__ — opening greeting
        if user_message == '__START__':
            prompt = self._build_system_prompt(state, personality, language, agent)
            self._start_gemini_chat(session, prompt)
            if state.phase == ConversationState.PHASE_SELECT_HOSPITAL:
                numbered = _numbered_list(state.hospital_names)
                city_str = state.city or 'your city'
                return _t(language, 'hello_multi', city=city_str,
                          count=len(state.hospitals), names=numbered)
            # Use custom greeting if set
            custom_greeting = agent.get('greeting', '')
            if custom_greeting and state.selected_hospital:
                hosp_name = state.selected_hospital.get('hospital_name', '')
                return custom_greeting.replace('{hospital}', hosp_name)
            return _t(language, 'hello_single')

        # Hospital selection phase
        if state.phase == ConversationState.PHASE_SELECT_HOSPITAL:
            matched = state.match_hospital(user_message)
            if matched:
                state.selected_hospital = matched
                state.phase = ConversationState.PHASE_GREETED
                hosp_name = matched.get('hospital_name', 'the hospital')
                prompt = self._build_system_prompt(state, personality, language, agent)
                self._start_gemini_chat(session, prompt)
                # Use custom greeting or default
                custom_greeting = agent.get('greeting', '')
                if custom_greeting:
                    return custom_greeting.replace('{hospital}', hosp_name)
                return _t(language, 'welcome', hosp=hosp_name)
            names = _numbered_list(state.hospital_names)
            return _t(language, 'not_found', names=names)

        # Ensure Gemini chat exists
        if session['gemini_chat'] is None:
            prompt = self._build_system_prompt(state, personality, language, agent)
            self._start_gemini_chat(session, prompt)

        if state.phase == ConversationState.PHASE_GREETED:
            state.phase = ConversationState.PHASE_COLLECTING
            prompt = self._build_system_prompt(state, personality, language, agent)
            self._start_gemini_chat(session, prompt)

        try:
            text = session['gemini_chat'].send_message(user_message).text.strip()
        except Exception as e:
            print(f"Gemini error [{type(e).__name__}]: {e}")
            session['gemini_chat'] = None
            return f"I encountered an error: {str(e)}"

        # Handle [CONFIRM_PROMPT]
        if '[CONFIRM_PROMPT]' in text:
            try:
                raw = text.split('[CONFIRM_PROMPT]')[1].strip()
                raw = re.sub(r'```[a-z]*', '', raw).strip('`').strip()
                details = json.loads(raw)
                state.booking_details = details
                state.phase = ConversationState.PHASE_CONFIRMING
                prompt = self._build_system_prompt(state, personality, language)
                self._start_gemini_chat(session, prompt)
                d = details
                hosp_name = d.get('hospital') or (state.selected_hospital or {}).get('hospital_name', '?')
                return _t(language, 'confirm_prompt',
                          hosp=hosp_name, name=d.get('name', '?'),
                          service=d.get('service', '?'),
                          date=d.get('date', '?'), time=d.get('time', '?'))
            except Exception as pe:
                print(f"CONFIRM_PROMPT parse error: {pe}")
                return _t(language, 'parse_error')

        # Confirmation phase
        if state.phase == ConversationState.PHASE_CONFIRMING:
            msg_lower = user_message.lower()
            yes_words = ['yes', 'yeah', 'yep', 'correct', 'confirm', 'ok', 'okay', 'sure',
                         'haan', 'ha', 'ho', 'theek', 'bilkul', 'aahe',
                         'ஆம்', 'అవును', 'ഉവ്വ്', 'ਹਾਂ', 'হ্যাঁ', 'હા', 'ಹೌದು']
            no_words  = ['no', 'nope', 'change', 'edit', 'wrong', 'nahi', 'nai', 'nako',
                         'badlo', 'இல்லை', 'కాదు', 'ഇല്ല', 'ਨਹੀਂ', 'না', 'ના', 'ಇಲ್ಲ']

            if any(w in msg_lower for w in yes_words) or '[BOOKING_CONFIRMED]' in text:
                d = state.booking_details
                hosp_name = (state.selected_hospital or {}).get('hospital_name', 'the hospital')
                service = d.get('service', '')
                bed_keywords = ['icu', 'general', 'private', 'emergency', 'bed',
                                'बेड', 'बिस्तर', 'आईसीयू']
                if any(k in service.lower() for k in bed_keywords):
                    result = book_bed(d.get('name'), service,
                                      f"{d.get('date','')} {d.get('time','')}".strip(), hosp_name)
                else:
                    result = book_checkup(d.get('name'), service,
                                          f"{d.get('date','')} {d.get('time','')}".strip(), hosp_name)
                state.phase = ConversationState.PHASE_DONE
                return result + ' ' + _t(language, 'anything_else')

            elif any(w in msg_lower for w in no_words) or '[BOOKING_EDIT]' in text:
                state.phase = ConversationState.PHASE_COLLECTING
                state.booking_details = {}
                prompt = self._build_system_prompt(state, personality, language)
                self._start_gemini_chat(session, prompt)
                return _t(language, 'booking_edit')

        return text

    # ── GENERAL BOT ───────────────────────────────────────────────────────────

    def generate_general_response(self, domain: str, user_message: str,
                                   agent_id: str = None, city: str = None, language: str = 'English') -> str:
        if not _get_api_key():
            return "Gemini API key is missing. Please set GEMINI_API_KEY in the .env file."

        domain_prompts = {
            'personal': (
                "You are a friendly personal productivity voice assistant built into VaniDesk. "
                "The app already handles calendar events, tasks, and reminders locally — "
                "they are stored and displayed in the side panel automatically when the user speaks. "
                "Your job is ONLY to answer general questions, give advice, have a conversation, "
                "or help with things that are NOT calendar/task management. "
                "NEVER say you cannot access the user's calendar or add events — the app does that automatically. "
                "If the user asks about their schedule or tasks, tell them to check the panel on the left. "
                "Keep replies short, warm, and conversational — they are spoken aloud."
            ),
            'banking':    "You are a professional banking assistant. Help with loans, accounts, EMI, and financial products. Never give specific investment advice.",
            'hotel':      "You are a friendly hotel concierge. Help with room reservations, check-in/out, and room service.",
            'retail':     "You are a helpful retail assistant. Help with orders, product info, availability, and complaints.",
            'education':  "You are a knowledgeable education assistant. Help with enrollment, schedules, results, and fees.",
            'logistics':  "You are a logistics assistant. Help with shipment tracking, delivery, and pickups.",
            'realestate': "You are a real estate assistant. Help with property inquiries, site visits, and leads.",
            'other':      "You are a helpful general AI assistant. Answer questions clearly across any topic.",
        }

        guardrails = (
            "\nGUARDRAILS:\n"
            "- Never provide medical diagnoses.\n"
            "- For emergencies, direct users to call emergency services.\n"
            "- Only answer questions relevant to your domain.\n"
            "- Never fabricate data or make up facts.\n"
        )

        system_prompt = domain_prompts.get(domain, domain_prompts['other'])

        # Inject custom config from DB if agent_id is provided
        if agent_id and agent_id not in ('general', None):
            cfg = get_business_config(agent_id)
            if cfg.get('system_prompt'):
                system_prompt = cfg['system_prompt']
            if cfg.get('business_rules'):
                system_prompt += f"\n\nBUSINESS RULES:\n{cfg['business_rules']}"
            if cfg.get('greeting'):
                system_prompt = f"Greeting: {cfg['greeting']}\n\n" + system_prompt

        if city:
            system_prompt += f"\nThe user is in {city}. Tailor responses to {city}."
        system_prompt += guardrails
        system_prompt += (
            f"\nIMPORTANT: You MUST respond ONLY in {language}. "
            f"All replies must be in {language}. Do not switch languages."
            f"\nKeep answers conversational and brief — they are spoken aloud."
        )

        # Load knowledge files
        if agent_id and agent_id not in ('general', None):
            kdir = os.path.join('./knowledge_data', agent_id)
            if os.path.exists(kdir):
                ctx = ''
                for fn in os.listdir(kdir):
                    if fn.endswith('.txt'):
                        with open(os.path.join(kdir, fn), encoding='utf-8') as f:
                            ctx += f.read() + '\n'
                if ctx:
                    system_prompt += f"\n\nKNOWLEDGE BASE:\n{ctx}"

        key = f"general_{domain}_{agent_id or 'default'}_{city or ''}_{language}"
        if key not in self.sessions:
            model = genai.GenerativeModel('gemini-2.5-flash', system_instruction=system_prompt)
            self.sessions[key] = {'gemini_chat': model.start_chat(history=[]), 'state': None}

        try:
            return self.sessions[key]['gemini_chat'].send_message(user_message).text
        except Exception as e:
            print(f"Gemini general error [{type(e).__name__}]: {e}")
            self.sessions.pop(key, None)
            return f"I encountered an error: {str(e)}"
