import React from 'react';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';

export const HowItWorks = () => {
    const steps = [
        {
            number: 1,
            title: 'Choose Assistant Type',
            description: 'Select between Personal or Business voice assistant',
            icon: '🎯',
        },
        {
            number: 2,
            title: 'Customize Voice & Behavior',
            description: 'Pick your preferred voice, personality, and language',
            icon: '🎤',
        },
        {
            number: 3,
            title: 'Upload Knowledge',
            description: 'Feed your agent with documents, FAQs, or website data',
            icon: '📚',
        },
        {
            number: 4,
            title: 'Deploy & Test',
            description: 'Launch your agent and test it with real voice calls',
            icon: '🚀',
        },
    ];

    return (
        <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
            <div className="max-w-6xl mx-auto">
                {/* Header */}
                <div className="text-center mb-16">
                    <h2 className="text-4xl lg:text-5xl font-bold text-secondary mb-4">
                        How It Works
                    </h2>
                    <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                        Create a fully functional AI voice assistant in just 4 simple steps
                    </p>
                </div>

                {/* Steps */}
                <div className="grid md:grid-cols-4 gap-6">
                    {steps.map((step, index) => (
                        <motion.div
                            key={step.number}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, delay: index * 0.1 }}
                            viewport={{ once: true }}
                            className="relative"
                        >
                            {/* Connection line */}
                            {index < steps.length - 1 && (
                                <div className="hidden md:block absolute top-20 left-1/2 w-full h-0.5 bg-gradient-to-r from-primary-500 to-transparent" />
                            )}

                            {/* Card */}
                            <div className="card relative z-10">
                                <div className="text-5xl mb-4">{step.icon}</div>
                                <div className="flex items-center gap-3 mb-3">
                                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-primary-600 text-white flex items-center justify-center font-bold text-lg">
                                        {step.number}
                                    </div>
                                    <h3 className="text-xl font-bold text-secondary">{step.title}</h3>
                                </div>
                                <p className="text-gray-600">{step.description}</p>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
};
