import React from 'react';
import { motion } from 'framer-motion';
import { BUSINESS_TYPES } from '../constants/data';

export const Step2SelectBusinessCategory = ({ onSelect, selected }) => {
    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.05,
            },
        },
    };

    const itemVariants = {
        hidden: { opacity: 0, scale: 0.8 },
        visible: {
            opacity: 1,
            scale: 1,
            transition: { duration: 0.4 },
        },
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-primary-50 to-white py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-6xl mx-auto">
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                >
                    <h1 className="text-4xl lg:text-5xl font-bold text-secondary mb-4">
                        Select Business Category
                    </h1>
                    <p className="text-xl text-gray-600 mb-12">
                        Choose the industry that best represents your business
                    </p>
                </motion.div>

                <motion.div
                    className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4"
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                >
                    {BUSINESS_TYPES.map((business) => (
                        <motion.button
                            key={business.id}
                            variants={itemVariants}
                            onClick={() => onSelect(business.id)}
                            className={`p-6 rounded-xl border-2 transition-all duration-300 group ${selected === business.id
                                    ? 'border-primary-500 bg-primary-50'
                                    : 'border-gray-200 bg-white hover:border-primary-300 hover:shadow-md'
                                }`}
                            whileHover={{ translateY: -4 }}
                            whileTap={{ scale: 0.95 }}
                        >
                            <div className="text-5xl mb-3 group-hover:scale-110 transition-transform">
                                {business.icon}
                            </div>
                            <h3 className="font-bold text-secondary text-sm mb-1">{business.label}</h3>
                            <p className="text-xs text-gray-600">{business.description}</p>

                            {selected === business.id && (
                                <motion.div
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    className="mt-3 text-primary-600 font-semibold flex items-center justify-center gap-1"
                                >
                                    <div className="w-4 h-4 rounded-full border-2 border-primary-600 flex items-center justify-center">
                                        <div className="w-2 h-2 rounded-full bg-primary-600" />
                                    </div>
                                    Selected
                                </motion.div>
                            )}
                        </motion.button>
                    ))}
                </motion.div>
            </div>
        </div>
    );
};
