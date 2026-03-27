import React from 'react';
import { motion } from 'framer-motion';

export const ProgressBar = ({ currentStep, totalSteps = 7 }) => {
    const progress = (currentStep / totalSteps) * 100;

    return (
        <div className="w-full bg-gray-100 h-1">
            <motion.div
                className="h-full bg-gradient-to-r from-primary-500 to-primary-600"
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
            />
        </div>
    );
};
