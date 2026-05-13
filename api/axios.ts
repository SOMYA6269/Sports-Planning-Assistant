import axios from 'axios';

const API_URL = (import.meta.env.VITE_API_URL && import.meta.env.VITE_API_URL.length > 0)
    ? import.meta.env.VITE_API_URL
    : '/api';

const api = axios.create({
    baseURL: API_URL,
    headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Handle 401 responses
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            // Don't redirect if we're already on login/register
            if (!window.location.pathname.includes('/login')) {
                // Optionally redirect to login
            }
        }
        return Promise.reject(error);
    }
);

export default api;
