import React from 'react';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';

export const WhyChooseUs = () => {
    const features = [
        {
            title: 'Real-time Voice Conversation',
            description: 'Natural language processing with human-like responses',
            icon: '🎤',
        },
        {
            title: 'Custom Knowledge Ingestion',
            description: 'Train your agent with your own documents and data',
            icon: '📚',
        },
        {
            title: 'Multi-language Support',
            description: 'Support for English, Hindi, Marathi, and more',
            icon: '🌐',
        },
        {
            title: 'Enterprise-ready Security',
            description: 'End-to-end encryption and compliance certifications',
            icon: '🔒',
        },
        {
            title: 'Fast Agent Creation',
            description: 'Build and deploy agents in 6-7 seconds',
            icon: '⚡',
        },
        {
            title: '24/7 Support',
            description: 'Dedicated customer success team always available',
            icon: '👥',
        },
    ];

    return (
        <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
            <div className="max-w-6xl mx-auto">
                {/* Header */}
                <div className="text-center mb-16">
                    <h2 className="text-4xl lg:text-5xl font-bold text-secondary mb-4">
                        Why Choose Us
                    </h2>
                    <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                        Industry-leading features built for your success
                    </p>
                </div>

                {/* Features Grid */}
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {features.map((feature, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, delay: index * 0.08 }}
                            viewport={{ once: true }}
                            className="card"
                        >
                            <div className="text-4xl mb-4">{feature.icon}</div>
                            <h3 className="text-lg font-bold text-secondary mb-2">
                                {feature.title}
                            </h3>
                            <p className="text-gray-600 text-sm">{feature.description}</p>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
};
