import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export const WizardNavigation = ({ currentStep, totalSteps, onPrev, onNext, isNextDisabled = false }) => {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 sm:px-6 lg:px-8 py-4 shadow-lg"
        >
            <div className="max-w-6xl mx-auto flex items-center justify-between">
                <button
                    onClick={onPrev}
                    disabled={currentStep === 1}
                    className={`flex items-center gap-2 px-6 py-3 rounded-lg font-semibold transition-all ${currentStep === 1
                            ? 'text-gray-400 cursor-not-allowed'
                            : 'text-secondary hover:bg-gray-100'
                        }`}
                >
                    <ChevronLeft size={20} />
                    Previous
                </button>

                {/* Step Indicator */}
                <div className="hidden sm:block text-center text-gray-600 font-semibold">
                    Step {currentStep} of {totalSteps}
                </div>

                {/* Step Progress */}
                <div className="hidden md:block flex-1 mx-8 max-w-xs">
                    <div className="w-full bg-gray-200 h-1 rounded-full overflow-hidden">
                        <motion.div
                            className="h-full bg-gradient-to-r from-primary-500 to-primary-600"
                            initial={{ width: 0 }}
                            animate={{ width: `${(currentStep / totalSteps) * 100}%` }}
                            transition={{ duration: 0.6 }}
                        />
                    </div>
                </div>

                <button
                    onClick={onNext}
                    disabled={isNextDisabled || currentStep === totalSteps}
                    className={`flex items-center gap-2 px-6 py-3 rounded-lg font-semibold transition-all ${isNextDisabled || currentStep === totalSteps
                            ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                            : 'btn-primary'
                        }`}
                >
                    {currentStep === totalSteps ? 'Complete' : 'Next'}
                    {currentStep !== totalSteps && <ChevronRight size={20} />}
                </button>
            </div>
        </motion.div>
    );
};
