import axios from "axios";
const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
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
