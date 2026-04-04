import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

// Step 1: Personal vs Business
const ASSISTANT_TYPES = [
    {
        id: 'personal',
        label: 'Personal Assistant',
        icon: '👤',
        description: 'Daily tasks, reminders, scheduling, information lookup',
        features: ['Daily tasks', 'Reminders', 'Scheduling', 'Info lookup'],
        bg: 'bg-indigo-50',
        border: 'border-indigo-200 hover:border-indigo-500',
        accent: 'text-indigo-600',
    },
    {
        id: 'business',
        label: 'Business Assistant',
        icon: '🏢',
        description: 'Customer handling, appointments, lead qualification, support',
        features: ['Customer handling', 'Appointments', 'Lead qualification', 'Support calls'],
        bg: 'bg-blue-50',
        border: 'border-blue-200 hover:border-blue-500',
        accent: 'text-blue-600',
    },
];

// Step 2: Business domain selection
const BUSINESS_DOMAINS = [
    { id: 'healthcare', label: 'Healthcare', icon: '🏥', description: 'Hospital beds, doctors, OPD, appointments', bg: 'bg-red-50', border: 'border-red-200 hover:border-red-500' },
    { id: 'banking', label: 'Banking & Finance', icon: '🏦', description: 'Loans, accounts, EMI calculations', bg: 'bg-green-50', border: 'border-green-200 hover:border-green-500' },
    { id: 'hotel', label: 'Hotel & Hospitality', icon: '🏨', description: 'Room bookings, check-in/out, guest services', bg: 'bg-yellow-50', border: 'border-yellow-200 hover:border-yellow-500' },
    { id: 'retail', label: 'Retail / E-Commerce', icon: '🛒', description: 'Orders, inventory, complaints', bg: 'bg-purple-50', border: 'border-purple-200 hover:border-purple-500' },
    { id: 'education', label: 'Education', icon: '📚', description: 'Enrollment, schedules, results, fees', bg: 'bg-indigo-50', border: 'border-indigo-200 hover:border-indigo-500' },
    { id: 'logistics', label: 'Logistics', icon: '🚚', description: 'Shipment tracking, delivery, pickups', bg: 'bg-orange-50', border: 'border-orange-200 hover:border-orange-500' },
    { id: 'realestate', label: 'Real Estate', icon: '🏠', description: 'Property inquiries, site visits, leads', bg: 'bg-teal-50', border: 'border-teal-200 hover:border-teal-500' },
    { id: 'other', label: 'Other / General', icon: '🤖', description: 'General purpose AI assistant', bg: 'bg-gray-50', border: 'border-gray-200 hover:border-gray-500' },
];

export const DomainSelectionPage = () => {
    const navigate = useNavigate();
<<<<<<< HEAD
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const [step, setStep] = useState(1); // 1 = personal/business, 2 = domain
    const [assistantType, setAssistantType] = useState(null);

    const handleTypeSelect = (typeId) => {
        setAssistantType(typeId);
=======
    const [user, setUser] = React.useState(JSON.parse(localStorage.getItem('user') || '{}'));
    const [step, setStep] = useState(1);
    const [editingCity, setEditingCity] = useState(false);
    const [cityDraft, setCityDraft] = useState(user.city || localStorage.getItem('userCity') || '');

    const saveCity = async () => {
        if (!cityDraft.trim()) return;
        try {
            await import('axios').then(({ default: axios }) =>
                axios.post('http://localhost:5000/api/auth/update-city',
                    { city: cityDraft.trim() },
                    { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }
                )
            );
        } catch (_) {}
        const updated = { ...user, city: cityDraft.trim() };
        localStorage.setItem('user', JSON.stringify(updated));
        localStorage.setItem('userCity', cityDraft.trim());
        setUser(updated);
        setEditingCity(false);
    };

    const handleTypeSelect = (typeId) => {
>>>>>>> ba90f48 (Hospital Bot 100% done)
        localStorage.setItem('assistantType', typeId);
        if (typeId === 'personal') {
            localStorage.setItem('selectedDomain', 'personal');
            navigate('/bot');
        } else {
            setStep(2);
        }
    };

    const handleDomainSelect = (domainId) => {
        localStorage.setItem('selectedDomain', domainId);
        if (user.role === 'business') {
            navigate(domainId === 'healthcare' ? '/dashboard' : '/builder');
        } else {
            navigate('/bot');
        }
    };

<<<<<<< HEAD
=======
    const city = user.city || localStorage.getItem('userCity') || '';

>>>>>>> ba90f48 (Hospital Bot 100% done)
    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white py-12 px-4">
            <div className="max-w-5xl mx-auto">
                {/* Header */}
<<<<<<< HEAD
                <div className="flex justify-between items-center mb-10">
=======
                <div className="flex justify-between items-start mb-10">
>>>>>>> ba90f48 (Hospital Bot 100% done)
                    <div>
                        {step === 2 && (
                            <button onClick={() => setStep(1)} className="text-blue-500 text-sm font-semibold hover:underline mb-2 flex items-center gap-1">
                                ← Back
                            </button>
                        )}
                        <h1 className="text-4xl font-bold text-gray-900">
                            {step === 1 ? `Welcome, ${user.name || 'User'} 👋` : 'Select Your Domain'}
                        </h1>
                        <p className="text-gray-500 mt-1">
                            {step === 1 ? 'What kind of assistant do you need?' : 'Choose the industry that best fits your business'}
                        </p>
<<<<<<< HEAD
                    </div>
                    <button onClick={() => { localStorage.clear(); navigate('/auth'); }} className="text-red-500 font-semibold hover:underline text-sm">
=======
                        {/* City badge */}
                        <div className="mt-3 flex items-center gap-2">
                            {editingCity ? (
                                <div className="flex items-center gap-2">
                                    <input
                                        value={cityDraft}
                                        onChange={(e) => setCityDraft(e.target.value)}
                                        onKeyDown={(e) => e.key === 'Enter' && saveCity()}
                                        className="border border-blue-300 rounded-lg px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 w-36"
                                        autoFocus
                                    />
                                    <button onClick={saveCity} className="text-xs bg-blue-600 text-white px-3 py-1 rounded-lg font-semibold hover:bg-blue-700">Save</button>
                                    <button onClick={() => setEditingCity(false)} className="text-xs text-gray-400 hover:text-gray-600">Cancel</button>
                                </div>
                            ) : (
                                <button onClick={() => setEditingCity(true)}
                                    className="flex items-center gap-1.5 bg-blue-100 text-blue-700 text-xs font-semibold px-3 py-1.5 rounded-full hover:bg-blue-200 transition">
                                    📍 {city || 'Set your city'} <span className="text-blue-400 ml-1">✏️</span>
                                </button>
                            )}
                        </div>
                    </div>
                    <button onClick={() => { localStorage.clear(); navigate('/auth'); }} className="text-red-500 font-semibold hover:underline text-sm mt-1">
>>>>>>> ba90f48 (Hospital Bot 100% done)
                        Logout
                    </button>
                </div>

                {/* Step 1: Personal vs Business */}
                {step === 1 && (
                    <motion.div
                        className="grid grid-cols-1 md:grid-cols-2 gap-8"
                        initial="hidden" animate="visible"
                        variants={{ hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.1 } } }}
                    >
                        {ASSISTANT_TYPES.map((type) => (
                            <motion.button
                                key={type.id}
                                variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
                                whileHover={{ translateY: -4 }}
                                whileTap={{ scale: 0.97 }}
                                onClick={() => handleTypeSelect(type.id)}
                                className={`text-left p-8 rounded-2xl border-2 transition-all duration-200 shadow-sm hover:shadow-lg ${type.bg} ${type.border}`}
                            >
                                <div className="text-6xl mb-4">{type.icon}</div>
                                <h3 className={`text-2xl font-bold mb-2 ${type.accent}`}>{type.label}</h3>
                                <p className="text-gray-600 mb-5 text-sm">{type.description}</p>
                                <ul className="space-y-1">
                                    {type.features.map((f) => (
                                        <li key={f} className="flex items-center gap-2 text-sm text-gray-600">
                                            <span className="w-1.5 h-1.5 rounded-full bg-gray-400 flex-shrink-0" />
                                            {f}
                                        </li>
                                    ))}
                                </ul>
                            </motion.button>
                        ))}
                    </motion.div>
                )}

                {/* Step 2: Business Domain */}
                {step === 2 && (
                    <motion.div
                        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
                        initial="hidden" animate="visible"
                        variants={{ hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.07 } } }}
                    >
                        {BUSINESS_DOMAINS.map((domain) => (
                            <motion.button
                                key={domain.id}
                                variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
                                whileHover={{ translateY: -4 }}
                                whileTap={{ scale: 0.97 }}
                                onClick={() => handleDomainSelect(domain.id)}
                                className={`text-left p-5 rounded-2xl border-2 transition-all duration-200 shadow-sm hover:shadow-md ${domain.bg} ${domain.border}`}
                            >
                                <div className="text-4xl mb-3">{domain.icon}</div>
                                <h3 className="text-base font-bold text-gray-800 mb-1">{domain.label}</h3>
                                <p className="text-xs text-gray-500">{domain.description}</p>
                            </motion.button>
                        ))}
                    </motion.div>
                )}
            </div>
        </div>
    );
};
