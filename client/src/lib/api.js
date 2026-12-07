import axios from "axios";
const configuredApiUrl = import.meta.env.VITE_API_URL;
const isLocalApiUrl = configuredApiUrl?.includes("localhost") || configuredApiUrl?.includes("127.0.0.1");
const getApiBaseUrl = () => {
    if (import.meta.env.DEV) {
        return configuredApiUrl || "http://localhost:5000/api";
    }
    if (!isLocalApiUrl && configuredApiUrl) {
        return configuredApiUrl;
    }
    return import.meta.env.VITE_API_URL_PROD || "/api";
};
const api = axios.create({
    baseURL: getApiBaseUrl(),
});
// Request interceptor to attach JWT token
api.interceptors.request.use((config) => {
    const token = localStorage.getItem("token");
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
}, (error) => {
    return Promise.reject(error);
});
// Response interceptor to handle expired/invalid tokens globally
api.interceptors.response.use((response) => response, (error) => {
    if (error.response?.status === 401) {
        // Token is invalid or expired — clear auth state completely
        localStorage.removeItem("token");
        // Only redirect if not already on login/register pages
        const path = window.location.pathname;
        if (path !== "/login" && path !== "/register" && path !== "/") {
            window.location.href = "/login";
        }
    }
    return Promise.reject(error);
});
export default api;
