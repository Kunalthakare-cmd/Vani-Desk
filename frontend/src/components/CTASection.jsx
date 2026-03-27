import React from 'react';
import { ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';

export const CTASection = ({ onCTAClick }) => {
    return (
        <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-primary-600 to-primary-800">
            <motion.div
                className="max-w-3xl mx-auto text-center"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
                viewport={{ once: true }}
            >
                <h2 className="text-4xl lg:text-5xl font-bold text-white mb-6">
                    Ready to Build Your AI Voice Agent?
                </h2>
                <p className="text-xl text-primary-100 mb-8 max-w-2xl mx-auto">
                    Join thousands of businesses using our platform to automate customer interactions
                </p>
                <button
                    onClick={onCTAClick}
                    className="bg-white text-primary-600 px-8 py-4 rounded-lg font-bold text-lg hover:shadow-2xl transition-all duration-300 hover:scale-105 flex items-center gap-2 mx-auto group"
                >
                    Start Building Your AI Voice Agent
                    <ChevronRight size={24} className="group-hover:translate-x-1 transition-transform" />
                </button>
            </motion.div>
        </section>
    );
};
