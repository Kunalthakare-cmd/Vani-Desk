import React from 'react';
import { motion } from 'framer-motion';

export const Header = ({ activeStep }) => {
    return (
        <header className="bg-white border-b border-gray-100">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <div className="text-2xl font-bold bg-gradient-to-r from-primary-500 to-primary-600 bg-clip-text text-transparent">
                            🎤 VoiceAI
                        </div>
                    </div>
                    {activeStep && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="text-sm text-gray-600"
                        >
                            Step {activeStep} of 7
                        </motion.div>
                    )}
                </div>
            </div>
        </header>
    );
};
