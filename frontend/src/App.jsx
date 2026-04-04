import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import './globals.css';
import { HomePage } from './pages/HomePage';
import { AuthPage } from './pages/AuthPage';
import { DashboardPage } from './pages/DashboardPage';
import { UserBotPage } from './pages/UserBotPage';
import { WizardPage } from './pages/WizardPage';

function App() {
    return (
        <Router>
            <div className="min-h-screen bg-white">
                <Routes>
                    <Route path="/" element={<HomePage onNavigateToWizard={() => { window.location.href='/auth' }} />} />
                    <Route path="/auth" element={<AuthPage />} />
                    <Route path="/dashboard" element={<DashboardPage />} />
                    <Route path="/bot" element={<UserBotPage />} />
                    {/* The old builder path is still there just in case for legacy/business agent creator */}
                    <Route path="/builder" element={<WizardPage onComplete={() => alert('Agent complete!')} />} />
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </div>
        </Router>
    );
}

export default App;
