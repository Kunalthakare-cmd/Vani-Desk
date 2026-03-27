import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate } from 'react-router-dom';
import './globals.css';
import { HomePage } from './pages/HomePage';
import { WizardPage } from './pages/WizardPage';

function App() {
    const [isWizardOpen, setIsWizardOpen] = useState(false);

    const handleNavigateToWizard = () => {
        setIsWizardOpen(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleWizardComplete = (agentData) => {
        console.log('Agent created:', agentData);
        alert(`✅ Agent "${agentData.agentName}" created successfully! Agent ID: ${agentData.agentId}`);
        setIsWizardOpen(false);
    };

    return (
        <div className="min-h-screen bg-white">
            {!isWizardOpen ? (
                <HomePage onNavigateToWizard={handleNavigateToWizard} />
            ) : (
                <WizardPage onComplete={handleWizardComplete} />
            )}
        </div>
    );
}

export default App;
