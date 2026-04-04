import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Step7TestAgent } from '../components/Step7TestAgent';

export const UserBotPage = () => {
    const navigate = useNavigate();
    
    useEffect(() => {
        const user = JSON.parse(localStorage.getItem('user'));
        if (!user || user.role !== 'user') {
            navigate('/auth');
            return;
        }
    }, [navigate]);

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            <header className="bg-white shadow">
                <div className="max-w-7xl mx-auto py-6 px-4 flex justify-between items-center sm:px-6 lg:px-8">
                    <h1 className="text-3xl font-bold text-gray-900">Hospital Voice Assistant</h1>
                    <button onClick={() => { localStorage.clear(); navigate('/auth'); }} className="text-red-500 font-bold">Logout</button>
                </div>
            </header>
            <main className="flex-1 p-6">
                <div className="max-w-4xl mx-auto">
                    <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-6">
                        <div className="flex">
                            <div className="ml-3">
                                <p className="text-sm text-yellow-700 font-medium">
                                    This Bot is natively connected to the real-time Hospital database! Try asking "Do you have any beds available?" or "I want to book an ICU bed."
                                </p>
                            </div>
                        </div>
                    </div>
                    
                    {/* We reuse the Test component as the real bot frontend interface */}
                    <Step7TestAgent agentId="test" />
                </div>
            </main>
        </div>
    );
};
