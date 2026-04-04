import json
import os
import re
from datetime import datetime
import google.generativeai as genai
from dotenv import load_dotenv

from app.services.db import (
    get_hospitals_by_city,
    get_hospital_status_for,
    book_bed,
    book_checkup,
)

<<<<<<< HEAD
# Load .env explicitly from the backend root so the key is always available
load_dotenv(dotenv_path=os.path.join(os.path.dirname(__file__), '../../.env'))


def _get_api_key():
    """Read the Gemini API key fresh each call and reconfigure genai."""
    key = os.environ.get('GEMINI_API_KEY', '').strip()
    if key:
        genai.configure(api_key=key)
    return key or None

=======
load_dotenv(dotenv_path=os.path.join(os.path.dirname(__file__), '../../.env'))
>>>>>>> ba90f48 (Hospital Bot 100% done)


def _get_api_key():
    key = os.environ.get('GEMINI_API_KEY', '').strip()
    if key:
        genai.configure(api_key=key)
    return key or None


# ─────────────────────────────────────────────────────────────────────────────
# Translations for hardcoded bot responses
# ─────────────────────────────────────────────────────────────────────────────
TRANSLATIONS = {
    'English': {
        'hello_multi':    "Hello! {count} hospitals are available in {city}: {names}. Please say the number — 1, 2, or 3.",
        'hello_single':   "Hello! How can I assist you today?",
        'welcome':        "Welcome to {hosp}! How can I assist you today?",
        'not_found':      "Sorry, I didn't catch that. Please say the number: {names}.",
        'confirm_prompt': "Please confirm your booking — Hospital: {hosp}, Patient: {name}, Service: {service}, Date: {date}, Time: {time}. Say yes to confirm or no to change.",
        'booking_edit':   "No problem! What would you like to change? Please tell me the service, date, and time again.",
        'parse_error':    "I have all your details. Could you confirm your name and preferred time once more?",
        'anything_else':  "Is there anything else I can help you with?",
    },
    'Hindi': {
        'hello_multi':    "नमस्ते! {city} में {count} अस्पताल उपलब्ध हैं: {names}। कृपया नंबर बोलें — एक, दो, या तीन।",
        'hello_single':   "नमस्ते! मैं आज आपकी कैसे सहायता कर सकता हूँ?",
        'welcome':        "{hosp} में आपका स्वागत है! मैं आज आपकी कैसे सहायता कर सकता हूँ?",
        'not_found':      "क्षमा करें, समझ नहीं आया। कृपया नंबर बोलें: {names}।",
        'confirm_prompt': "कृपया अपनी बुकिंग की पुष्टि करें — अस्पताल: {hosp}, मरीज़: {name}, सेवा: {service}, तारीख: {date}, समय: {time}। पुष्टि के लिए हाँ कहें या बदलाव के लिए नहीं।",
        'booking_edit':   "कोई बात नहीं! आप क्या बदलना चाहते हैं? कृपया सेवा, तारीख और समय फिर से बताएं।",
        'parse_error':    "मेरे पास आपकी सभी जानकारी है। क्या आप अपना नाम और पसंदीदा समय एक बार और बता सकते हैं?",
        'anything_else':  "क्या मैं आपकी और कोई सहायता कर सकता हूँ?",
    },
    'Marathi': {
        'hello_multi':    "नमस्कार! {city} मध्ये {count} रुग्णालये उपलब्ध आहेत: {names}। कृपया नंबर सांगा — एक, दोन, किंवा तीन।",
        'hello_single':   "नमस्कार! मी आज तुमची कशी मदत करू शकतो?",
        'welcome':        "{hosp} मध्ये आपले स्वागत आहे! मी आज तुमची कशी मदत करू शकतो?",
        'not_found':      "माफ करा, समजले नाही. कृपया नंबर सांगा: {names}।",
        'confirm_prompt': "कृपया तुमची बुकिंग निश्चित करा — रुग्णालय: {hosp}, रुग्ण: {name}, सेवा: {service}, तारीख: {date}, वेळ: {time}। होय म्हणा किंवा बदलासाठी नाही म्हणा।",
        'booking_edit':   "ठीक आहे! तुम्हाला काय बदलायचे आहे? कृपया सेवा, तारीख आणि वेळ पुन्हा सांगा।",
        'parse_error':    "माझ्याकडे तुमची सर्व माहिती आहे. तुमचे नाव आणि पसंतीची वेळ पुन्हा सांगाल का?",
        'anything_else':  "मी तुमची आणखी काही मदत करू शकतो का?",
    },
    'Tamil': {
        'hello_multi':    "வணக்கம்! நான் உங்களை {city} மருத்துவமனைகளுடன் இணைக்கலாம். எங்களிடம் உள்ளன: {names}। நீங்கள் எந்த மருத்துவமனையை விரும்புகிறீர்கள்?",
        'hello_single':   "வணக்கம்! இன்று நான் உங்களுக்கு எப்படி உதவலாம்?",
        'welcome':        "{hosp}-க்கு வரவேற்கிறோம்! இன்று நான் உங்களுக்கு எப்படி உதவலாம்?",
        'not_found':      "மன்னிக்கவும், புரியவில்லை. தயவுசெய்து இவற்றிலிருந்து தேர்வு செய்யுங்கள்: {names}।",
        'confirm_prompt': "உங்கள் முன்பதிவை உறுதிப்படுத்தவும் — மருத்துவமனை: {hosp}, நோயாளி: {name}, சேவை: {service}, தேதி: {date}, நேரம்: {time}। ஆம் என்று சொல்லுங்கள் அல்லது மாற்றத்திற்கு இல்லை என்று சொல்லுங்கள்.",
        'booking_edit':   "பரவாயில்லை! நீங்கள் என்ன மாற்ற விரும்புகிறீர்கள்? சேவை, தேதி மற்றும் நேரத்தை மீண்டும் சொல்லுங்கள்.",
        'parse_error':    "உங்கள் விவரங்கள் என்னிடம் உள்ளன. உங்கள் பெயரையும் விருப்பமான நேரத்தையும் மீண்டும் சொல்ல முடியுமா?",
        'anything_else':  "வேறு ஏதாவது உதவி தேவையா?",
    },
    'Telugu': {
        'hello_multi':    "నమస్కారం! నేను మీకు {city} లోని ఆసుపత్రులతో అనుసంధానించగలను. మాకు ఉన్నవి: {names}। మీరు ఏ ఆసుపత్రిని ఎంచుకోవాలనుకుంటున్నారు?",
        'hello_single':   "నమస్కారం! నేను ఈరోజు మీకు ఎలా సహాయం చేయగలను?",
        'welcome':        "{hosp} కి స్వాగతం! నేను ఈరోజు మీకు ఎలా సహాయం చేయగలను?",
        'not_found':      "క్షమించండి, అర్థం కాలేదు. దయచేసి వీటిలో ఒకదాన్ని ఎంచుకోండి: {names}।",
        'confirm_prompt': "మీ బుకింగ్ నిర్ధారించండి — ఆసుపత్రి: {hosp}, రోగి: {name}, సేవ: {service}, తేదీ: {date}, సమయం: {time}। అవును అని చెప్పండి లేదా మార్పు కోసం కాదు అని చెప్పండి.",
        'booking_edit':   "సరే! మీరు ఏమి మార్చాలనుకుంటున్నారు? సేవ, తేదీ మరియు సమయం మళ్ళీ చెప్పండి.",
        'parse_error':    "మీ వివరాలు నా దగ్గర ఉన్నాయి. మీ పేరు మరియు ఇష్టమైన సమయం మళ్ళీ చెప్పగలరా?",
        'anything_else':  "మీకు మరింత సహాయం అవసరమా?",
    },
    'Bengali': {
        'hello_multi':    "নমস্কার! আমি আপনাকে {city}-এর হাসপাতালগুলির সাথে সংযুক্ত করতে পারি। আমাদের কাছে আছে: {names}। আপনি কোন হাসপাতাল বেছে নিতে চান?",
        'hello_single':   "নমস্কার! আজ আমি আপনাকে কীভাবে সাহায্য করতে পারি?",
        'welcome':        "{hosp}-এ আপনাকে স্বাগতম! আজ আমি আপনাকে কীভাবে সাহায্য করতে পারি?",
        'not_found':      "দুঃখিত, বুঝতে পারিনি। অনুগ্রহ করে এগুলি থেকে বেছে নিন: {names}।",
        'confirm_prompt': "আপনার বুকিং নিশ্চিত করুন — হাসপাতাল: {hosp}, রোগী: {name}, সেবা: {service}, তারিখ: {date}, সময়: {time}। হ্যাঁ বলুন বা পরিবর্তনের জন্য না বলুন।",
        'booking_edit':   "ঠিক আছে! আপনি কী পরিবর্তন করতে চান? অনুগ্রহ করে সেবা, তারিখ এবং সময় আবার বলুন।",
        'parse_error':    "আপনার সমস্ত তথ্য আমার কাছে আছে। আপনার নাম এবং পছন্দের সময় আবার বলতে পারবেন?",
        'anything_else':  "আর কোনো সাহায্য দরকার?",
    },
    'Gujarati': {
        'hello_multi':    "નમસ્તે! હું તમને {city}ની હોસ્પિટલો સાથે જોડી શકું છું. અમારી પાસે છે: {names}। તમે કઈ હોસ્પિટલ પસંદ કરવા માંગો છો?",
        'hello_single':   "નમસ્તે! આજે હું તમારી કેવી રીતે મદદ કરી શકું?",
        'welcome':        "{hosp}માં આપનું સ્વાગત છે! આજે હું તમારી કેવી રીતે મદદ કરી શકું?",
        'not_found':      "માફ કરશો, સમજ ન પડ્યું. કૃપા કરીને આમાંથી પસંદ કરો: {names}।",
        'confirm_prompt': "કૃપા કરીને તમારી બુકિંગ કન્ફર્મ કરો — હોસ્પિટલ: {hosp}, દર્દી: {name}, સેવા: {service}, તારીખ: {date}, સમય: {time}। હા કહો અથવા ફેરફાર માટે ના કહો।",
        'booking_edit':   "ઠીક છે! તમે શું બદલવા માંગો છો? કૃપા કરીને સેવા, તારીખ અને સમય ફરીથી જણાવો।",
        'parse_error':    "તમારી બધી માહિતી મારી પાસે છે. શું તમે તમારું નામ અને પસંદગીનો સમય ફરીથી જણાવી શકો?",
        'anything_else':  "શું હું બીજી કોઈ મદદ કરી શકું?",
    },
    'Kannada': {
        'hello_multi':    "ನಮಸ್ಕಾರ! ನಾನು ನಿಮ್ಮನ್ನು {city} ನ ಆಸ್ಪತ್ರೆಗಳೊಂದಿಗೆ ಸಂಪರ್ಕಿಸಬಲ್ಲೆ. ನಮ್ಮಲ್ಲಿ ಇವೆ: {names}। ನೀವು ಯಾವ ಆಸ್ಪತ್ರೆ ಆಯ್ಕೆ ಮಾಡಲು ಬಯಸುತ್ತೀರಿ?",
        'hello_single':   "ನಮಸ್ಕಾರ! ಇಂದು ನಾನು ನಿಮಗೆ ಹೇಗೆ ಸಹಾಯ ಮಾಡಬಹುದು?",
        'welcome':        "{hosp} ಗೆ ಸ್ವಾಗತ! ಇಂದು ನಾನು ನಿಮಗೆ ಹೇಗೆ ಸಹಾಯ ಮಾಡಬಹುದು?",
        'not_found':      "ಕ್ಷಮಿಸಿ, ಅರ್ಥವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಇವುಗಳಿಂದ ಆಯ್ಕೆ ಮಾಡಿ: {names}।",
        'confirm_prompt': "ನಿಮ್ಮ ಬುಕಿಂಗ್ ದೃಢಪಡಿಸಿ — ಆಸ್ಪತ್ರೆ: {hosp}, ರೋಗಿ: {name}, ಸೇವೆ: {service}, ದಿನಾಂಕ: {date}, ಸಮಯ: {time}। ಹೌದು ಎಂದು ಹೇಳಿ ಅಥವಾ ಬದಲಾವಣೆಗೆ ಇಲ್ಲ ಎಂದು ಹೇಳಿ.",
        'booking_edit':   "ಸರಿ! ನೀವು ಏನು ಬದಲಾಯಿಸಲು ಬಯಸುತ್ತೀರಿ? ದಯವಿಟ್ಟು ಸೇವೆ, ದಿನಾಂಕ ಮತ್ತು ಸಮಯ ಮತ್ತೆ ಹೇಳಿ.",
        'parse_error':    "ನಿಮ್ಮ ಎಲ್ಲಾ ವಿವರಗಳು ನನ್ನ ಬಳಿ ಇವೆ. ನಿಮ್ಮ ಹೆಸರು ಮತ್ತು ಆದ್ಯತೆಯ ಸಮಯ ಮತ್ತೆ ಹೇಳಬಹುದೇ?",
        'anything_else':  "ಬೇರೆ ಯಾವುದಾದರೂ ಸಹಾಯ ಬೇಕೇ?",
    },
    'Malayalam': {
        'hello_multi':    "നമസ്കാരം! {city} ലെ ആശുപത്രികളുമായി ഞാൻ നിങ്ങളെ ബന്ധിപ്പിക്കാം. ഞങ്ങളുടെ പക്കൽ ഉള്ളത്: {names}। നിങ്ങൾ ഏത് ആശുപത്രി തിരഞ്ഞെടുക്കാൻ ആഗ്രഹിക്കുന്നു?",
        'hello_single':   "നമസ്കാരം! ഇന്ന് ഞാൻ നിങ്ങളെ എങ്ങനെ സഹായിക്കാം?",
        'welcome':        "{hosp} ലേക്ക് സ്വാഗതം! ഇന്ന് ഞാൻ നിങ്ങളെ എങ്ങനെ സഹായിക്കാം?",
        'not_found':      "ക്ഷമിക്കണം, മനസ്സിലായില്ല. ദയവായി ഇവയിൽ നിന്ന് തിരഞ്ഞെടുക്കൂ: {names}।",
        'confirm_prompt': "നിങ്ങളുടെ ബുക്കിംഗ് സ്ഥിരീകരിക്കൂ — ആശുപത്രി: {hosp}, രോഗി: {name}, സേവനം: {service}, തീയതി: {date}, സമയം: {time}। ഉവ്വ് എന്ന് പറയൂ അല്ലെങ്കിൽ മാറ്റത്തിന് ഇല്ല എന്ന് പറയൂ.",
        'booking_edit':   "ശരി! നിങ്ങൾ എന്ത് മാറ്റണം? ദയവായി സേവനം, തീയതി, സമയം വീണ്ടും പറയൂ.",
        'parse_error':    "നിങ്ങളുടെ എല്ലാ വിവരങ്ങളും എന്റെ പക്കൽ ഉണ്ട്. നിങ്ങളുടെ പേരും ഇഷ്ടപ്പെട്ട സമയവും വീണ്ടും പറയാമോ?",
        'anything_else':  "മറ്റ് എന്തെങ്കിലും സഹായം വേണോ?",
    },
    'Punjabi': {
        'hello_multi':    "ਸਤ ਸ੍ਰੀ ਅਕਾਲ! ਮੈਂ ਤੁਹਾਨੂੰ {city} ਦੇ ਹਸਪਤਾਲਾਂ ਨਾਲ ਜੋੜ ਸਕਦਾ ਹਾਂ। ਸਾਡੇ ਕੋਲ ਹਨ: {names}। ਤੁਸੀਂ ਕਿਹੜਾ ਹਸਪਤਾਲ ਚੁਣਨਾ ਚਾਹੁੰਦੇ ਹੋ?",
        'hello_single':   "ਸਤ ਸ੍ਰੀ ਅਕਾਲ! ਅੱਜ ਮੈਂ ਤੁਹਾਡੀ ਕਿਵੇਂ ਮਦਦ ਕਰ ਸਕਦਾ ਹਾਂ?",
        'welcome':        "{hosp} ਵਿੱਚ ਤੁਹਾਡਾ ਸੁਆਗਤ ਹੈ! ਅੱਜ ਮੈਂ ਤੁਹਾਡੀ ਕਿਵੇਂ ਮਦਦ ਕਰ ਸਕਦਾ ਹਾਂ?",
        'not_found':      "ਮਾਫ਼ ਕਰਨਾ, ਸਮਝ ਨਹੀਂ ਆਇਆ। ਕਿਰਪਾ ਕਰਕੇ ਇਹਨਾਂ ਵਿੱਚੋਂ ਚੁਣੋ: {names}।",
        'confirm_prompt': "ਕਿਰਪਾ ਕਰਕੇ ਆਪਣੀ ਬੁਕਿੰਗ ਦੀ ਪੁਸ਼ਟੀ ਕਰੋ — ਹਸਪਤਾਲ: {hosp}, ਮਰੀਜ਼: {name}, ਸੇਵਾ: {service}, ਤਾਰੀਖ਼: {date}, ਸਮਾਂ: {time}। ਹਾਂ ਕਹੋ ਜਾਂ ਬਦਲਾਅ ਲਈ ਨਹੀਂ ਕਹੋ।",
        'booking_edit':   "ਕੋਈ ਗੱਲ ਨਹੀਂ! ਤੁਸੀਂ ਕੀ ਬਦਲਣਾ ਚਾਹੁੰਦੇ ਹੋ? ਕਿਰਪਾ ਕਰਕੇ ਸੇਵਾ, ਤਾਰੀਖ਼ ਅਤੇ ਸਮਾਂ ਦੁਬਾਰਾ ਦੱਸੋ।",
        'parse_error':    "ਤੁਹਾਡੀ ਸਾਰੀ ਜਾਣਕਾਰੀ ਮੇਰੇ ਕੋਲ ਹੈ। ਕੀ ਤੁਸੀਂ ਆਪਣਾ ਨਾਮ ਅਤੇ ਪਸੰਦੀਦਾ ਸਮਾਂ ਦੁਬਾਰਾ ਦੱਸ ਸਕਦੇ ਹੋ?",
        'anything_else':  "ਕੀ ਮੈਂ ਹੋਰ ਕੋਈ ਮਦਦ ਕਰ ਸਕਦਾ ਹਾਂ?",
    },
    'Hinglish': {
        'hello_multi':    "Hello! {city} mein {count} hospitals available hain: {names}। Number boliye — ek, do, ya teen.",
        'hello_single':   "Hello! Aaj main aapki kaise help kar sakta hoon?",
        'welcome':        "{hosp} mein aapka swagat hai! Aaj main aapki kaise help kar sakta hoon?",
        'not_found':      "Sorry, samajh nahi aaya. Number boliye: {names}।",
        'confirm_prompt': "Please apni booking confirm karein — Hospital: {hosp}, Patient: {name}, Service: {service}, Date: {date}, Time: {time}। Confirm karne ke liye haan bolein ya change ke liye nahi bolein.",
        'booking_edit':   "Koi baat nahi! Aap kya change karna chahte hain? Please service, date aur time dobara batayein.",
        'parse_error':    "Aapki saari details mere paas hain. Kya aap apna naam aur preferred time dobara bata sakte hain?",
        'anything_else':  "Kya main aur kuch help kar sakta hoon?",
    },
}

def _t(language: str, key: str, **kwargs) -> str:
    """Get a translated string, falling back to English."""
    lang_dict = TRANSLATIONS.get(language, TRANSLATIONS['English'])
    template = lang_dict.get(key, TRANSLATIONS['English'].get(key, key))
    return template.format(**kwargs) if kwargs else template


def _numbered_list(names: list) -> str:
    """Return '1. Name A, 2. Name B, 3. Name C'"""
    return ', '.join(f"{i+1}. {n}" for i, n in enumerate(names))


# ─────────────────────────────────────────────────────────────────────────────
# Conversation state per session
# ─────────────────────────────────────────────────────────────────────────────
class ConversationState:
    """Tracks the multi-step hospital booking conversation for one user session."""

    PHASE_SELECT_HOSPITAL  = 'select_hospital'   # asking user to pick a hospital
    PHASE_GREETED          = 'greeted'            # hospital chosen, greeted user
    PHASE_COLLECTING       = 'collecting'         # collecting booking details
    PHASE_CONFIRMING       = 'confirming'         # showing summary, awaiting yes/no
    PHASE_DONE             = 'done'               # booking complete

    def __init__(self, hospitals: list, city: str):
        self.city              = city
        self.hospitals         = hospitals          # list of hospital profile dicts
        self.selected_hospital = None              # chosen hospital profile dict
        self.booking_details   = {}                # name, service, time, doctor, date
        self.phase             = (
            self.PHASE_SELECT_HOSPITAL if len(hospitals) > 1
            else self.PHASE_GREETED    # single hospital → skip selection
        )
        # Auto-select if only one hospital
        if len(hospitals) == 1:
            self.selected_hospital = hospitals[0]

    @property
    def hospital_names(self):
        return [h.get('hospital_name', 'Unknown Hospital') for h in self.hospitals]

    def match_hospital(self, user_text: str):
        """
        Match user input to a hospital.
        Priority: number → name fuzzy match.
        Handles digits, English words, Hindi words, and common speech-recognition mishearings.
        """
        text = user_text.strip().lower()
        # Strip common filler phrases so "number one please" → "one"
        for filler in ['number', 'option', 'choice', 'select', 'choose',
                       'please', 'wala', 'waala', 'ka', 'ko', 'mujhe', 'chahiye']:
            text = text.replace(filler, ' ')
        text = ' '.join(text.split())  # collapse whitespace

        # ── Number map: every reasonable way to say 1-5 ───────────────────
        NUMBER_MAP = {
            # Digit
            '1': 0, '2': 1, '3': 2, '4': 3, '5': 4,
            # English
            'one': 0, 'two': 1, 'three': 2, 'four': 3, 'five': 4,
            'first': 0, 'second': 1, 'third': 2, 'fourth': 3, 'fifth': 4,
            # Common SR mishearings of "one"
            'won': 0, 'wan': 0, 'wun': 0, 'un': 0, 'on': 0,
            # Common SR mishearings of "two"
            'to': 1, 'too': 1, 'tu': 1,
            # Hindi
            'ek': 0, 'do': 1, 'teen': 2, 'chaar': 3, 'char': 3, 'paanch': 4, 'panch': 4,
            # Hindi positional
            'pehla': 0, 'pehle': 0, 'pahla': 0, 'pahle': 0,
            'doosra': 1, 'dusra': 1, 'duja': 1,
            'teesra': 2, 'tisra': 2,
            # Hindi SR mishearings
            'a': 0, 'aa': 0,   # "ek" sometimes heard as "a"
            'day': 1, 'doh': 1,  # "do" mishearings
            'tin': 2, 'tean': 2,  # "teen" mishearings
            # Marathi
            'eka': 0, 'don': 1, 'ti': 2, 'tin': 2,
            # Urdu/Hinglish variants
            'aik': 0, 'yak': 0,
        }

        # Check each token in the input
        for token in re.findall(r'\w+', text):
            idx = NUMBER_MAP.get(token)
            if idx is not None and idx < len(self.hospitals):
                return self.hospitals[idx]

        # Also check if the entire stripped text is just a number
        idx = NUMBER_MAP.get(text.strip())
        if idx is not None and idx < len(self.hospitals):
            return self.hospitals[idx]

        # ── Name fuzzy match ───────────────────────────────────────────────
        for h in self.hospitals:
            name = h.get('hospital_name', '')
            if name.lower() in text or text in name.lower():
                return h
            words = re.findall(r'\w+', name.lower())
            if any(w in text for w in words if len(w) > 3):
                return h
        return None


# ─────────────────────────────────────────────────────────────────────────────
# AgentService
# ─────────────────────────────────────────────────────────────────────────────
class AgentService:
<<<<<<< HEAD
    """Service for agent operations"""
=======
>>>>>>> ba90f48 (Hospital Bot 100% done)

    def __init__(self, storage_dir='./agents_data'):
        self.storage_dir = storage_dir
        os.makedirs(storage_dir, exist_ok=True)
<<<<<<< HEAD
        self.chat_sessions = {}

    # ------------------------------------------------------------------
    # CRUD helpers
    # ------------------------------------------------------------------

    def create_agent(self, agent_data):
        agent_id = agent_data['id']
        agent_data['createdAt'] = datetime.now().isoformat()
        agent_data['updatedAt'] = datetime.now().isoformat()
        with open(os.path.join(self.storage_dir, f'{agent_id}.json'), 'w') as f:
=======
        # keyed by session_id → {'gemini_chat': ..., 'state': ConversationState}
        self.sessions: dict = {}

    # ── CRUD ──────────────────────────────────────────────────────────────────

    def create_agent(self, agent_data):
        agent_data['createdAt'] = datetime.now().isoformat()
        agent_data['updatedAt'] = datetime.now().isoformat()
        with open(os.path.join(self.storage_dir, f"{agent_data['id']}.json"), 'w') as f:
>>>>>>> ba90f48 (Hospital Bot 100% done)
            json.dump(agent_data, f, indent=2)
        return agent_data

    def get_agent(self, agent_id):
<<<<<<< HEAD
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
=======
        if agent_id in ('test', 'healthcare'):
            return {'id': agent_id, 'name': 'Hospital Bot', 'personality': 'friendly', 'prompt': ''}
        path = os.path.join(self.storage_dir, f'{agent_id}.json')
        if not os.path.exists(path):
            return None
        with open(path) as f:
>>>>>>> ba90f48 (Hospital Bot 100% done)
            return json.load(f)

    def list_agents(self):
        agents = []
<<<<<<< HEAD
        for filename in os.listdir(self.storage_dir):
            if filename.endswith('.json'):
                agent = self.get_agent(filename[:-5])
                if agent:
                    agents.append(agent)
=======
        for fn in os.listdir(self.storage_dir):
            if fn.endswith('.json'):
                a = self.get_agent(fn[:-5])
                if a:
                    agents.append(a)
>>>>>>> ba90f48 (Hospital Bot 100% done)
        return agents

    def build_agent(self, agent_id):
        agent = self.get_agent(agent_id)
        if not agent:
            return None
<<<<<<< HEAD
        agent['status'] = 'ready'
        agent['updatedAt'] = datetime.now().isoformat()
        agent['builtAt'] = datetime.now().isoformat()
        if agent_id != 'test':
=======
        agent.update({'status': 'ready', 'updatedAt': datetime.now().isoformat(),
                      'builtAt': datetime.now().isoformat()})
        if agent_id not in ('test', 'healthcare'):
>>>>>>> ba90f48 (Hospital Bot 100% done)
            with open(os.path.join(self.storage_dir, f'{agent_id}.json'), 'w') as f:
                json.dump(agent, f, indent=2)
        return agent

    def get_agent_status(self, agent_id):
        agent = self.get_agent(agent_id)
        if not agent:
            return None
<<<<<<< HEAD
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
            'personal': (
                "You are a warm, efficient personal productivity voice assistant. You help with daily tasks, "
                "calendar planning, reminders, and general life organization. Confirm actions clearly when the user "
                "adds or changes plans. If they are vague about time or date, ask one short follow-up. "
                "Keep replies brief and natural for speech."
            ),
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
=======
        return {'agentId': agent_id, 'status': agent.get('status', 'pending'),
                'builtAt': agent.get('builtAt'), 'createdAt': agent.get('createdAt')}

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

    # ── Session helpers ────────────────────────────────────────────────────────

    def _get_or_create_session(self, session_id: str, city: str):
        """Return existing session or create a fresh one for this session_id."""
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

    def _build_system_prompt(self, state: ConversationState, personality: str, language: str = 'English') -> str:
        """Build the Gemini system prompt based on current conversation phase."""
        city_line = f"The user is in {state.city}." if state.city else ""
        lang_line = (
            f"IMPORTANT: You MUST respond ONLY in {language}. "
            f"All your replies, questions, and confirmations must be in {language}. "
            f"Do not switch languages under any circumstances."
        )

        if state.phase == ConversationState.PHASE_SELECT_HOSPITAL:
            names = ', '.join(state.hospital_names)
            numbered = _numbered_list(state.hospital_names)
            return (
                f"You are a helpful healthcare voice assistant. Personality: {personality}.\n"
                f"{city_line}\n{lang_line}\n"
                f"Multiple hospitals are available, numbered for easy selection:\n{numbered}\n\n"
                f"STRICT RULE: Present the numbered list and ask the user to say the number.\n"
                f"Say: 'Available hospitals: {numbered}. Please say the number — 1, 2, or 3.'\n"
                f"Accept: digits (1,2,3), English words (one,two,three), or Hindi words (ek,do,teen).\n"
                f"Do NOT proceed with any booking until the user selects a hospital.\n"
                f"Keep responses brief — they are spoken aloud."
            )

        hosp = state.selected_hospital or {}
        hosp_name = hosp.get('hospital_name', 'the hospital')
        hosp_status = get_hospital_status_for(hosp)

        base = (
            f"You are the voice assistant for {hosp_name}. Personality: {personality}.\n"
            f"{city_line}\n{lang_line}\n"
            f"Real-time hospital data:\n{hosp_status}\n\n"
            f"Keep answers conversational and brief — they are spoken aloud.\n"
        )

        if state.phase == ConversationState.PHASE_GREETED:
            return base + (
                f"You have just greeted the user. "
                f"Now help them with bed bookings, doctor checkups, or general queries.\n"
                f"Collect: patient name, service (bed type or doctor), preferred date and time.\n"
            )

        if state.phase == ConversationState.PHASE_COLLECTING:
            collected = json.dumps(state.booking_details)
            return base + (
                f"You are collecting booking details. Collected so far: {collected}.\n"
                f"Still need: patient name, service (bed type or doctor name), date, time.\n"
                f"Once ALL details are collected, output ONLY:\n"
                f"[CONFIRM_PROMPT] {{\"name\":\"...\",\"service\":\"...\",\"date\":\"...\",\"time\":\"...\",\"hospital\":\"{hosp_name}\"}}\n"
                f"Do NOT book yet. Do NOT mix text with the JSON tag.\n"
            )

        if state.phase == ConversationState.PHASE_CONFIRMING:
            d = state.booking_details
            return base + (
                f"You have collected all booking details:\n"
                f"  Hospital: {hosp_name}, Patient: {d.get('name','?')}, "
                f"Service: {d.get('service','?')}, Date: {d.get('date','?')}, Time: {d.get('time','?')}\n\n"
                f"Ask the user to confirm these details.\n"
                f"If user says YES → output ONLY: [BOOKING_CONFIRMED]\n"
                f"If user says NO  → output ONLY: [BOOKING_EDIT]\n"
                f"Do NOT mix text with these tags.\n"
            )

        return base

    def _start_gemini_chat(self, session: dict, system_prompt: str):
        """Create a fresh Gemini chat with the given system prompt."""
        model = genai.GenerativeModel('gemini-2.5-flash', system_instruction=system_prompt)
        session['gemini_chat'] = model.start_chat(history=[])

    # ── HEALTHCARE BOT — main entry point ─────────────────────────────────────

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

        # ── __START__ ──────────────────────────────────────────────────────
        if user_message == '__START__':
            prompt = self._build_system_prompt(state, personality, language)
            self._start_gemini_chat(session, prompt)
            if state.phase == ConversationState.PHASE_SELECT_HOSPITAL:
                numbered = _numbered_list(state.hospital_names)
                city_str = state.city or 'your city'
                return _t(language, 'hello_multi', city=city_str,
                          count=len(state.hospitals), names=numbered)
            else:
                return _t(language, 'hello_single')

        # ── SELECT HOSPITAL ────────────────────────────────────────────────
        if state.phase == ConversationState.PHASE_SELECT_HOSPITAL:
            matched = state.match_hospital(user_message)
            if matched:
                state.selected_hospital = matched
                state.phase = ConversationState.PHASE_GREETED
                hosp_name = matched.get('hospital_name', 'the hospital')
                prompt = self._build_system_prompt(state, personality, language)
                self._start_gemini_chat(session, prompt)
                return _t(language, 'welcome', hosp=hosp_name)
            else:
                names = _numbered_list(state.hospital_names)
                return _t(language, 'not_found', names=names)

        # ── Ensure Gemini chat exists ──────────────────────────────────────
        if session['gemini_chat'] is None:
            prompt = self._build_system_prompt(state, personality, language)
            self._start_gemini_chat(session, prompt)

        # ── First real message after hospital selected (GREETED → COLLECTING) ──
        # Do NOT prepend welcome again — it was already said at selection time.
        if state.phase == ConversationState.PHASE_GREETED:
            state.phase = ConversationState.PHASE_COLLECTING
            prompt = self._build_system_prompt(state, personality, language)
            self._start_gemini_chat(session, prompt)
            try:
                text = session['gemini_chat'].send_message(user_message).text.strip()
                return text   # just return Gemini's answer, no extra welcome
            except Exception as e:
                print(f"Gemini error: {e}")
                session['gemini_chat'] = None
                return _t(language, 'parse_error')

        # ── Call Gemini ────────────────────────────────────────────────────
        try:
            text = session['gemini_chat'].send_message(user_message).text.strip()
        except Exception as e:
            print(f"Gemini error [{type(e).__name__}]: {e}")
            session['gemini_chat'] = None
            return f"I encountered an error: {str(e)}"

        # ── [CONFIRM_PROMPT] ───────────────────────────────────────────────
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

        # ── Confirmation phase ─────────────────────────────────────────────
        if state.phase == ConversationState.PHASE_CONFIRMING:
            msg_lower = user_message.lower()
            yes_words = ['yes', 'yeah', 'yep', 'correct', 'confirm', 'ok', 'okay', 'sure',
                         'haan', 'ha', 'ho', 'theek', 'bilkul', 'aahe', 'ho ji',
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
            'banking':   "You are a professional banking assistant. Help with loans, accounts, EMI, and financial products.",
            'hotel':     "You are a friendly hotel concierge. Help with room reservations, check-in/out, and room service.",
            'retail':    "You are a helpful retail assistant. Help with orders, product info, availability, and complaints.",
            'education': "You are a knowledgeable education assistant. Help with enrollment, schedules, results, and fees.",
            'other':     "You are a helpful general AI assistant. Answer questions clearly across any topic.",
        }

        system_prompt = domain_prompts.get(domain, domain_prompts['other'])
        if city:
            system_prompt += f"\nThe user is in {city}. Tailor responses to {city}."
        system_prompt += (
            f"\nIMPORTANT: You MUST respond ONLY in {language}. "
            f"All replies must be in {language}. Do not switch languages."
            f"\nKeep answers conversational and brief — spoken aloud."
        )

        if agent_id and agent_id not in ('general', None):
            kdir = os.path.join('./knowledge_data', agent_id)
            if os.path.exists(kdir):
                ctx = ''
                for fn in os.listdir(kdir):
                    if fn.endswith('.txt'):
                        with open(os.path.join(kdir, fn), encoding='utf-8') as f:
                            ctx += f.read() + '\n'
                if ctx:
                    system_prompt += f"\n\nKnowledge:\n{ctx}"

        key = f"general_{domain}_{agent_id or 'default'}_{city or ''}_{language}"
        if key not in self.sessions:
            model = genai.GenerativeModel('gemini-2.5-flash', system_instruction=system_prompt)
            self.sessions[key] = {'gemini_chat': model.start_chat(history=[]), 'state': None}

        try:
            return self.sessions[key]['gemini_chat'].send_message(user_message).text
        except Exception as e:
            print(f"Gemini general error [{type(e).__name__}]: {e}")
            self.sessions.pop(key, None)
>>>>>>> ba90f48 (Hospital Bot 100% done)
            return f"I encountered an error: {str(e)}"
