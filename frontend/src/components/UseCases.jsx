import React from 'react';
import { motion } from 'framer-motion';
import { USE_CASES } from '../constants/data';

export const UseCases = () => {
    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1,
            },
        },
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: {
            opacity: 1,
            y: 0,
        },
    };

    return (
        <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-50">
            <div className="max-w-6xl mx-auto">
                {/* Header */}
                <div className="text-center mb-16">
                    <h2 className="text-4xl lg:text-5xl font-bold text-secondary mb-4">
                        Use Cases
                    </h2>
                    <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                        Perfect for any industry and business size
                    </p>
                </div>

                {/* Grid */}
                <motion.div
                    className="grid md:grid-cols-2 lg:grid-cols-4 gap-6"
                    variants={containerVariants}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true }}
                >
                    {USE_CASES.map((useCase) => (
                        <motion.div
                            key={useCase.id}
                            variants={itemVariants}
                            className="card group cursor-pointer"
                            whileHover={{ translateY: -8 }}
                        >
                            <div className="text-5xl mb-4">{useCase.icon}</div>
                            <h3 className="text-xl font-bold text-secondary mb-2 group-hover:text-primary-600 transition-colors">
                                {useCase.title}
                            </h3>
                            <p className="text-gray-600 text-sm">{useCase.description}</p>
                        </motion.div>
                    ))}
                </motion.div>
            </div>
        </section>
    );
};
