/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { createContext, useContext, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../lib/api";
import toast from "react-hot-toast";

interface UserType {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  role: "user" | "admin" | "owner";
}

interface AppContextType {
  user: UserType | null;
  token: string | null;
  loading: boolean;
  isAuthenticated: boolean;
  theme: "dark" | "light";
  toggleTheme: () => void;
  /** Logs the user in. returnTo overrides the default role-based redirect. */
  login: (email: string, password: string, returnTo?: string) => Promise<boolean>;
  /** Registers a new user. Does NOT log in — user must visit /login after. */
  register: (
    name: string,
    email: string,
    password: string,
    confirmPassword: string,
    phone?: string,
    role?: string
  ) => Promise<boolean>;
  logout: () => void;
  updateUser: (user: UserType) => void;
}

const AppContext = createContext<AppContextType | null>(null);

interface Props {
  children: React.ReactNode;
}

export const AppContextProvider = ({ children }: Props) => {
  const [user, setUser] = useState<UserType | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem("token"));
  const [loading, setLoading] = useState<boolean>(true);
  const [theme, setTheme] = useState<"dark" | "light">(
    (localStorage.getItem("dine_theme") as "dark" | "light") || "dark"
  );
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
  const login = async (
    email: string,
    password: string,
    returnTo?: string
  ): Promise<boolean> => {
    try {
      setLoading(true);
      const res = await api.post("/auth/login", { identifier: email, password });
      const { token: userToken, _id, name, phone, role, email: userEmail } = res.data;

      if (!userToken) {
        toast.error("Login failed: no session token received.");
        return false;
      }

      localStorage.setItem("token", userToken);
      setToken(userToken);
      setUser({ _id, name, email: userEmail, phone, role });
      toast.success(`Welcome back, ${name}!`);

      // Navigate: explicit returnTo takes priority, then role-based default
      if (returnTo && returnTo !== "/login" && returnTo !== "/register") {
        navigate(returnTo);
      } else if (role === "owner") {
        navigate("/owner/dashboard");
      } else if (role === "admin") {
        navigate("/admin/dashboard");
      } else {
        navigate("/dashboard");
      }

      return true;
    } catch (error: any) {
      const msg = error?.response?.data?.message || "Invalid email or password.";
      toast.error(msg);
      return false;
    } finally {
      setLoading(false);
    }
  };

  /**
   * Register a new account. Does NOT set token or user state.
   * Returns true on success — caller should redirect to /login.
   */
  const register = async (
    name: string,
    email: string,
    password: string,
    confirmPassword: string,
    phone?: string,
    role?: string
  ): Promise<boolean> => {
    try {
      setLoading(true);
      await api.post("/auth/register", {
        name,
        email,
        password,
        confirmPassword,
        phone,
        role,
      });
      // No token saved, no user state set — user must log in explicitly
      return true;
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Registration failed. Please try again.");
      return false;
    } finally {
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

  const updateUser = (updated: UserType) => setUser(updated);

  // On mount: rehydrate user from stored token via /auth/me
  useEffect(() => {
    const loadUser = async () => {
      if (token) {
        try {
          const res = await api.get("/auth/me");
          setUser(res.data);
        } catch {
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

  const value: AppContextType = {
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

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useAppContext must be used within AppContextProvider");
  }
  return context;
};
