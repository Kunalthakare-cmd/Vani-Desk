import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import './globals.css';
import { HomePage } from './pages/HomePage';
import { AuthPage } from './pages/AuthPage';
import { DashboardPage } from './pages/DashboardPage';
import { UserBotPage } from './pages/UserBotPage';
import { WizardPage } from './pages/WizardPage';
import { DomainSelectionPage } from './pages/DomainSelectionPage';

// Requires login
const PrivateRoute = ({ children }) => {
    return localStorage.getItem('token') ? children : <Navigate to="/auth" replace />;
};

// Requires login AND healthcare domain selected
const HealthcareRoute = ({ children }) => {
    if (!localStorage.getItem('token')) return <Navigate to="/auth" replace />;
    if (localStorage.getItem('selectedDomain') !== 'healthcare') return <Navigate to="/domain-select" replace />;
    return children;
};

function App() {
    return (
        <Router>
            <div className="min-h-screen bg-white">
                <Routes>
                    <Route path="/" element={<HomePage onNavigateToWizard={() => { window.location.href = '/auth'; }} />} />
                    <Route path="/auth" element={<AuthPage />} />

                    <Route path="/domain-select" element={
                        <PrivateRoute><DomainSelectionPage /></PrivateRoute>
                    } />

                    {/* Healthcare-only — blocked without domain selection */}
                    <Route path="/dashboard" element={
                        <HealthcareRoute><DashboardPage /></HealthcareRoute>
                    } />

                    {/* Bot — all logged-in users, domain-aware inside */}
                    <Route path="/bot" element={
                        <PrivateRoute><UserBotPage /></PrivateRoute>
                    } />

                    {/* Agent builder — non-healthcare business users */}
                    <Route path="/builder" element={
                        <PrivateRoute><WizardPage onComplete={() => alert('Agent complete!')} /></PrivateRoute>
                    } />

                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </div>
        </Router>
    );
}

export default App;
