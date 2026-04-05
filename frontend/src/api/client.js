import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => config, (error) => Promise.reject(error));

api.interceptors.response.use(
    (response) => response,
    (error) => { console.error('API Error:', error); return Promise.reject(error); }
);

const getCity = () => localStorage.getItem('userCity') || '';

export const agentAPI = {
    getVoices: () => api.get('/voices'),
    getBusinessServices: (business) => api.get(`/business-services/${business}`),
    getBusinessTypes: () => api.get('/business-types'),
    createAgent: (data) => api.post('/agents/create', data),
    uploadKnowledge: (agentId, formData) =>
        api.post(`/agents/${agentId}/knowledge`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        }),

    // ── FIXED: was '/agents/extract-hospital-fields' ──────────────────────
    extractHospitalFields: (formData) =>
        api.post('/knowledge/extract-hospital-fields', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        }),

    buildAgent: (agentId) => api.post(`/agents/${agentId}/build`),

    testAgent: (agentId, message, sessionId, language = 'English') =>
        api.post(`/agents/${agentId}/test`, {
            message,
            city: getCity(),
            session_id: sessionId,
            language,
        }),

    resetSession: (agentId, sessionId) =>
        api.post(`/agents/${agentId}/reset-session`, { session_id: sessionId }),

    testGeneralAgent: (message, domain, language = 'English') =>
        api.post('/agents/general/chat', {
            message,
            domain,
            city: getCity(),
            language,
        }),

    getAgentStatus: (agentId) => api.get(`/agents/${agentId}/status`),
};

export const dataAPI = {
    hasSetup: () => api.get('/data/has-setup', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
    }),
    getBusinessData: () => api.get('/data/get-business-data', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
    }),
    saveBusinessData: (payload) => api.post('/data/save-business-data', payload, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
    }),
};

export default api;