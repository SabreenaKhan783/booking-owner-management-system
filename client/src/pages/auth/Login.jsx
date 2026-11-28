import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAppContext } from "../../context/AppContext";
import { Mail, Lock, Utensils, Eye, EyeOff } from "lucide-react";
import toast from "react-hot-toast";
export default function Login() {
    const { login, isAuthenticated, loading, user } = useAppContext();
    const navigate = useNavigate();
    const location = useLocation();
    // Capture the page the user was trying to reach before being redirected here
    const returnTo = location.state?.returnTo || "";
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    // Already logged in → skip this page, land on the role's home
    const homeRoute = user?.role === "owner" ? "/owner/dashboard" : user?.role === "admin" ? "/admin/dashboard" : "/dashboard";
    useEffect(() => {
        if (!loading && isAuthenticated) {
            navigate(returnTo || homeRoute, { replace: true });
        }
    }, [isAuthenticated, loading, navigate, returnTo, homeRoute]);
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!email.trim() || !password) {
            toast.error("Please enter your email/phone and password.");
            return;
        }
        setSubmitting(true);
        try {
            await login(email.trim(), password, returnTo || undefined);
        }
        finally {
            setSubmitting(false);
        }
    };
    return (_jsxs("div", { className: "min-h-screen flex flex-col items-center justify-center px-4 py-12", style: { backgroundColor: "var(--bg-base)", color: "var(--text-primary)" }, children: [_jsxs(Link, { to: "/", className: "flex items-center gap-3 mb-8 group", children: [_jsx("div", { className: "w-10 h-10 rounded-xl bg-gradient-to-tr from-[#FF6B35] to-[#D9A441] flex items-center justify-center shadow-[0_0_20px_rgba(255,107,53,0.3)] group-hover:scale-105 transition-transform", children: _jsx(Utensils, { size: 20, className: "text-[#0B0B0B]" }) }), _jsx("span", { className: "font-display font-black text-2xl tracking-wider text-[#F5EBDD]", children: "FOODIES" })] }), _jsxs("div", { className: "w-full max-w-md rounded-2xl border border-white/10 p-8 shadow-2xl space-y-6", style: { backgroundColor: "var(--bg-elevated)" }, children: [_jsxs("div", { className: "text-center space-y-1", children: [_jsx("h1", { className: "font-display font-bold text-2xl text-[#F5EBDD]", children: "Sign In to FOODIES" }), _jsx("p", { className: "text-xs text-[#A8A29E]", children: returnTo
                                    ? "Sign in to continue with your reservation."
                                    : "Access your reservations and manage your dining experience." })] }), returnTo && (_jsxs("div", { className: "flex items-center gap-2 px-3 py-2.5 rounded-xl bg-[#D9A441]/10 border border-[#D9A441]/30 text-xs text-[#D9A441]", children: [_jsx("span", { className: "font-bold", children: "\uD83D\uDD12" }), _jsx("span", { children: "You'll be redirected back to complete your booking after signing in." })] })), _jsxs("form", { onSubmit: handleSubmit, className: "space-y-4", noValidate: true, children: [_jsxs("div", { className: "space-y-1", children: [_jsx("label", { className: "block text-[10px] font-bold uppercase tracking-widest text-[#A8A29E]", children: "Email or Phone Number" }), _jsxs("div", { className: "relative", children: [_jsx(Mail, { size: 15, className: "absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A8A29E]" }), _jsx("input", { type: "text", required: true, autoComplete: "username", autoFocus: true, inputMode: "email", value: email, onChange: (e) => setEmail(e.target.value), placeholder: "name@domain.com or +1 555 000 0000", className: "w-full pl-10 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 text-xs text-[#F5EBDD] placeholder-[#A8A29E]/50 focus:outline-none focus:border-[#D9A441] transition-colors" })] })] }), _jsxs("div", { className: "space-y-1", children: [_jsx("label", { className: "block text-[10px] font-bold uppercase tracking-widest text-[#A8A29E]", children: "Password" }), _jsxs("div", { className: "relative", children: [_jsx(Lock, { size: 15, className: "absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A8A29E]" }), _jsx("input", { type: showPassword ? "text" : "password", required: true, autoComplete: "current-password", value: password, onChange: (e) => setPassword(e.target.value), placeholder: "\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022", className: "w-full pl-10 pr-10 py-3 rounded-xl bg-white/5 border border-white/10 text-xs text-[#F5EBDD] placeholder-[#A8A29E]/50 focus:outline-none focus:border-[#D9A441] transition-colors" }), _jsx("button", { type: "button", onClick: () => setShowPassword((v) => !v), className: "absolute right-3 top-1/2 -translate-y-1/2 text-[#A8A29E] hover:text-[#F5EBDD]", tabIndex: -1, children: showPassword ? _jsx(EyeOff, { size: 15 }) : _jsx(Eye, { size: 15 }) })] })] }), _jsx("button", { type: "submit", disabled: submitting, className: "w-full py-3.5 mt-2 rounded-xl bg-gradient-to-r from-[#FF6B35] to-[#D9A441] text-[#0B0B0B] font-bold text-xs uppercase tracking-widest hover:opacity-95 transition-all shadow-[0_0_20px_rgba(255,107,53,0.3)] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed", children: submitting ? "Signing In..." : "Sign In" })] }), _jsxs("p", { className: "text-center text-xs text-[#A8A29E]", children: ["Don't have an account?", " ", _jsx(Link, { to: "/register", state: returnTo ? { returnTo } : undefined, className: "text-[#D9A441] font-bold hover:underline", children: "Create one here" })] })] }), _jsx(Link, { to: "/", className: "mt-6 text-xs text-[#A8A29E] hover:text-[#F5EBDD] transition-colors", children: "\u2190 Back to Home" })] }));
}
