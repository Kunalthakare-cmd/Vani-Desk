import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor
api.interceptors.request.use(
    (config) => {
        return config;
    },
    (error) => Promise.reject(error)
);

// Response interceptor
api.interceptors.response.use(
    (response) => response,
    (error) => {
        console.error('API Error:', error);
        return Promise.reject(error);
    }
);

export const agentAPI = {
    getVoices: () => api.get('/voices'),
    getBusinessServices: (business) => api.get(`/business-services/${business}`),
    getBusinessTypes: () => api.get('/business-types'),
    createAgent: (data) => api.post('/agents/create', data),
    uploadKnowledge: (agentId, formData) => api.post(`/agents/${agentId}/knowledge`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
    }),
    buildAgent: (agentId) => api.post(`/agents/${agentId}/build`),
    testAgent: (agentId, message) => api.post(`/agents/${agentId}/test`, { message }),
    getAgentStatus: (agentId) => api.get(`/agents/${agentId}/status`),
};

export default api;
