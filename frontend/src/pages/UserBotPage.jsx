import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Step7TestAgent } from '../components/Step7TestAgent';

const DOMAIN_LABELS = {
    healthcare: 'Hospital Voice Assistant',
    banking: 'Banking Assistant',
    hotel: 'Hotel Concierge',
    retail: 'Retail Assistant',
    education: 'Education Assistant',
    other: 'General AI Assistant',
};

const DOMAIN_HINTS = {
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

    if (!domain) return null;

    const isHealthcare = domain === 'healthcare';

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
                <div className="max-w-4xl mx-auto">
                    <div className={`border-l-4 p-4 mb-6 rounded-r ${isHealthcare ? 'bg-yellow-50 border-yellow-400' : 'bg-blue-50 border-blue-400'}`}>
                        <p className={`text-sm font-medium ${isHealthcare ? 'text-yellow-700' : 'text-blue-700'}`}>
                            {DOMAIN_HINTS[domain] || DOMAIN_HINTS.other}
                        </p>
                    </div>

                    {/*
                      Pass domain to Step7TestAgent so it routes to the correct backend:
                      - healthcare  → POST /api/agents/test/test  (uses real MongoDB hospital data)
                      - other domains → POST /api/agents/general/chat  (domain-aware general bot)
                    */}
                    <Step7TestAgent
                        agentId={isHealthcare ? 'test' : 'general'}
                        domain={domain}
                    />
                </div>
            </main>
        </div>
    );
};
