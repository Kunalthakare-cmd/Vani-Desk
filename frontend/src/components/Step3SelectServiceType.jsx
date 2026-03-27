import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BUSINESS_SERVICES } from '../constants/data';
import { ChevronRight } from 'lucide-react';

export const Step3SelectServiceType = ({ businessCategory, onSelect, selected }) => {
    const [services, setServices] = useState([]);

    useEffect(() => {
        if (businessCategory && BUSINESS_SERVICES[businessCategory]) {
            setServices(BUSINESS_SERVICES[businessCategory]);
        }
    }, [businessCategory]);

    if (!services.length) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-primary-50 to-white py-12 px-4 flex items-center justify-center">
                <div className="text-center">
                    <p className="text-xl text-gray-600">Please select a business category first</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-primary-50 to-white py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto">
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                >
                    <h1 className="text-4xl lg:text-5xl font-bold text-secondary mb-4">
                        Select Service Type
                    </h1>
                    <p className="text-xl text-gray-600 mb-12">
                        Choose the service your agent will provide
                    </p>
                </motion.div>

                <div className="space-y-4">
                    {services.map((service, index) => (
                        <motion.button
                            key={service.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.5, delay: index * 0.08 }}
                            onClick={() => onSelect(service.id)}
                            className={`w-full p-6 rounded-xl border-2 transition-all duration-300 text-left group ${selected === service.id
                                    ? 'border-primary-500 bg-primary-50'
                                    : 'border-gray-200 bg-white hover:border-primary-300 hover:shadow-md'
                                }`}
                            whileHover={{ translateX: 8 }}
                        >
                            <div className="flex items-center justify-between">
                                <div className="flex-1">
                                    <h3 className="text-lg font-bold text-secondary mb-1">
                                        {service.label}
                                    </h3>
                                    <p className="text-gray-600">{service.description}</p>
                                </div>
                                {selected === service.id ? (
                                    <motion.div
                                        initial={{ scale: 0 }}
                                        animate={{ scale: 1 }}
                                        className="ml-4 w-6 h-6 rounded-full bg-primary-500 text-white flex items-center justify-center"
                                    >
                                        ✓
                                    </motion.div>
                                ) : (
                                    <ChevronRight size={24} className="ml-4 text-gray-400 group-hover:text-primary-500 transition-colors" />
                                )}
                            </div>
                        </motion.button>
                    ))}
                </div>
            </div>
        </div>
    );
};
