import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Step7TestAgent } from '../components/Step7TestAgent';
import { PersonalProductivityHub } from '../components/PersonalProductivityHub';
import { loadPersonalData, savePersonalData } from '../utils/personalStore';
import { processPersonalUtterance, extractPassiveFromTranscript } from '../utils/personalIntent';
import { readPersonalContext, touchFromPatch } from '../utils/personalContext';

const DOMAIN_LABELS = {
    personal: 'Personal Voice Assistant',
    healthcare: 'Hospital Voice Assistant',
    banking: 'Banking Assistant',
    hotel: 'Hotel Concierge',
    retail: 'Retail Assistant',
    education: 'Education Assistant',
    other: 'General AI Assistant',
};

const DOMAIN_HINTS = {
    personal:
        'Natural chat works: combine meetings, tasks, and reminders in one sentence. Try “move it to tomorrow” or “mark it done” after an action. Assistant replies can also add items to your calendar and lists.',
    healthcare: 'Ask about bed availability, book an ICU bed, or schedule a doctor checkup.',
    banking: 'Ask about loans, account info, or EMI calculations.',
    hotel: 'Ask about room availability, check-in times, or room service.',
    retail: 'Ask about order status, product availability, or complaints.',
    education: 'Ask about enrollment, class schedules, or fee payments.',
    other: "Ask me anything — I'm your general AI assistant.",
};

export const UserBotPage = () => {
    const navigate = useNavigate();
    const [domain, setDomain] = useState(null);
    const [personalData, setPersonalData] = useState(() => loadPersonalData());
    const personalDataRef = useRef(personalData);
    personalDataRef.current = personalData;

    useEffect(() => {
        const user = JSON.parse(localStorage.getItem('user') || 'null');
        const storedDomain = localStorage.getItem('selectedDomain');

        if (!user) {
            navigate('/auth');
            return;
        }
        if (!storedDomain) {
            navigate('/domain-select');
            return;
        }
        setDomain(storedDomain);
    }, [navigate]);

    useEffect(() => {
        if (domain !== 'personal') return;
        savePersonalData(personalData);
    }, [domain, personalData]);

    const personalHandler = useCallback((text) => {
        const parsed = processPersonalUtterance(text, new Date(), readPersonalContext(), personalDataRef.current);
        if (parsed.kind === 'clarify') {
            return { skipRemote: true, agentText: parsed.message };
        }
        if (parsed.kind === 'apply') {
            if (typeof parsed.mutate === 'function') {
                setPersonalData(parsed.mutate);
            } else if (parsed.patch) {
                const p = parsed.patch;
                setPersonalData((prev) => ({
                    ...prev,
                    tasks: [...prev.tasks, ...(p.tasks || [])],
                    events: [...prev.events, ...(p.events || [])],
                    reminders: [...prev.reminders, ...(p.reminders || [])],
                }));
            }
            touchFromPatch(parsed.patch || {});
            return { prefix: parsed.speak };
        }
        return undefined;
    }, []);

    const onAssistantTranscript = useCallback((rawText) => {
        const patch = extractPassiveFromTranscript(rawText);
        if (!patch) return;
        const has =
            (patch.tasks && patch.tasks.length > 0) ||
            (patch.events && patch.events.length > 0) ||
            (patch.reminders && patch.reminders.length > 0);
        if (!has) return;
        setPersonalData((prev) => ({
            ...prev,
            tasks: [...prev.tasks, ...(patch.tasks || [])],
            events: [...prev.events, ...(patch.events || [])],
            reminders: [...prev.reminders, ...(patch.reminders || [])],
        }));
        touchFromPatch(patch);
    }, []);

    if (!domain) return null;

    const isHealthcare = domain === 'healthcare';
    const isPersonal = domain === 'personal';

    const hintBox =
        isHealthcare ? 'bg-yellow-50 border-yellow-400' : isPersonal ? 'bg-indigo-50 border-indigo-300' : 'bg-blue-50 border-blue-400';
    const hintText =
        isHealthcare ? 'text-yellow-700' : isPersonal ? 'text-indigo-900' : 'text-blue-700';

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            <header className="bg-white shadow">
                <div className="max-w-7xl mx-auto py-6 px-4 flex justify-between items-center sm:px-6 lg:px-8">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">
                            {DOMAIN_LABELS[domain] || 'AI Assistant'}
                        </h1>
                        <p className="text-sm text-gray-400 mt-0.5 capitalize">Domain: {domain}</p>
                    </div>
                    <div className="flex gap-4 items-center">
                        <button
                            onClick={() => navigate('/domain-select')}
                            className="text-blue-500 font-semibold text-sm hover:underline"
                        >
                            Change Domain
                        </button>
                        <button
                            onClick={() => { localStorage.clear(); navigate('/auth'); }}
                            className="text-red-500 font-bold text-sm"
                        >
                            Logout
                        </button>
                    </div>
                </div>
            </header>

            <main className="flex-1 p-6">
                <div className={isPersonal ? 'max-w-7xl mx-auto' : 'max-w-4xl mx-auto'}>
                    <div className={`border-l-4 p-4 mb-6 rounded-r ${hintBox}`}>
                        <p className={`text-sm font-medium ${hintText}`}>
                            {DOMAIN_HINTS[domain] || DOMAIN_HINTS.other}
                        </p>
                    </div>

                    {isPersonal ? (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
                            <div className="order-2 lg:order-1">
                                <PersonalProductivityHub data={personalData} onChange={setPersonalData} />
                            </div>
                            <div className="order-1 lg:order-2">
                                {/*
                                  Personal: general chat API with domain "personal"; local parser adds tasks/events/reminders.
                                */}
                                <Step7TestAgent
                                    agentId="general"
                                    domain="personal"
                                    embedded
                                    personalHandler={personalHandler}
                                    onAssistantTranscript={onAssistantTranscript}
                                />
                            </div>
                        </div>
                    ) : (
                        <Step7TestAgent
                            agentId={isHealthcare ? 'test' : 'general'}
                            domain={domain}
                        />
                    )}
                </div>
            </main>
        </div>
    );
};
