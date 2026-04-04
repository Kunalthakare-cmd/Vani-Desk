import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => config, (error) => Promise.reject(error));
<<<<<<< HEAD

=======
>>>>>>> ba90f48 (Hospital Bot 100% done)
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
    buildAgent: (agentId) => api.post(`/agents/${agentId}/build`),

<<<<<<< HEAD
    // Healthcare bot — fetches real-time MongoDB hospital data
    testAgent: (agentId, message) => api.post(`/agents/${agentId}/test`, { message }),

    // General bot — domain-aware, no hospital data injected
    testGeneralAgent: (message, domain) =>
        api.post('/agents/general/chat', { message, domain }),
=======
    // Healthcare bot — stateful, multi-hospital, multilingual
    testAgent: (agentId, message, sessionId, language = 'English') =>
        api.post(`/agents/${agentId}/test`, {
            message,
            city: getCity(),
            session_id: sessionId,
            language,
        }),

    resetSession: (agentId, sessionId) =>
        api.post(`/agents/${agentId}/reset-session`, { session_id: sessionId }),

    // General bot — domain-aware, multilingual
    testGeneralAgent: (message, domain, language = 'English') =>
        api.post('/agents/general/chat', {
            message,
            domain,
            city: getCity(),
            language,
        }),
>>>>>>> ba90f48 (Hospital Bot 100% done)

    getAgentStatus: (agentId) => api.get(`/agents/${agentId}/status`),
};

export default api;
