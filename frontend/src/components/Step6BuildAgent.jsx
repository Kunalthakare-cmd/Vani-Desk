import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, AlertCircle } from 'lucide-react';

export const Step6BuildAgent = ({ onBuildComplete }) => {
    const [isBuilding, setIsBuilding] = useState(true);
    const [progress, setProgress] = useState(0);
    const [stages, setStages] = useState([
        { name: 'Creating agent...', completed: false },
        { name: 'Training voice...', completed: false },
        { name: 'Preparing knowledge base...', completed: false },
    ]);

    useEffect(() => {
        // Simulate building process
        const totalDuration = 6000; // 6 seconds
        const startTime = Date.now();

        const interval = setInterval(() => {
            const elapsed = Date.now() - startTime;
            const newProgress = Math.min((elapsed / totalDuration) * 100, 100);
            setProgress(newProgress);

            // Update stages
            setStages((prev) => {
                const updated = [...prev];
                if (newProgress > 33 && !updated[0].completed) {
                    updated[0].completed = true;
                }
                if (newProgress > 66 && !updated[1].completed) {
                    updated[1].completed = true;
                }
                if (newProgress > 90 && !updated[2].completed) {
                    updated[2].completed = true;
                }
                return updated;
            });

            if (newProgress >= 100) {
                setIsBuilding(false);
                clearInterval(interval);
                setTimeout(() => {
                    onBuildComplete({
                        agentId: 'agent_' + Math.random().toString(36).substr(2, 9),
                        status: 'success',
                    });
                }, 500);
            }
        }, 100);

        return () => clearInterval(interval);
    }, [onBuildComplete]);

    return (
        <div className="min-h-screen bg-gradient-to-br from-primary-50 to-white py-12 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6 }}
                className="max-w-2xl w-full bg-white rounded-2xl p-8 lg:p-12 shadow-xl border border-gray-100"
            >
                {isBuilding ? (
                    <>
                        {/* Building Animation */}
                        <div className="text-center mb-8">
                            <motion.div
                                animate={{ scale: [1, 1.1, 1] }}
                                transition={{ duration: 0.6, repeat: Infinity }}
                                className="inline-block"
                            >
                                <div className="text-5xl mb-4">✨</div>
                            </motion.div>
                            <h2 className="text-3xl lg:text-4xl font-bold text-secondary mb-2">
                                Creating Your Agent
                            </h2>
                            <p className="text-gray-600">
                                This usually takes 6-7 seconds
                            </p>
                        </div>

                        {/* Progress Bar */}
                        <div className="mb-8">
                            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                                <motion.div
                                    className="h-full bg-gradient-to-r from-primary-500 to-primary-600"
                                    initial={{ width: 0 }}
                                    animate={{ width: `${progress}%` }}
                                    transition={{ duration: 0.3 }}
                                />
                            </div>
                            <p className="text-center text-gray-600 text-sm mt-2">
                                {Math.round(progress)}%
                            </p>
                        </div>

                        {/* Stages */}
                        <div className="space-y-4">
                            {stages.map((stage, index) => (
                                <motion.div
                                    key={index}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: index * 0.2 }}
                                    className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg"
                                >
                                    {stage.completed ? (
                                        <motion.div
                                            initial={{ scale: 0 }}
                                            animate={{ scale: 1 }}
                                        >
                                            <CheckCircle className="text-green-500" size={20} />
                                        </motion.div>
                                    ) : (
                                        <motion.div
                                            animate={{ rotate: 360 }}
                                            transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                                        >
                                            <div className="w-5 h-5 border-2 border-primary-300 border-t-primary-500 rounded-full" />
                                        </motion.div>
                                    )}
                                    <span className={stage.completed ? 'text-gray-700 font-semibold' : 'text-gray-600'}>
                                        {stage.name}
                                    </span>
                                </motion.div>
                            ))}
                        </div>
                    </>
                ) : (
                    <>
                        {/* Success State */}
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="text-center"
                        >
                            <motion.div
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ type: 'spring', delay: 0.2 }}
                                className="text-6xl mb-4"
                            >
                                🎉
                            </motion.div>
                            <h2 className="text-3xl lg:text-4xl font-bold text-secondary mb-2">
                                Agent Created Successfully!
                            </h2>
                            <p className="text-gray-600 mb-8">
                                Your voice AI agent is ready to go. Let's test it with a voice call.
                            </p>

                            {/* Success Checkmarks */}
                            <div className="grid grid-cols-3 gap-4 mb-8">
                                {[
                                    'Agent Created',
                                    'Voice Ready',
                                    'Knowledge Loaded',
                                ].map((item, index) => (
                                    <motion.div
                                        key={index}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.3 + index * 0.1 }}
                                        className="p-3 bg-green-50 rounded-lg border border-green-200"
                                    >
                                        <CheckCircle className="text-green-500 mx-auto mb-2" size={24} />
                                        <p className="text-sm font-semibold text-green-700">{item}</p>
                                    </motion.div>
                                ))}
                            </div>
                        </motion.div>
                    </>
                )}
            </motion.div>
        </div>
    );
};
