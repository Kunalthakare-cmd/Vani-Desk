import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Phone, Mic, MicOff, Volume2, Send } from 'lucide-react';

export const Step7TestAgent = ({ agentId }) => {
    const [isCallActive, setIsCallActive] = useState(false);
    const [isMicOn, setIsMicOn] = useState(false);
    const [messages, setMessages] = useState([
        {
            id: 1,
            text: 'Hello! How can I help you today?',
            sender: 'agent',
            timestamp: new Date(),
        },
    ]);
    const [inputMessage, setInputMessage] = useState('');

    const handleCall = () => {
        setIsCallActive(true);
        setMessages([
            {
                id: 1,
                text: 'Hello! How can I help you today?',
                sender: 'agent',
                timestamp: new Date(),
            },
        ]);
    };

    const handleSendMessage = () => {
        if (inputMessage.trim()) {
            // Add user message
            setMessages((prev) => [
                ...prev,
                {
                    id: prev.length + 1,
                    text: inputMessage,
                    sender: 'user',
                    timestamp: new Date(),
                },
            ]);

            // Simulate agent response
            setTimeout(() => {
                setMessages((prev) => [
                    ...prev,
                    {
                        id: prev.length + 1,
                        text: "That's a great question! Let me help you with that...",
                        sender: 'agent',
                        timestamp: new Date(),
                    },
                ]);
            }, 1000);

            setInputMessage('');
        }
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
                    className="card bg-gradient-to-b from-white to-gray-50 p-0 overflow-hidden"
                >
                    {!isCallActive ? (
                        <div className="p-12 text-center">
                            <motion.div
                                animate={{ scale: [1, 1.1, 1] }}
                                transition={{ duration: 2, repeat: Infinity }}
                                className="inline-block mb-6"
                            >
                                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center text-white text-4xl">
                                    🎤
                                </div>
                            </motion.div>

                            <h2 className="text-2xl font-bold text-secondary mb-2">Ready to Call?</h2>
                            <p className="text-gray-600 mb-8">
                                Press the button below to start a voice call with your agent
                            </p>

                            <button
                                onClick={handleCall}
                                className="btn-primary inline-flex items-center gap-2 text-lg"
                            >
                                <Phone size={24} />
                                Start Voice Call
                            </button>
                        </div>
                    ) : (
                        <div className="flex flex-col h-screen max-h-96 md:max-h-full">
                            {/* Call Header */}
                            <div className="bg-gradient-to-r from-primary-500 to-primary-600 text-white p-6 text-center">
                                <motion.div
                                    animate={{ opacity: [0.5, 1] }}
                                    transition={{ duration: 1, repeat: Infinity }}
                                    className="inline-block"
                                >
                                    <div className="flex items-center justify-center gap-2">
                                        <div className="w-4 h-4 rounded-full bg-green-400 animate-pulse" />
                                        <span className="font-semibold">Call Active</span>
                                    </div>
                                </motion.div>
                            </div>

                            {/* Messages */}
                            <div className="flex-1 overflow-y-auto p-6 space-y-4">
                                {messages.map((message) => (
                                    <motion.div
                                        key={message.id}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'
                                            }`}
                                    >
                                        <div
                                            className={`max-w-xs lg:max-w-md px-4 py-3 rounded-2xl ${message.sender === 'user'
                                                    ? 'bg-primary-500 text-white rounded-br-none'
                                                    : 'bg-gray-200 text-gray-800 rounded-bl-none'
                                                }`}
                                        >
                                            <p className="text-sm">{message.text}</p>
                                            <p
                                                className={`text-xs mt-1 ${message.sender === 'user'
                                                        ? 'text-primary-100'
                                                        : 'text-gray-500'
                                                    }`}
                                            >
                                                {message.timestamp.toLocaleTimeString()}
                                            </p>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>

                            {/* Input & Controls */}
                            <div className="border-t border-gray-200 p-6 space-y-4">
                                {/* Controls */}
                                <div className="flex gap-4 justify-center">
                                    <button
                                        onClick={() => setIsMicOn(!isMicOn)}
                                        className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${isMicOn
                                                ? 'bg-red-500 text-white'
                                                : 'bg-primary-500 text-white hover:bg-primary-600'
                                            }`}
                                    >
                                        {isMicOn ? (
                                            <MicOff size={20} />
                                        ) : (
                                            <Mic size={20} />
                                        )}
                                    </button>
                                    <button
                                        onClick={() => setIsCallActive(false)}
                                        className="px-8 py-3 bg-red-500 text-white rounded-full font-semibold hover:bg-red-600 transition-all flex items-center gap-2"
                                    >
                                        <Phone size={20} />
                                        End Call
                                    </button>
                                    <button className="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center hover:bg-gray-300 transition-all">
                                        <Volume2 size={20} className="text-gray-600" />
                                    </button>
                                </div>

                                {/* Message Input */}
                                <div className="flex gap-3">
                                    <input
                                        type="text"
                                        value={inputMessage}
                                        onChange={(e) => setInputMessage(e.target.value)}
                                        onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                                        placeholder="Type a message..."
                                        className="flex-1 px-4 py-3 rounded-full border-2 border-gray-200 focus:border-primary-500 focus:outline-none"
                                    />
                                    <button
                                        onClick={handleSendMessage}
                                        className="w-12 h-12 rounded-full bg-primary-500 text-white hover:bg-primary-600 transition-all flex items-center justify-center"
                                    >
                                        <Send size={20} />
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
                    className="mt-8 p-6 bg-blue-50 border-2 border-blue-200 rounded-xl"
                >
                    <h3 className="font-bold text-blue-900 mb-2">💡 Testing Tips</h3>
                    <ul className="text-blue-800 space-y-1 text-sm">
                        <li>• Ask questions your agent has been trained to handle</li>
                        <li>• Test different conversation flows</li>
                        <li>• Verify voice quality and response accuracy</li>
                        <li>• Make adjustments as needed</li>
                    </ul>
                </motion.div>
            </div>
        </div>
    );
};
