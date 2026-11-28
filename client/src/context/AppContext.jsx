import { jsx as _jsx } from "react/jsx-runtime";
import { createContext, useContext, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../lib/api";
import toast from "react-hot-toast";
const AppContext = createContext(null);
export const AppContextProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(localStorage.getItem("token"));
    const [loading, setLoading] = useState(true);
    const [theme, setTheme] = useState(localStorage.getItem("dine_theme") || "dark");
    const navigate = useNavigate();
    // Apply theme class
    useEffect(() => {
        document.documentElement.classList.toggle("light", theme === "light");
        localStorage.setItem("dine_theme", theme);
    }, [theme]);
    const toggleTheme = () => setTheme((prev) => (prev === "dark" ? "light" : "dark"));
    /**
     * Login. If returnTo is provided, redirects there after success.
     * Otherwise uses role-based default routing.
     */
    const login = async (email, password, returnTo) => {
        try {
            setLoading(true);
            const res = await api.post("/auth/login", { identifier: email, password });
            const { token: userToken, _id, name, phone, role, email: userEmail, avatar } = res.data;
            if (!userToken) {
                toast.error("Login failed: no session token received.");
                return false;
            }
            localStorage.setItem("token", userToken);
            setToken(userToken);
            setUser({ _id, name, email: userEmail, phone, role, avatar });
            toast.success(`Welcome back, ${name}!`);
            // Navigate: explicit returnTo takes priority, then role-based default
            if (returnTo && returnTo !== "/login" && returnTo !== "/register") {
                navigate(returnTo);
            }
            else if (role === "owner") {
                navigate("/owner/dashboard");
            }
            else if (role === "admin") {
                navigate("/admin/dashboard");
            }
            else {
                navigate("/dashboard");
            }
            return true;
        }
        catch (error) {
            const msg = error?.response?.data?.message || "Invalid email or password.";
            toast.error(msg);
            return false;
        }
        finally {
            setLoading(false);
        }
    };
    /**
     * Register a new account. Does NOT set token or user state.
     * Returns true on success — caller should redirect to /login.
     */
    const register = async (name, email, password, confirmPassword, phone, role, avatarFile) => {
        try {
            setLoading(true);
            if (avatarFile) {
                const formData = new FormData();
                formData.append("name", name);
                formData.append("email", email);
                formData.append("password", password);
                formData.append("confirmPassword", confirmPassword);
                if (phone)
                    formData.append("phone", phone);
                formData.append("role", role);
                formData.append("avatar", avatarFile);
                await api.post("/auth/register", formData);
            }
            else {
                await api.post("/auth/register", {
                    name,
                    email,
                    password,
                    confirmPassword,
                    phone,
                    role,
                });
            }
            // No token saved, no user state set — user must log in explicitly
            return true;
        }
        catch (error) {
            toast.error(error?.response?.data?.message || "Registration failed. Please try again.");
            return false;
        }
        finally {
            setLoading(false);
        }
    };
    const logout = () => {
        localStorage.removeItem("token");
        setToken(null);
        setUser(null);
        setLoading(false);
        navigate("/login");
    };
    const updateUser = (updated) => setUser(updated);
    // On mount: rehydrate user from stored token via /auth/me
    useEffect(() => {
        const loadUser = async () => {
            if (token) {
                try {
                    const res = await api.get("/auth/me");
                    setUser(res.data);
                }
                catch {
                    // Token is invalid or expired — clear it silently
                    localStorage.removeItem("token");
                    setToken(null);
                    setUser(null);
                }
            }
            setLoading(false);
        };
        loadUser();
    }, [token]);
    const value = {
        user,
        token,
        loading,
        isAuthenticated: !!user,
        theme,
        toggleTheme,
        login,
        register,
        logout,
        updateUser,
    };
    return _jsx(AppContext.Provider, { value: value, children: children });
};
export const useAppContext = () => {
    const context = useContext(AppContext);
    if (!context) {
        throw new Error("useAppContext must be used within AppContextProvider");
    }
    return context;
};
