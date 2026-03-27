import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Upload, FileText, Globe, File, Trash2 } from 'lucide-react';

export const Step5KnowledgeInput = ({ data, onChange }) => {
    const [uploadMethod, setUploadMethod] = useState('document');

    const addKnowledge = (item) => {
        onChange('knowledge', [...data.knowledge, item]);
    };

    const removeKnowledge = (index) => {
        onChange('knowledge', data.knowledge.filter((_, i) => i !== index));
    };

    const methods = [
        {
            id: 'document',
            label: 'Upload Documents',
            description: 'PDF, DOCX, TXT files',
            icon: <File size={24} />,
        },
        {
            id: 'faq',
            label: 'Upload FAQ CSV',
            description: 'Comma-separated values',
            icon: <FileText size={24} />,
        },
        {
            id: 'website',
            label: 'Website URL Scraping',
            description: 'Extract content from website',
            icon: <Globe size={24} />,
        },
        {
            id: 'description',
            label: 'Business Description',
            description: 'Manual text input',
            icon: '📝',
        },
    ];

    return (
        <div className="min-h-screen bg-gradient-to-br from-primary-50 to-white py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mx-auto">
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                >
                    <h1 className="text-4xl lg:text-5xl font-bold text-secondary mb-4">
                        Add Knowledge Base
                    </h1>
                    <p className="text-xl text-gray-600 mb-12">
                        Train your agent with documents, FAQs, website data, or manual descriptions
                    </p>
                </motion.div>

                {/* Upload Methods */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.6 }}
                    className="space-y-6"
                >
                    {/* Method Selection */}
                    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                        {methods.map((method) => (
                            <button
                                key={method.id}
                                onClick={() => setUploadMethod(method.id)}
                                className={`p-4 rounded-lg border-2 transition-all text-center ${uploadMethod === method.id
                                        ? 'border-primary-500 bg-primary-50'
                                        : 'border-gray-200 hover:border-primary-300'
                                    }`}
                            >
                                <div className="flex justify-center mb-2">
                                    {typeof method.icon === 'string' ? (
                                        <span className="text-2xl">{method.icon}</span>
                                    ) : (
                                        method.icon
                                    )}
                                </div>
                                <h4 className="font-semibold text-sm text-secondary">{method.label}</h4>
                                <p className="text-xs text-gray-600">{method.description}</p>
                            </button>
                        ))}
                    </div>

                    {/* Upload Area */}
                    {uploadMethod === 'document' && (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="p-8 border-2 border-dashed border-primary-300 rounded-lg bg-primary-50"
                        >
                            <div className="text-center">
                                <Upload className="mx-auto text-primary-500 mb-4" size={40} />
                                <h3 className="font-bold text-secondary mb-2">Drag and drop files here</h3>
                                <p className="text-gray-600 mb-4">or click to browse</p>
                                <p className="text-sm text-gray-500">Supported formats: PDF, DOCX, TXT (Max 10MB each)</p>
                            </div>
                        </motion.div>
                    )}

                    {uploadMethod === 'faq' && (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="p-8 border-2 border-dashed border-primary-300 rounded-lg bg-primary-50"
                        >
                            <div className="text-center">
                                <FileText className="mx-auto text-primary-500 mb-4" size={40} />
                                <h3 className="font-bold text-secondary mb-2">Upload FAQ CSV</h3>
                                <p className="text-gray-600 mb-4">Format: Question, Answer</p>
                                <p className="text-sm text-gray-500">Max 5000 rows</p>
                            </div>
                        </motion.div>
                    )}

                    {uploadMethod === 'website' && (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="space-y-4"
                        >
                            <div>
                                <label className="block font-semibold text-secondary mb-2">
                                    Website URL
                                </label>
                                <input
                                    type="url"
                                    placeholder="https://example.com"
                                    className="w-full px-4 py-3 rounded-lg border-2 border-gray-200 focus:border-primary-500 focus:outline-none"
                                />
                            </div>
                            <button className="btn-primary w-full">
                                Scrape Content
                            </button>
                        </motion.div>
                    )}

                    {uploadMethod === 'description' && (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                        >
                            <label className="block font-semibold text-secondary mb-2">
                                Business Description
                            </label>
                            <textarea
                                placeholder="Describe your business, services, policies, and any important information your agent should know..."
                                rows={6}
                                className="w-full px-4 py-3 rounded-lg border-2 border-gray-200 focus:border-primary-500 focus:outline-none resize-none"
                            />
                        </motion.div>
                    )}

                    {/* Knowledge List */}
                    {data.knowledge.length > 0 && (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="border-t-2 border-gray-200 pt-6"
                        >
                            <h3 className="font-bold text-secondary mb-4">Added Knowledge Items</h3>
                            <div className="space-y-2">
                                {data.knowledge.map((item, index) => (
                                    <div
                                        key={index}
                                        className="flex items-center justify-between p-3 bg-primary-50 rounded-lg"
                                    >
                                        <span className="text-secondary">{item.name || item}</span>
                                        <button
                                            type="button"
                                            onClick={() => removeKnowledge(index)}
                                            className="text-red-500 hover:text-red-700"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    )}
                </motion.div>
            </div>
        </div>
    );
};
