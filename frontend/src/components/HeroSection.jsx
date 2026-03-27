import React from 'react';
import { motion } from 'framer-motion';
import { ChevronRight } from 'lucide-react';

export const HeroSection = ({ onCTAClick }) => {
    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.2,
                delayChildren: 0.3,
            },
        },
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: {
            opacity: 1,
            y: 0,
            transition: { duration: 0.8, ease: 'easeOut' },
        },
    };

    return (
        <section className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-blue-50 flex items-center justify-center px-4 sm:px-6 lg:px-8">
            <motion.div
                className="max-w-4xl mx-auto text-center"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
            >
                {/* Badge */}
                <motion.div variants={itemVariants}>
                    <div className="badge mb-6 justify-center">
                        <span className="text-primary-600 font-semibold">✨ No Coding Required</span>
                    </div>
                </motion.div>

                {/* Main Headline */}
                <motion.h1
                    variants={itemVariants}
                    className="text-5xl sm:text-6xl lg:text-7xl font-bold text-secondary mb-6 leading-tight"
                >
                    Build Your Own{' '}
                    <span className="bg-gradient-to-r from-primary-500 to-primary-600 bg-clip-text text-transparent">
                        Voice AI Assistant
                    </span>{' '}
                    in Minutes
                </motion.h1>

                {/* Subheading */}
                <motion.p
                    variants={itemVariants}
                    className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto leading-relaxed"
                >
                    Create AI voice agents for businesses or personal use — no coding required. Deploy in seconds and start handling customer interactions instantly.
                </motion.p>

                {/* CTA Buttons */}
                <motion.div
                    variants={itemVariants}
                    className="flex flex-col sm:flex-row gap-4 justify-center items-center"
                >
                    <button
                        onClick={onCTAClick}
                        className="btn-primary group flex items-center gap-2"
                    >
                        Create AI Agent
                        <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />
                    </button>
                    <button className="btn-secondary">
                        Watch Demo
                    </button>
                </motion.div>

                {/* Stats */}
                <motion.div
                    variants={itemVariants}
                    className="mt-16 grid grid-cols-3 gap-8 max-w-2xl mx-auto"
                >
                    <div>
                        <div className="text-3xl font-bold text-primary-600">6s</div>
                        <div className="text-gray-600 text-sm">Agent Creation Time</div>
                    </div>
                    <div>
                        <div className="text-3xl font-bold text-primary-600">1000+</div>
                        <div className="text-gray-600 text-sm">Active Users</div>
                    </div>
                    <div>
                        <div className="text-3xl font-bold text-primary-600">99.9%</div>
                        <div className="text-gray-600 text-sm">Uptime SLA</div>
                    </div>
                </motion.div>
            </motion.div>
        </section>
    );
};
