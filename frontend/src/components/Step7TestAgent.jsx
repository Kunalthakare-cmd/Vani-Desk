import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Phone, Mic, MicOff, Send } from 'lucide-react';
import { agentAPI } from '../api/client';

export const Step7TestAgent = ({ agentId }) => {
    const [isCallActive, setIsCallActive] = useState(false);
    const [isMicOn, setIsMicOn] = useState(false);
    const [messages, setMessages] = useState([]);
    const [inputMessage, setInputMessage] = useState('');
    const recognitionRef = useRef(null);
    const messagesEndRef = useRef(null);
    const callActiveRef = useRef(isCallActive);

    useEffect(() => {
        callActiveRef.current = isCallActive;
    }, [isCallActive]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const startListeningIfNeeded = () => {
        if (callActiveRef.current) {
            try {
                recognitionRef.current?.stop(); // Stop any pending states
                setTimeout(() => {
                    if (callActiveRef.current) {
                        recognitionRef.current?.start();
                        setIsMicOn(true);
                    }
                }, 100);
            } catch (error) {
                // Ignore overlaps
            }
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

            recognition.onend = () => {
                setIsMicOn(false);
            };
            
            recognition.onerror = (event) => {
                console.error("Speech recognition error:", event.error);
                setIsMicOn(false);
                if (event.error === 'no-speech' && callActiveRef.current) {
                    setTimeout(startListeningIfNeeded, 500);
                }
            };

            recognitionRef.current = recognition;
        }

        return () => {
            if (recognitionRef.current) {
                recognitionRef.current.abort();
            }
            if ('speechSynthesis' in window) {
                window.speechSynthesis.cancel();
            }
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [agentId]);

    const speakText = (text) => {
        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.rate = 1.1; // Slightly faster for lower perceived latency
            
            utterance.onend = () => {
                // Auto-listen after the bot finishes speaking to make it a continuous hands-free bot
                setTimeout(() => {
                    startListeningIfNeeded();
                }, 500);
            };

            window.speechSynthesis.speak(utterance);
        }
    };

    const handleCall = () => {
        setIsCallActive(true);
        setMessages([
            {
                id: Date.now(),
                text: 'Hello! How can I help you today?',
                sender: 'agent',
                timestamp: new Date(),
            },
        ]);
        speakText('Hello! How can I help you today?');
    };

    const toggleMic = () => {
        if (isMicOn) {
            recognitionRef.current?.stop();
            setIsMicOn(false);
            if ('speechSynthesis' in window) {
                window.speechSynthesis.cancel(); // Muting mic also interrupts bot speech
            }
        } else {
            setInputMessage('');
            startListeningIfNeeded();
        }
    };

    const endCall = () => {
        setIsCallActive(false);
        if (recognitionRef.current) recognitionRef.current.abort();
        if ('speechSynthesis' in window) window.speechSynthesis.cancel();
        setIsMicOn(false);
    };

    const sendMessage = async (textToSend) => {
        if (!textToSend.trim()) return;

        setMessages((prev) => [
            ...prev,
            {
                id: Date.now(),
                text: textToSend,
                sender: 'user',
                timestamp: new Date(),
            },
        ]);
        setInputMessage('');

        try {
            const response = await agentAPI.testAgent(agentId || 'test', textToSend);
            const agentResponseText = response.data.agentResponse || "I am processing your request. Please hold on.";
            
            setMessages((prev) => [
                ...prev,
                {
                    id: Date.now() + 1,
                    text: agentResponseText,
                    sender: 'agent',
                    timestamp: new Date(),
                },
            ]);
            speakText(agentResponseText);

        } catch (error) {
            console.error('Error testing agent:', error);
            
            let errorMsg = "Sorry, I couldn't reach my server. Please make sure the Flask backend is running.";
            if (error.response && error.response.status === 404) {
                errorMsg = "Agent profile not found in the backend.";
            } else if (error.response && error.response.data && error.response.data.error) {
                errorMsg = `Server error: ${error.response.data.error}`;
            }

            setMessages((prev) => [
                ...prev,
                {
                    id: Date.now() + 1,
                    text: errorMsg,
                    sender: 'agent',
                    timestamp: new Date(),
                },
            ]);
            speakText(errorMsg);
        }
    };

    const handleSendMessageClick = () => {
        sendMessage(inputMessage);
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-primary-50 to-white py-12 px-4 sm:px-6 lg:px-8">

            <div className="max-w-2xl mx-auto">
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                >
                    <h1 className="text-4xl lg:text-5xl font-bold text-secondary mb-4">
                        Test Your Agent
                    </h1>
                    <p className="text-xl text-gray-600 mb-12">
                        Call your agent and test it with real voice interactions
                    </p>
                </motion.div>

                {/* Call Interface */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.6 }}
                    className="card bg-gradient-to-b from-white to-gray-50 p-0 overflow-hidden shadow-xl"
                >
                    {!isCallActive ? (
                        <div className="p-12 text-center">
                            <motion.div
                                animate={{ scale: [1, 1.1, 1] }}
                                transition={{ duration: 2, repeat: Infinity }}
                                className="inline-block mb-6"
                            >
                                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center text-white text-4xl shadow-lg border-4 border-white">
                                    🎤
                                </div>
                            </motion.div>

                            <h2 className="text-2xl font-bold text-secondary mb-2">Ready to Call?</h2>
                            <p className="text-gray-600 mb-8">
                                Press the button below to start a quick voice call with your agent
                            </p>

                            <button
                                onClick={handleCall}
                                className="btn-primary inline-flex items-center gap-2 text-lg px-8 py-4 rounded-full shadow-lg hover:shadow-xl transition-all hover:-translate-y-1"
                            >
                                <Phone size={24} />
                                Start Voice Call
                            </button>
                        </div>
                    ) : (
                        <div className="flex flex-col h-[500px]">
                            {/* Call Header */}
                            <div className="bg-gradient-to-r from-primary-500 to-primary-600 text-white p-4 text-center shadow-md z-10">
                                <motion.div
                                    animate={{ opacity: [0.5, 1] }}
                                    transition={{ duration: 1, repeat: Infinity }}
                                    className="inline-block"
                                >
                                    <div className="flex items-center justify-center gap-2">
                                        <div className="w-3 h-3 rounded-full bg-green-400 animate-pulse" />
                                        <span className="font-semibold tracking-wide">Call Active - Low Latency Voice Response Enabled</span>
                                    </div>
                                </motion.div>
                            </div>

                            {/* Messages */}
                            <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50/50">
                                {messages.map((message) => (
                                    <motion.div
                                        key={message.id}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                                    >
                                        <div
                                            className={`max-w-[75%] px-5 py-3 rounded-2xl shadow-sm ${message.sender === 'user'
                                                    ? 'bg-primary-500 text-white rounded-br-none'
                                                    : 'bg-white text-gray-800 border border-gray-100 rounded-bl-none'
                                                }`}
                                        >
                                            <p className="text-sm md:text-base">{message.text}</p>
                                            <p
                                                className={`text-[10px] mt-1.5 font-medium ${message.sender === 'user'
                                                        ? 'text-primary-100'
                                                        : 'text-gray-400'
                                                    }`}
                                            >
                                                {message.timestamp.toLocaleTimeString()}
                                            </p>
                                        </div>
                                    </motion.div>
                                ))}
                                <div ref={messagesEndRef} />
                            </div>

                            {/* Input & Controls */}
                            <div className="border-t border-gray-100 bg-white p-4 md:p-6 space-y-4 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] z-10">
                                {/* Controls */}
                                <div className="flex gap-4 justify-center mb-4">
                                    <button
                                        onClick={toggleMic}
                                        className={`w-14 h-14 rounded-full flex items-center justify-center transition-all shadow-md ${isMicOn
                                                ? 'bg-red-500 text-white animate-pulse'
                                                : 'bg-primary-500 text-white hover:bg-primary-600 hover:-translate-y-1'
                                            }`}
                                        title={isMicOn ? "Stop Listening" : "Start Listening"}
                                    >
                                        {isMicOn ? <MicOff size={24} /> : <Mic size={24} />}
                                    </button>
                                    <button
                                        onClick={endCall}
                                        className="px-8 py-3 bg-red-50 text-red-600 rounded-full font-semibold hover:bg-red-500 hover:text-white transition-all flex items-center gap-2 shadow-sm border border-red-100"
                                    >
                                        <Phone size={20} className="rotate-135" />
                                        End Call
                                    </button>
                                </div>

                                {/* Message Input */}
                                <div className="flex gap-3">
                                    <input
                                        type="text"
                                        value={inputMessage}
                                        onChange={(e) => setInputMessage(e.target.value)}
                                        onKeyPress={(e) => e.key === 'Enter' && handleSendMessageClick()}
                                        placeholder={isMicOn ? "Listening..." : "Type a message..."}
                                        className="flex-1 px-5 py-3 rounded-full border-2 border-gray-100 focus:border-primary-500 focus:ring-4 focus:ring-primary-50 focus:outline-none transition-all"
                                        disabled={isMicOn}
                                    />
                                    <button
                                        onClick={handleSendMessageClick}
                                        className={`w-12 h-12 rounded-full text-white transition-all flex items-center justify-center shadow-md ${!inputMessage.trim() ? 'bg-gray-300 cursor-not-allowed' : 'bg-primary-500 hover:bg-primary-600 hover:-translate-y-1'}`}
                                        disabled={!inputMessage.trim()}
                                    >
                                        <Send size={20} className={!inputMessage.trim() ? '' : 'translate-x-[2px]'} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </motion.div>

                {/* Info Box */}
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
                            <span className="mt-1 w-1.5 h-1.5 rounded-full bg-blue-400 flex-shrink-0"></span>
                            Instead of relying on remote Text-to-Speech logic, this component renders speech almost instantly via browser APIs.
                        </li>
                        <li className="flex items-start gap-2">
                            <span className="mt-1 w-1.5 h-1.5 rounded-full bg-blue-400 flex-shrink-0"></span>
                            Click the Microphone button to start Speech Recognition to truly "talk" to your agent.
                        </li>
                    </ul>
                </motion.div>
            </div>
        </div>
    );
};
