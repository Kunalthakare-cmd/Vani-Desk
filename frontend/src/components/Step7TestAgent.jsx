import { useState, useEffect, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Phone, Mic, MicOff, Send } from 'lucide-react';
import { agentAPI } from '../api/client';

<<<<<<< HEAD
<<<<<<< HEAD
=======
const newSessionId = () => `sess_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

// ── Language map: keyword triggers → language config ─────────────────────────
const LANG_MAP = [
    { label: 'Hindi',     ttsLang: 'hi-IN', srLang: 'hi-IN',
      triggers: ['hindi', 'हिंदी', 'hindi mein', 'hindi me', 'speak hindi', 'in hindi'] },
    { label: 'Hinglish',  ttsLang: 'hi-IN', srLang: 'hi-IN',
      triggers: ['hinglish', 'hinglish mein', 'hinglish me'] },
    { label: 'Marathi',   ttsLang: 'mr-IN', srLang: 'mr-IN',
      triggers: ['marathi', 'मराठी', 'marathi madhe', 'in marathi'] },
    { label: 'Tamil',     ttsLang: 'ta-IN', srLang: 'ta-IN',
      triggers: ['tamil', 'தமிழ்', 'in tamil', 'tamil la'] },
    { label: 'Telugu',    ttsLang: 'te-IN', srLang: 'te-IN',
      triggers: ['telugu', 'తెలుగు', 'in telugu'] },
    { label: 'Bengali',   ttsLang: 'bn-IN', srLang: 'bn-IN',
      triggers: ['bengali', 'bangla', 'বাংলা', 'in bengali'] },
    { label: 'Gujarati',  ttsLang: 'gu-IN', srLang: 'gu-IN',
      triggers: ['gujarati', 'ગુજરાતી', 'in gujarati'] },
    { label: 'Kannada',   ttsLang: 'kn-IN', srLang: 'kn-IN',
      triggers: ['kannada', 'ಕನ್ನಡ', 'in kannada'] },
    { label: 'Malayalam', ttsLang: 'ml-IN', srLang: 'ml-IN',
      triggers: ['malayalam', 'മലയാളം', 'in malayalam'] },
    { label: 'Punjabi',   ttsLang: 'pa-IN', srLang: 'pa-IN',
      triggers: ['punjabi', 'ਪੰਜਾਬੀ', 'in punjabi'] },
    { label: 'English',   ttsLang: 'en-US', srLang: 'en-US',
      triggers: ['english', 'speak english', 'in english', 'english mein'] },
];

const DEFAULT_LANG = { label: 'English', ttsLang: 'en-US', srLang: 'en-US' };

/** Detect if the user is requesting a language switch. Returns lang config or null. */
function detectLangSwitch(text) {
    const lower = text.toLowerCase().trim();
    for (const lang of LANG_MAP) {
        if (lang.triggers.some(t => lower.includes(t))) return lang;
    }
    return null;
}

/**
 * Find the best installed TTS voice for a BCP-47 lang tag.
 * Tries: exact → prefix → any voice with same script family.
 */
function getBestVoice(ttsLang, voices) {
    if (!voices || !voices.length) return null;
    const lang  = ttsLang.toLowerCase();
    const prefix = lang.split('-')[0];

    // 1. Exact match  e.g. "hi-IN"
    let v = voices.find(v => v.lang.toLowerCase() === lang);
    if (v) return v;

    // 2. Same language, any region  e.g. "hi-IN" → "hi"
    v = voices.find(v => v.lang.toLowerCase().startsWith(prefix + '-'));
    if (v) return v;

    // 3. Bare prefix  e.g. "hi"
    v = voices.find(v => v.lang.toLowerCase() === prefix);
    if (v) return v;

    return null;
}

>>>>>>> ba90f48 (Hospital Bot 100% done)
export const Step7TestAgent = ({ agentId, domain }) => {
=======
/**
 * @param {object} props
 * @param {string} props.agentId
 * @param {string} props.domain
 * @param {boolean} [props.embedded] — tighter layout when nested in another page
 * @param {(text: string) => { skipRemote?: boolean, agentText?: string, prefix?: string } | void} [props.personalHandler] — personal productivity: clarify without API, or prefix confirmation before API reply
 * @param {(rawAgentText: string) => void} [props.onAssistantTranscript] — e.g. extract calendar/tasks from assistant reply without speaking
 */
export const Step7TestAgent = ({ agentId, domain, embedded, personalHandler, onAssistantTranscript }) => {
>>>>>>> 30a705b (Personalised Feature Done)
    const [isCallActive, setIsCallActive] = useState(false);
    const [isMicOn, setIsMicOn]           = useState(false);
    const [messages, setMessages]         = useState([]);
    const [inputMessage, setInputMessage] = useState('');
    const [isThinking, setIsThinking]     = useState(false);
    const [micError, setMicError]         = useState('');
    const [currentLang, setCurrentLang]   = useState(DEFAULT_LANG);
    // When true, mic uses continuous mode to catch short words like "1", "ek"
    const [selectingHospital, setSelectingHospital] = useState(false);

    const recRef              = useRef(null);
    const messagesEndRef      = useRef(null);
    const callActiveRef       = useRef(false);
    const sessionIdRef        = useRef(null);
    const isListeningRef      = useRef(false);
    const sendMsgRef          = useRef(null);
    const langRef             = useRef(DEFAULT_LANG);
    const voicesRef           = useRef([]);
    const selectingHospRef    = useRef(false);  // ref mirror for use inside callbacks
    const continuousTimerRef  = useRef(null);   // auto-stop timer for continuous mode

    useEffect(() => { callActiveRef.current = isCallActive; }, [isCallActive]);
    useEffect(() => { langRef.current = currentLang; }, [currentLang]);
    useEffect(() => { selectingHospRef.current = selectingHospital; }, [selectingHospital]);
    useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

    // ── Load TTS voices — Chrome loads them async ─────────────────────────────
    useEffect(() => {
<<<<<<< HEAD
        callActiveRef.current = isCallActive;
    }, [isCallActive]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const startListeningIfNeeded = () => {
        if (callActiveRef.current) {
            try {
                recognitionRef.current?.stop();
                setTimeout(() => {
                    if (callActiveRef.current) {
                        recognitionRef.current?.start();
                        setIsMicOn(true);
                    }
                }, 100);
            } catch (_) {}
        }
    };

    useEffect(() => {
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            const recognition = new SpeechRecognition();
            recognition.continuous = false;
            recognition.interimResults = false;
            recognition.lang = 'en-US';

            recognition.onresult = (event) => {
                const transcript = event.results[0][0].transcript;
                setInputMessage(transcript);
                sendMessage(transcript);
            };
            recognition.onend = () => setIsMicOn(false);
            recognition.onerror = (event) => {
                console.error('Speech recognition error:', event.error);
                setIsMicOn(false);
                if (event.error === 'no-speech' && callActiveRef.current) {
                    setTimeout(startListeningIfNeeded, 500);
                }
            };
            recognitionRef.current = recognition;
        }
        return () => {
            recognitionRef.current?.abort();
            window.speechSynthesis?.cancel();
=======
        const load = () => {
            const v = window.speechSynthesis.getVoices();
            if (v.length) voicesRef.current = v;
>>>>>>> ba90f48 (Hospital Bot 100% done)
        };
        load();
        window.speechSynthesis.onvoiceschanged = load;
        return () => { window.speechSynthesis.onvoiceschanged = null; };
    }, []);

<<<<<<< HEAD
    const speakText = (text) => {
        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.rate = 1.1;
            utterance.onend = () => setTimeout(startListeningIfNeeded, 500);
            window.speechSynthesis.speak(utterance);
        }
    };

    const handleCall = () => {
        setIsCallActive(true);
        const greeting = personalHandler
            ? "Hi! I'm your personal assistant. Tell me tasks, meetings, or reminders, or ask me anything."
            : 'Hello! How can I help you today?';
        setMessages([{ id: Date.now(), text: greeting, sender: 'agent', timestamp: new Date() }]);
        speakText(greeting);
    };

    const toggleMic = () => {
        if (isMicOn) {
            recognitionRef.current?.stop();
            setIsMicOn(false);
            window.speechSynthesis?.cancel();
        } else {
            setInputMessage('');
            startListeningIfNeeded();
=======
    const addMessage = useCallback((text, sender) => {
        setMessages(prev => [...prev, {
            id: Date.now() + Math.random(), text, sender, timestamp: new Date(),
        }]);
    }, []);

    // ── Mic helpers ───────────────────────────────────────────────────────────
    const startMic = useCallback(() => {
        if (!callActiveRef.current || isListeningRef.current || !recRef.current) return;
        try {
            recRef.current.lang = langRef.current.srLang;
            // Use continuous mode when selecting hospital — catches short words like "1", "ek"
            recRef.current.continuous     = selectingHospRef.current;
            recRef.current.interimResults = false;
            recRef.current.start();
            isListeningRef.current = true;
            setIsMicOn(true);
            setMicError('');

            // In continuous mode, auto-stop after 6s so it doesn't run forever
            if (selectingHospRef.current) {
                clearTimeout(continuousTimerRef.current);
                continuousTimerRef.current = setTimeout(() => {
                    if (isListeningRef.current) {
                        try { recRef.current?.stop(); } catch (_) {}
                    }
                }, 6000);
            }
        } catch (err) {
            if (err.name !== 'InvalidStateError') setMicError('Mic error: ' + err.message);
>>>>>>> ba90f48 (Hospital Bot 100% done)
        }
    }, []);

<<<<<<< HEAD
    const endCall = () => {
        setIsCallActive(false);
        recognitionRef.current?.abort();
        window.speechSynthesis?.cancel();
=======
    const stopMic = useCallback(() => {
        clearTimeout(continuousTimerRef.current);
        try { recRef.current?.stop(); } catch (_) {}
        isListeningRef.current = false;
>>>>>>> ba90f48 (Hospital Bot 100% done)
        setIsMicOn(false);
    }, []);

    // ── TTS — always uses the correct voice for current language ─────────────
    const speakText = useCallback((text) => {
        if (!('speechSynthesis' in window)) return;
        window.speechSynthesis.cancel();

<<<<<<< HEAD
        setMessages((prev) => [
            ...prev,
            { id: Date.now(), text: textToSend, sender: 'user', timestamp: new Date() },
        ]);
=======
        const utt  = new SpeechSynthesisUtterance(text);
        const lang = langRef.current;
        utt.lang   = lang.ttsLang;
        utt.rate   = 1.0;

        // Assign the best matching installed voice
        const voice = getBestVoice(lang.ttsLang, voicesRef.current);
        if (voice) {
            utt.voice = voice;
        } else if (voicesRef.current.length === 0) {
            // Voices not loaded yet — retry after a short delay
            setTimeout(() => {
                const v2 = getBestVoice(lang.ttsLang, window.speechSynthesis.getVoices());
                if (v2) utt.voice = v2;
                window.speechSynthesis.speak(utt);
            }, 300);
            return;
        }

        utt.onend = () => setTimeout(() => startMic(), 400);
        window.speechSynthesis.speak(utt);
    }, [startMic]);

    // ── sendMessage ───────────────────────────────────────────────────────────
    const sendMessage = useCallback(async (textToSend) => {
        const text = (textToSend || '').trim();
        if (!text) return;

        // Detect language switch request BEFORE sending to backend
        const switchTo = detectLangSwitch(text);
        if (switchTo) {
            setCurrentLang(switchTo);
            langRef.current = switchTo;
            // Acknowledge the switch in the new language
            const ack = {
                'Hindi':     'ठीक है! अब मैं हिंदी में बात करूँगा।',
                'Hinglish':  'Theek hai! Ab main Hinglish mein baat karunga.',
                'Marathi':   'ठीक आहे! आता मी मराठीत बोलेन.',
                'Tamil':     'சரி! இனி நான் தமிழில் பேசுவேன்.',
                'Telugu':    'సరే! ఇప్పుడు నేను తెలుగులో మాట్లాడతాను.',
                'Bengali':   'ঠিক আছে! এখন আমি বাংলায় কথা বলব।',
                'Gujarati':  'ઠીક છે! હવે હું ગુજરાતીમાં વાત કરીશ.',
                'Kannada':   'ಸರಿ! ಈಗ ನಾನು ಕನ್ನಡದಲ್ಲಿ ಮಾತನಾಡುತ್ತೇನೆ.',
                'Malayalam': 'ശരി! ഇനി ഞാൻ മലയാളത്തിൽ സംസാരിക്കും.',
                'Punjabi':   'ਠੀਕ ਹੈ! ਹੁਣ ਮੈਂ ਪੰਜਾਬੀ ਵਿੱਚ ਗੱਲ ਕਰਾਂਗਾ.',
                'English':   'Sure! I will speak in English now.',
            }[switchTo.label] || `Switching to ${switchTo.label}.`;

            addMessage(text, 'user');
            setInputMessage('');
            addMessage(ack, 'agent');
            speakText(ack);
            return;
        }

        stopMic();
        addMessage(text, 'user');
>>>>>>> ba90f48 (Hospital Bot 100% done)
        setInputMessage('');
        setIsThinking(true);

        const isHealthcare = domain === 'healthcare' || (!domain && agentId !== 'general');
        const lang = langRef.current;

        const personal = typeof personalHandler === 'function' ? personalHandler(textToSend) : null;

        if (personal?.skipRemote && personal.agentText) {
            setMessages((prev) => [
                ...prev,
                { id: Date.now() + 1, text: personal.agentText, sender: 'agent', timestamp: new Date() },
            ]);
            speakText(personal.agentText);
            return;
        }

        try {
            let response;
<<<<<<< HEAD
            // Route to correct bot based on domain
            const isHealthcare = domain === 'healthcare' || (!domain && agentId !== 'general');

            if (isHealthcare) {
                // Healthcare bot — uses real MongoDB hospital data via /api/agents/{id}/test
                response = await agentAPI.testAgent(agentId || 'test', textToSend);
            } else {
                // General bot — domain-aware, no hospital data
                response = await agentAPI.testGeneralAgent(textToSend, domain || 'other');
            }

            const rawAgentText = response.data.agentResponse || 'I am processing your request. Please hold on.';
            if (typeof onAssistantTranscript === 'function') {
                onAssistantTranscript(rawAgentText);
            }

            let agentResponseText = rawAgentText;
            if (personal?.prefix) {
                agentResponseText = `${personal.prefix} ${agentResponseText}`.trim();
            }

            setMessages((prev) => [
                ...prev,
                { id: Date.now() + 1, text: agentResponseText, sender: 'agent', timestamp: new Date() },
            ]);
            speakText(agentResponseText);
        } catch (error) {
            console.error('Error sending message:', error);
            let errorMsg = "Sorry, I couldn't reach the server. Please make sure the Flask backend is running.";
            if (error.response?.status === 404) errorMsg = 'Agent not found in the backend.';
            else if (error.response?.data?.error) errorMsg = `Server error: ${error.response.data.error}`;

            const combined = personal?.prefix ? `${personal.prefix} ${errorMsg}`.trim() : errorMsg;

            setMessages((prev) => [
                ...prev,
                { id: Date.now() + 1, text: combined, sender: 'agent', timestamp: new Date() },
            ]);
            speakText(combined);
        }
    };

    return (
        <div
            className={
                embedded
                    ? 'w-full'
                    : 'min-h-screen bg-gradient-to-br from-primary-50 to-white py-12 px-4 sm:px-6 lg:px-8'
            }
        >
            <div className={embedded ? 'w-full' : 'max-w-2xl mx-auto'}>
                {!embedded && (
                    <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
                        <h1 className="text-4xl lg:text-5xl font-bold text-secondary mb-4">Test Your Agent</h1>
                        <p className="text-xl text-gray-600 mb-12">Call your agent and test it with real voice interactions</p>
                    </motion.div>
                )}
                {embedded && (
                    <div className="mb-4">
                        <h2 className="text-xl font-bold text-gray-900">Voice assistant</h2>
                        <p className="text-sm text-gray-500">Speak or type — tasks and meetings sync to the panel</p>
                    </div>
                )}

=======
            if (isHealthcare) {
                response = await agentAPI.testAgent(agentId || 'test', text, sessionIdRef.current, lang.label);
            } else {
                response = await agentAPI.testGeneralAgent(text, domain || 'other', lang.label);
            }
            const reply = response.data.agentResponse || 'I am processing your request.';
            addMessage(reply, 'agent');

            // Detect if bot is asking user to pick a hospital by number
            // Keywords that appear in hello_multi across all languages
            const isHospitalSelection = [
                'number boliye', 'number bolen', 'say the number', 'please say the number',
                'ek, do', 'one, two', 'ek ya do', '1, 2', '1. ', '2. ',
                'नंबर बोलें', 'नंबर सांगा', 'number boliye',
            ].some(kw => reply.toLowerCase().includes(kw.toLowerCase()));

            if (isHospitalSelection) {
                setSelectingHospital(true);
                selectingHospRef.current = true;
            } else if (selectingHospRef.current) {
                // Bot responded with something else — hospital was selected, exit selection mode
                setSelectingHospital(false);
                selectingHospRef.current = false;
            }

            speakText(reply);
        } catch (err) {
            let msg = "Sorry, I couldn't reach the server.";
            if (err.response?.status === 404) msg = 'Agent not found.';
            else if (err.response?.data?.error) msg = 'Error: ' + err.response.data.error;
            addMessage(msg, 'agent');
            speakText(msg);
        } finally {
            setIsThinking(false);
        }
    }, [agentId, domain, addMessage, speakText, stopMic]);

    useEffect(() => { sendMsgRef.current = sendMessage; }, [sendMessage]);

    // ── Build SpeechRecognition once ──────────────────────────────────────────
    useEffect(() => {
        const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SR) { setMicError('Speech Recognition not supported. Use Chrome or Edge.'); return; }

        const rec = new SR();
        rec.continuous     = false;
        rec.interimResults = false;
        rec.lang           = DEFAULT_LANG.srLang;

        rec.onstart  = () => { isListeningRef.current = true; setIsMicOn(true); };
        rec.onend    = () => { isListeningRef.current = false; setIsMicOn(false); };
        rec.onresult = (e) => {
            const t = e.results[0][0].transcript.trim();
            if (t && sendMsgRef.current) sendMsgRef.current(t);
        };
        rec.onerror = (e) => {
            isListeningRef.current = false;
            setIsMicOn(false);
            if (e.error === 'not-allowed' || e.error === 'permission-denied') {
                setMicError('Microphone permission denied. Please allow mic access.');
            } else if (e.error === 'no-speech') {
                setTimeout(() => startMic(), 600);
            }
        };

        recRef.current = rec;
        return () => { try { rec.abort(); } catch (_) {} window.speechSynthesis?.cancel(); };
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    // ── Start call ────────────────────────────────────────────────────────────
    const handleCall = async () => {
        try {
            await navigator.mediaDevices.getUserMedia({ audio: true });
        } catch {
            setMicError('Microphone permission denied. Please allow mic access and try again.');
            return;
        }

        const sid = newSessionId();
        sessionIdRef.current = sid;
        setIsCallActive(true);
        callActiveRef.current = true;
        setMessages([]);
        setMicError('');
        setIsThinking(true);

        const isHealthcare = domain === 'healthcare' || (!domain && agentId !== 'general');

        try {
            let opening;
            if (isHealthcare) {
                const res = await agentAPI.testAgent(agentId || 'test', '__START__', sid, langRef.current.label);
                opening = res.data.agentResponse || 'Hello! How can I help you today?';
            } else {
                opening = 'Hello! How can I help you today?';
            }
            addMessage(opening, 'agent');
            speakText(opening);
        } catch (_) {
            const fallback = 'Hello! How can I help you today?';
            addMessage(fallback, 'agent');
            speakText(fallback);
        } finally {
            setIsThinking(false);
        }
    };

    // ── End call ──────────────────────────────────────────────────────────────
    const endCall = useCallback(() => {
        callActiveRef.current = false;
        setIsCallActive(false);
        stopMic();
        window.speechSynthesis?.cancel();
        setCurrentLang(DEFAULT_LANG);
        langRef.current = DEFAULT_LANG;
        setSelectingHospital(false);
        selectingHospRef.current = false;
        clearTimeout(continuousTimerRef.current);
        const isHealthcare = domain === 'healthcare' || (!domain && agentId !== 'general');
        if (isHealthcare && sessionIdRef.current) {
            agentAPI.resetSession(agentId || 'test', sessionIdRef.current).catch(() => {});
        }
        sessionIdRef.current = null;
    }, [agentId, domain, stopMic]);

    const toggleMic = () => {
        if (isMicOn) { stopMic(); window.speechSynthesis?.cancel(); }
        else startMic();
    };

    // ── Render ────────────────────────────────────────────────────────────────
    return (
        <div className="min-h-screen bg-gradient-to-br from-primary-50 to-white py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mx-auto">

                <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
                    <h1 className="text-4xl lg:text-5xl font-bold text-secondary mb-3">Voice Assistant</h1>
                    <p className="text-lg text-gray-500 mb-10">Talk to your AI assistant in real-time</p>
                </motion.div>

                {micError && (
                    <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700 flex items-start gap-2">
                        <span>⚠️</span><span>{micError}</span>
                    </div>
                )}

>>>>>>> ba90f48 (Hospital Bot 100% done)
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5 }}
                    className="bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-100"
                >
                    {!isCallActive ? (
                        /* ── Pre-call ── */
                        <div className="p-12 text-center">
                            <motion.div animate={{ scale: [1, 1.08, 1] }} transition={{ duration: 2.5, repeat: Infinity }} className="inline-block mb-6">
                                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-5xl shadow-xl border-4 border-white">
                                    🎤
                                </div>
                            </motion.div>
<<<<<<< HEAD
                            <h2 className="text-2xl font-bold text-secondary mb-2">Ready to Call?</h2>
                            <p className="text-gray-600 mb-8">Press the button below to start a voice call with your agent</p>
                            <button
                                onClick={handleCall}
                                className="btn-primary inline-flex items-center gap-2 text-lg px-8 py-4 rounded-full shadow-lg hover:shadow-xl transition-all hover:-translate-y-1"
                            >
                                <Phone size={24} /> Start Voice Call
                            </button>
                        </div>
                    ) : (
                        <div className="flex flex-col h-[500px]">
                            <div className="bg-gradient-to-r from-primary-500 to-primary-600 text-white p-4 text-center shadow-md z-10">
                                <motion.div animate={{ opacity: [0.5, 1] }} transition={{ duration: 1, repeat: Infinity }} className="inline-block">
                                    <div className="flex items-center justify-center gap-2">
                                        <div className="w-3 h-3 rounded-full bg-green-400 animate-pulse" />
                                        <span className="font-semibold tracking-wide">Call Active — Live Voice Response</span>
                                    </div>
                                </motion.div>
                            </div>

                            <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50/50">
                                {messages.map((message) => (
                                    <motion.div
                                        key={message.id}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                                    >
                                        <div className={`max-w-[75%] px-5 py-3 rounded-2xl shadow-sm ${
                                            message.sender === 'user'
                                                ? 'bg-primary-500 text-white rounded-br-none'
                                                : 'bg-white text-gray-800 border border-gray-100 rounded-bl-none'
                                        }`}>
                                            <p className="text-sm md:text-base">{message.text}</p>
                                            <p className={`text-[10px] mt-1.5 font-medium ${message.sender === 'user' ? 'text-primary-100' : 'text-gray-400'}`}>
                                                {message.timestamp.toLocaleTimeString()}
=======
                            <h2 className="text-2xl font-bold text-gray-800 mb-2">Ready to Connect?</h2>
                            <p className="text-gray-500 mb-2 text-sm">
                                {domain === 'healthcare'
                                    ? 'The bot will find hospitals in your city and guide you through booking.'
                                    : 'Start a voice conversation with your AI assistant.'}
                            </p>
                            <p className="text-xs text-gray-400 mb-8">
                                Starts in English · Say "speak in Hindi" anytime to switch language
                            </p>
                            <button onClick={handleCall}
                                className="inline-flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white font-bold text-lg px-10 py-4 rounded-full shadow-lg hover:shadow-xl transition-all hover:-translate-y-1">
                                <Phone size={22} /> Start Voice Call
                            </button>
                        </div>
                    ) : (
                        /* ── Active call ── */
                        <div className="flex flex-col h-[560px]">
                            {/* Header */}
                            <div className="bg-gradient-to-r from-primary-600 to-primary-700 text-white px-5 py-3 flex items-center justify-between">
                                <div className="flex items-center gap-2 flex-wrap">
                                    <span className="w-2.5 h-2.5 rounded-full bg-green-400 animate-pulse flex-shrink-0" />
                                    <span className="font-semibold text-sm">Call Active</span>
                                    {/* Show current language only if not English */}
                                    {currentLang.label !== 'English' && (
                                        <span className="text-xs bg-white/20 px-2 py-0.5 rounded-full">
                                            🌐 {currentLang.label}
                                        </span>
                                    )}
                                    {isThinking && <span className="text-xs text-primary-200 animate-pulse">thinking…</span>}
                                    {isMicOn && !selectingHospital && <span className="text-xs text-yellow-300 animate-pulse">🎤 listening…</span>}
                                    {isMicOn && selectingHospital && <span className="text-xs text-yellow-200 animate-pulse">🎤 say a number…</span>}
                                </div>
                                <button onClick={endCall}
                                    className="flex items-center gap-1.5 bg-red-500 hover:bg-red-600 text-white text-xs font-bold px-3 py-1.5 rounded-full transition flex-shrink-0">
                                    <Phone size={13} className="rotate-135" /> End Call
                                </button>
                            </div>

                            {/* Messages */}
                            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3 bg-gray-50/60">
                                {messages.map((m) => (
                                    <motion.div key={m.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                                        className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                                        <div className={`max-w-[78%] px-4 py-3 rounded-2xl text-sm shadow-sm ${
                                            m.sender === 'user'
                                                ? 'bg-primary-600 text-white rounded-br-none'
                                                : 'bg-white text-gray-800 border border-gray-100 rounded-bl-none'
                                        }`}>
                                            <p className="leading-relaxed">{m.text}</p>
                                            <p className={`text-[10px] mt-1 ${m.sender === 'user' ? 'text-primary-200' : 'text-gray-400'}`}>
                                                {m.timestamp.toLocaleTimeString()}
>>>>>>> ba90f48 (Hospital Bot 100% done)
                                            </p>
                                        </div>
                                    </motion.div>
                                ))}
                                {isThinking && (
                                    <div className="flex justify-start">
                                        <div className="bg-white border border-gray-100 rounded-2xl rounded-bl-none px-4 py-3 shadow-sm">
                                            <div className="flex gap-1 items-center">
                                                <span className="w-2 h-2 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                                                <span className="w-2 h-2 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                                                <span className="w-2 h-2 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                                            </div>
                                        </div>
                                    </div>
                                )}
                                <div ref={messagesEndRef} />
                            </div>

<<<<<<< HEAD
                            <div className="border-t border-gray-100 bg-white p-4 md:p-6 space-y-4 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] z-10">
                                <div className="flex gap-4 justify-center mb-4">
                                    <button
                                        onClick={toggleMic}
                                        className={`w-14 h-14 rounded-full flex items-center justify-center transition-all shadow-md ${
                                            isMicOn
                                                ? 'bg-red-500 text-white animate-pulse'
                                                : 'bg-primary-500 text-white hover:bg-primary-600 hover:-translate-y-1'
                                        }`}
                                        title={isMicOn ? 'Stop Listening' : 'Start Listening'}
                                    >
                                        {isMicOn ? <MicOff size={24} /> : <Mic size={24} />}
                                    </button>
                                    <button
                                        onClick={endCall}
                                        className="px-8 py-3 bg-red-50 text-red-600 rounded-full font-semibold hover:bg-red-500 hover:text-white transition-all flex items-center gap-2 shadow-sm border border-red-100"
                                    >
                                        <Phone size={20} className="rotate-135" /> End Call
                                    </button>
                                </div>
                                <div className="flex gap-3">
                                    <input
                                        type="text"
                                        value={inputMessage}
                                        onChange={(e) => setInputMessage(e.target.value)}
                                        onKeyPress={(e) => e.key === 'Enter' && sendMessage(inputMessage)}
                                        placeholder={isMicOn ? 'Listening...' : 'Type a message...'}
                                        className="flex-1 px-5 py-3 rounded-full border-2 border-gray-100 focus:border-primary-500 focus:ring-4 focus:ring-primary-50 focus:outline-none transition-all"
                                        disabled={isMicOn}
                                    />
                                    <button
                                        onClick={() => sendMessage(inputMessage)}
                                        className={`w-12 h-12 rounded-full text-white transition-all flex items-center justify-center shadow-md ${
                                            !inputMessage.trim() ? 'bg-gray-300 cursor-not-allowed' : 'bg-primary-500 hover:bg-primary-600 hover:-translate-y-1'
                                        }`}
                                        disabled={!inputMessage.trim()}
                                    >
                                        <Send size={20} />
                                    </button>
                                </div>
=======
                            {/* Input bar */}
                            <div className="bg-white border-t border-gray-100 px-4 py-3 flex items-center gap-3">
                                <button onClick={toggleMic} disabled={isThinking}
                                    className={`w-11 h-11 rounded-full flex items-center justify-center flex-shrink-0 transition-all shadow ${
                                        isMicOn ? 'bg-red-500 text-white animate-pulse'
                                        : isThinking ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                                        : 'bg-primary-100 text-primary-600 hover:bg-primary-200'
                                    }`}
                                    title={isMicOn ? 'Stop listening' : 'Tap to speak'}>
                                    {isMicOn ? <MicOff size={20} /> : <Mic size={20} />}
                                </button>
                                <input
                                    type="text" value={inputMessage}
                                    onChange={(e) => setInputMessage(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter' && !isThinking && inputMessage.trim())
                                            sendMessage(inputMessage);
                                    }}
                                    placeholder={isMicOn ? (selectingHospital ? 'Say a number: 1, 2, 3…' : '🎤 Listening…') : 'Type or say "speak in Hindi"…'}
                                    disabled={isMicOn || isThinking}
                                    className="flex-1 bg-gray-50 border border-gray-200 rounded-full px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400 transition"
                                />
                                <button onClick={() => sendMessage(inputMessage)}
                                    disabled={!inputMessage.trim() || isThinking}
                                    className={`w-11 h-11 rounded-full flex items-center justify-center flex-shrink-0 transition-all shadow ${
                                        !inputMessage.trim() || isThinking
                                            ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                                            : 'bg-primary-600 text-white hover:bg-primary-700'
                                    }`}>
                                    <Send size={18} />
                                </button>
>>>>>>> ba90f48 (Hospital Bot 100% done)
                            </div>
                        </div>
                    )}
                </motion.div>

<<<<<<< HEAD
<<<<<<< HEAD
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.2 }}
                    className="mt-8 p-6 bg-blue-50/50 border border-blue-100 rounded-2xl"
                >
                    <h3 className="font-bold text-blue-900 mb-2 flex items-center gap-2">
                        <span className="text-xl">⚡</span> Fast Voice Experience Engine
                    </h3>
                    <ul className="text-blue-800 space-y-2 text-sm leading-relaxed">
                        <li className="flex items-start gap-2">
                            <span className="mt-1 w-1.5 h-1.5 rounded-full bg-blue-400 flex-shrink-0" />
                            Speech renders instantly via browser APIs — no remote TTS latency.
                        </li>
                        <li className="flex items-start gap-2">
                            <span className="mt-1 w-1.5 h-1.5 rounded-full bg-blue-400 flex-shrink-0" />
                            Click the microphone to talk to your agent hands-free.
                        </li>
=======
                {/* Info */}
                <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
                    className="mt-6 p-5 bg-blue-50 border border-blue-100 rounded-2xl text-sm">
                    <p className="font-semibold text-blue-900 mb-2">⚡ How to use</p>
                    <ul className="text-blue-700 text-xs space-y-1 leading-relaxed">
                        <li>1. Click <strong>Start Voice Call</strong> and allow microphone</li>
                        <li>2. Bot starts in English — say <strong>"speak in Hindi"</strong> to switch</li>
                        <li>3. Supports: Hindi, Hinglish, Marathi, Tamil, Telugu, Bengali, Gujarati, Kannada, Malayalam, Punjabi</li>
                        <li>4. Tap 🎤 to speak or type in the text box</li>
>>>>>>> ba90f48 (Hospital Bot 100% done)
                    </ul>
                </motion.div>
=======
                {!embedded && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.2 }}
                        className="mt-8 p-6 bg-blue-50/50 border border-blue-100 rounded-2xl"
                    >
                        <h3 className="font-bold text-blue-900 mb-2 flex items-center gap-2">
                            <span className="text-xl">⚡</span> Fast Voice Experience Engine
                        </h3>
                        <ul className="text-blue-800 space-y-2 text-sm leading-relaxed">
                            <li className="flex items-start gap-2">
                                <span className="mt-1 w-1.5 h-1.5 rounded-full bg-blue-400 flex-shrink-0" />
                                Speech renders instantly via browser APIs — no remote TTS latency.
                            </li>
                            <li className="flex items-start gap-2">
                                <span className="mt-1 w-1.5 h-1.5 rounded-full bg-blue-400 flex-shrink-0" />
                                Click the microphone to talk to your agent hands-free.
                            </li>
                        </ul>
                    </motion.div>
                )}
>>>>>>> 30a705b (Personalised Feature Done)
            </div>
        </div>
    );
};
