import React from 'react';
import { motion } from 'framer-motion';
import { VOICES, PERSONALITIES, LANGUAGES, PROMPT_TEMPLATES } from '../constants/data';
import { Volume2 } from 'lucide-react';

export const Step4AgentConfiguration = ({ data, onChange }) => {
    return (
        <div className="min-h-screen bg-gradient-to-br from-primary-50 to-white py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mx-auto">
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                >
                    <h1 className="text-4xl lg:text-5xl font-bold text-secondary mb-4">
                        Configure Your Agent
                    </h1>
                    <p className="text-xl text-gray-600 mb-12">
                        Customize your agent's name, voice, and personality
                    </p>
                </motion.div>

                <motion.form
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.6, staggerChildren: 0.1 }}
                    className="space-y-8"
                >
                    {/* Agent Name */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                    >
                        <label className="block text-lg font-semibold text-secondary mb-3">
                            Agent Name
                        </label>
                        <input
                            type="text"
                            value={data.agentName}
                            onChange={(e) => onChange('agentName', e.target.value)}
                            placeholder="e.g., Sarah Healthcare Bot"
                            className="w-full px-4 py-3 rounded-lg border-2 border-gray-200 focus:border-primary-500 focus:outline-none transition-all"
                        />
                    </motion.div>

                    {/* Personality */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.1 }}
                    >
                        <label className="block text-lg font-semibold text-secondary mb-4">
                            Agent Personality
                        </label>
                        <div className="grid grid-cols-2 gap-4">
                            {PERSONALITIES.map((personality) => (
                                <button
                                    key={personality.id}
                                    type="button"
                                    onClick={() => onChange('personality', personality.id)}
                                    className={`p-4 rounded-lg border-2 transition-all text-left ${data.personality === personality.id
                                            ? 'border-primary-500 bg-primary-50'
                                            : 'border-gray-200 hover:border-primary-300'
                                        }`}
                                >
                                    <h4 className="font-semibold text-secondary">{personality.label}</h4>
                                    <p className="text-sm text-gray-600">{personality.description}</p>
                                </button>
                            ))}
                        </div>
                    </motion.div>

                    {/* Voice Selection */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.2 }}
                    >
                        <label className="block text-lg font-semibold text-secondary mb-4">
                            Select Voice
                        </label>
                        <div className="grid md:grid-cols-2 gap-4">
                            {VOICES.map((voice) => (
                                <button
                                    key={voice.id}
                                    type="button"
                                    onClick={() => onChange('voice', voice.id)}
                                    className={`p-4 rounded-lg border-2 transition-all text-left ${data.voice === voice.id
                                            ? 'border-primary-500 bg-primary-50'
                                            : 'border-gray-200 hover:border-primary-300'
                                        }`}
                                >
                                    <div className="flex items-center justify-between mb-2">
                                        <h4 className="font-semibold text-secondary">{voice.name}</h4>
                                        <Volume2 size={18} className="text-primary-500" />
                                    </div>
                                    <p className="text-sm text-gray-600">
                                        {voice.gender} • {voice.language} ({voice.accent})
                                    </p>
                                </button>
                            ))}
                        </div>
                    </motion.div>

                    {/* Language Selection */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.3 }}
                    >
                        <label className="block text-lg font-semibold text-secondary mb-4">
                            Language
                        </label>
                        <div className="grid grid-cols-2 gap-4">
                            {LANGUAGES.map((lang) => (
                                <button
                                    key={lang.id}
                                    type="button"
                                    onClick={() => onChange('language', lang.id)}
                                    className={`p-4 rounded-lg border-2 transition-all text-center font-semibold ${data.language === lang.id
                                            ? 'border-primary-500 bg-primary-50 text-primary-600'
                                            : 'border-gray-200 text-gray-700 hover:border-primary-300'
                                        }`}
                                >
                                    <span className="text-2xl block mb-2">{lang.icon}</span>
                                    {lang.label}
                                </button>
                            ))}
                        </div>
                    </motion.div>

                    {/* Agent Prompt */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.4 }}
                    >
                        <label className="block text-lg font-semibold text-secondary mb-3">
                            Agent Instructions / Prompt
                        </label>
                        <textarea
                            value={data.prompt}
                            onChange={(e) => onChange('prompt', e.target.value)}
                            placeholder="Define how your agent should behave, tone, and key instructions..."
                            rows={6}
                            className="w-full px-4 py-3 rounded-lg border-2 border-gray-200 focus:border-primary-500 focus:outline-none transition-all resize-none"
                        />
                        <p className="text-sm text-gray-500 mt-2">
                            💡 Example: "You are a polite healthcare receptionist who books appointments and answers patient queries. Always be empathetic."
                        </p>
                    </motion.div>
                </motion.form>
            </div>
        </div>
    );
};
