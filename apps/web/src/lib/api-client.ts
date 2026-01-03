import axios from 'axios';
import { useAuthStore } from './auth.store';

// In NX/Vite, we can proxy /api calls to backend.
// See vite.config.ts or standard setup
export const apiClient = axios.create({
    baseURL: '/api',
    headers: {
        'Content-Type': 'application/json',
    },
});


// Request interceptor to add auth token
apiClient.interceptors.request.use((config) => {
    const token = useAuthStore.getState().token;
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Response interceptor for generic error handling
apiClient.interceptors.response.use(
    (response) => response,
    (error) => {
        // Handle 401, 403, 500 etc globally if needed
        return Promise.reject(error);
    }
);
