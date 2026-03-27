import React from 'react';
import { motion } from 'framer-motion';
import { ChevronRight } from 'lucide-react';

export const Step1SelectAssistantType = ({ onSelect, selected }) => {
    const types = [
        {
            id: 'personal',
            title: 'Personal Voice Assistant',
            description: 'For personal use and daily tasks',
            features: ['Daily tasks', 'Reminders', 'Scheduling', 'Information lookup'],
            icon: '👤',
        },
        {
            id: 'business',
            title: 'Business Voice Assistant',
            description: 'For customer handling and support',
            features: ['Customer handling', 'Appointments', 'Lead qualification', 'Support calls'],
            icon: '🏢',
        },
    ];

    return (
        <div className="min-h-screen bg-gradient-to-br from-primary-50 to-white py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto">
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                >
                    <h1 className="text-4xl lg:text-5xl font-bold text-secondary mb-4">
                        Choose Your Assistant Type
                    </h1>
                    <p className="text-xl text-gray-600 mb-12">
                        Select the type of voice assistant that best fits your needs
                    </p>
                </motion.div>

                <div className="grid md:grid-cols-2 gap-8">
                    {types.map((type, index) => (
                        <motion.button
                            key={type.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, delay: index * 0.1 }}
                            onClick={() => onSelect(type.id)}
                            className={`p-8 rounded-2xl border-2 transition-all duration-300 text-left group ${selected === type.id
                                    ? 'border-primary-500 bg-primary-50'
                                    : 'border-gray-200 bg-white hover:border-primary-300'
                                }`}
                        >
                            <div className="flex items-start justify-between mb-4">
                                <div className="text-6xl">{type.icon}</div>
                                {selected === type.id && (
                                    <motion.div
                                        initial={{ scale: 0 }}
                                        animate={{ scale: 1 }}
                                        className="w-6 h-6 rounded-full bg-primary-500 text-white flex items-center justify-center"
                                    >
                                        ✓
                                    </motion.div>
                                )}
                            </div>

                            <h3 className="text-2xl font-bold text-secondary mb-2">{type.title}</h3>
                            <p className="text-gray-600 mb-6">{type.description}</p>

                            <div className="space-y-2">
                                {type.features.map((feature, i) => (
                                    <div key={i} className="flex items-center gap-2 text-gray-600">
                                        <div className="w-2 h-2 rounded-full bg-primary-500" />
                                        {feature}
                                    </div>
                                ))}
                            </div>

                            <div className="mt-6 flex items-center gap-2 text-primary-600 font-semibold group-hover:gap-3 transition-all">
                                Learn more <ChevronRight size={20} />
                            </div>
                        </motion.button>
                    ))}
                </div>
            </div>
        </div>
    );
};
