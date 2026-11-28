import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAppContext } from "../../context/AppContext";
import { User, Mail, Lock, Phone, Utensils, Eye, EyeOff, Camera } from "lucide-react";
import toast from "react-hot-toast";
export default function Register() {
    const { register, isAuthenticated, loading, user } = useAppContext();
    const navigate = useNavigate();
    const location = useLocation();
    // Preserve where the user wanted to go (e.g. a booking page) through register → login
    const returnTo = location.state?.returnTo || "";
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [phone, setPhone] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [role, setRole] = useState("user");
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [avatarFile, setAvatarFile] = useState(null);
    const [avatarPreview, setAvatarPreview] = useState("");
    const [submitting, setSubmitting] = useState(false);
    // Already logged in → go to the role's home
    const homeRoute = user?.role === "owner" ? "/owner/dashboard" : user?.role === "admin" ? "/admin/dashboard" : "/dashboard";
    useEffect(() => {
        if (!loading && isAuthenticated) {
            navigate(homeRoute, { replace: true });
        }
    }, [isAuthenticated, loading, navigate, homeRoute]);
    const validate = () => {
        if (!name.trim() || name.trim().length < 2)
            return "Full name must be at least 2 characters.";
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email.trim()))
            return "Please enter a valid email address.";
        if (phone.trim() && phone.trim().replace(/\s+/g, "").length < 6)
            return "Phone number must be at least 6 digits.";
        if (password.length < 6)
            return "Password must be at least 6 characters.";
        if (password !== confirmPassword)
            return "Passwords do not match.";
        return null;
    };
    const handleSubmit = async (e) => {
        e.preventDefault();
        const err = validate();
        if (err) {
            toast.error(err);
            return;
        }
        setSubmitting(true);
        try {
            const ok = await register(name.trim(), email.trim().toLowerCase(), password, confirmPassword, phone.trim() || undefined, role, avatarFile);
            if (ok) {
                toast.success("Account created! Please sign in to continue.");
                navigate("/login", { replace: true, state: returnTo ? { returnTo } : undefined });
            }
        }
        finally {
            setSubmitting(false);
        }
    };
    return (_jsxs("div", { className: "min-h-screen flex flex-col items-center justify-center px-4 py-12", style: { backgroundColor: "var(--bg-base)", color: "var(--text-primary)" }, children: [_jsxs(Link, { to: "/", className: "flex items-center gap-3 mb-8 group", children: [_jsx("div", { className: "w-10 h-10 rounded-xl bg-gradient-to-tr from-[#FF6B35] to-[#D9A441] flex items-center justify-center shadow-[0_0_20px_rgba(255,107,53,0.3)] group-hover:scale-105 transition-transform", children: _jsx(Utensils, { size: 20, className: "text-[#0B0B0B]" }) }), _jsx("span", { className: "font-display font-black text-2xl tracking-wider text-[#F5EBDD]", children: "FOODIES" })] }), _jsxs("div", { className: "w-full max-w-md rounded-2xl border border-white/10 p-8 shadow-2xl space-y-6", style: { backgroundColor: "var(--bg-elevated)" }, children: [_jsxs("div", { className: "text-center space-y-1", children: [_jsx("h1", { className: "font-display font-bold text-2xl text-[#F5EBDD]", children: "Create Your Account" }), _jsx("p", { className: "text-xs text-[#A8A29E]", children: "Join FOODIES to book tables, unlock VIP perks, and manage your dining history." })] }), _jsxs("form", { onSubmit: handleSubmit, className: "space-y-4", noValidate: true, children: [_jsxs("div", { className: "space-y-1", children: [_jsxs("label", { className: "block text-[10px] font-bold uppercase tracking-widest text-[#A8A29E]", children: ["Full Name ", _jsx("span", { className: "text-[#FF6B35]", children: "*" })] }), _jsxs("div", { className: "relative", children: [_jsx(User, { size: 15, className: "absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A8A29E]" }), _jsx("input", { type: "text", required: true, autoComplete: "name", value: name, onChange: (e) => setName(e.target.value), placeholder: "e.g. Alex Johnson", className: "w-full pl-10 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 text-xs text-[#F5EBDD] placeholder-[#A8A29E]/50 focus:outline-none focus:border-[#D9A441] transition-colors" })] })] }), _jsxs("div", { className: "space-y-1", children: [_jsxs("label", { className: "block text-[10px] font-bold uppercase tracking-widest text-[#A8A29E]", children: ["Email Address ", _jsx("span", { className: "text-[#FF6B35]", children: "*" })] }), _jsxs("div", { className: "relative", children: [_jsx(Mail, { size: 15, className: "absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A8A29E]" }), _jsx("input", { type: "email", required: true, autoComplete: "email", value: email, onChange: (e) => setEmail(e.target.value), placeholder: "name@domain.com", className: "w-full pl-10 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 text-xs text-[#F5EBDD] placeholder-[#A8A29E]/50 focus:outline-none focus:border-[#D9A441] transition-colors" })] })] }), _jsxs("div", { className: "space-y-1", children: [_jsxs("label", { className: "block text-[10px] font-bold uppercase tracking-widest text-[#A8A29E]", children: ["Phone Number ", _jsx("span", { className: "text-[#A8A29E]/60", children: "(optional)" })] }), _jsxs("div", { className: "relative", children: [_jsx(Phone, { size: 15, className: "absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A8A29E]" }), _jsx("input", { type: "tel", autoComplete: "tel", value: phone, onChange: (e) => setPhone(e.target.value), placeholder: "+1 555 000 0000", className: "w-full pl-10 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 text-xs text-[#F5EBDD] placeholder-[#A8A29E]/50 focus:outline-none focus:border-[#D9A441] transition-colors" })] })] }), _jsxs("div", { className: "space-y-1", children: [_jsx("label", { className: "block text-[10px] font-bold uppercase tracking-widest text-[#A8A29E]", children: "Profile Photo (optional)" }), _jsxs("label", { className: "flex items-center gap-4 p-3 rounded-xl border border-dashed border-white/15 hover:border-[#D9A441]/60 transition-colors cursor-pointer", children: [avatarPreview ? (_jsx("img", { src: avatarPreview, alt: "Avatar preview", className: "w-12 h-12 rounded-full object-cover border border-[#D9A441]/40" })) : (_jsx("div", { className: "w-12 h-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center", children: _jsx(Camera, { size: 18, className: "text-[#A8A29E]" }) })), _jsxs("div", { className: "min-w-0", children: [_jsx("p", { className: "text-xs font-semibold text-[#F5EBDD] truncate", children: avatarFile ? avatarFile.name : "Tap to upload a photo" }), _jsx("p", { className: "text-[10px] text-[#A8A29E]", children: "JPG/PNG up to 2MB — shown on your profile" })] }), _jsx("input", { type: "file", accept: "image/*", className: "hidden", onChange: (e) => { const f = e.target.files?.[0]; if (f) { if (f.size > 5 * 1024 * 1024) { toast.error("Image must be under 5MB"); return; } setAvatarFile(f); setAvatarPreview(URL.createObjectURL(f)); } } })] })] }), _jsxs("div", { className: "space-y-1", children: [_jsx("label", { className: "block text-[10px] font-bold uppercase tracking-widest text-[#A8A29E]", children: "Account Type" }), _jsxs("div", { className: "grid grid-cols-2 gap-2 text-xs", children: [_jsx("button", { type: "button", onClick: () => setRole("user"), className: `py-2.5 rounded-xl border text-center font-semibold transition-all ${role === "user"
                                                    ? "border-[#D9A441] bg-[#D9A441]/10 text-[#D9A441]"
                                                    : "border-white/10 text-[#A8A29E] hover:border-white/20"}`, children: "Diner / Guest" }), _jsx("button", { type: "button", onClick: () => setRole("owner"), className: `py-2.5 rounded-xl border text-center font-semibold transition-all ${role === "owner"
                                                    ? "border-[#FF6B35] bg-[#FF6B35]/10 text-[#FF6B35]"
                                                    : "border-white/10 text-[#A8A29E] hover:border-white/20"}`, children: "Restaurant Owner" })] })] }), _jsxs("div", { className: "space-y-1", children: [_jsxs("label", { className: "block text-[10px] font-bold uppercase tracking-widest text-[#A8A29E]", children: ["Password ", _jsx("span", { className: "text-[#FF6B35]", children: "*" })] }), _jsxs("div", { className: "relative", children: [_jsx(Lock, { size: 15, className: "absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A8A29E]" }), _jsx("input", { type: showPassword ? "text" : "password", required: true, autoComplete: "new-password", value: password, onChange: (e) => setPassword(e.target.value), placeholder: "Min. 6 characters", className: "w-full pl-10 pr-10 py-3 rounded-xl bg-white/5 border border-white/10 text-xs text-[#F5EBDD] placeholder-[#A8A29E]/50 focus:outline-none focus:border-[#D9A441] transition-colors" }), _jsx("button", { type: "button", onClick: () => setShowPassword((v) => !v), className: "absolute right-3 top-1/2 -translate-y-1/2 text-[#A8A29E] hover:text-[#F5EBDD]", tabIndex: -1, children: showPassword ? _jsx(EyeOff, { size: 15 }) : _jsx(Eye, { size: 15 }) })] })] }), _jsxs("div", { className: "space-y-1", children: [_jsxs("label", { className: "block text-[10px] font-bold uppercase tracking-widest text-[#A8A29E]", children: ["Confirm Password ", _jsx("span", { className: "text-[#FF6B35]", children: "*" })] }), _jsxs("div", { className: "relative", children: [_jsx(Lock, { size: 15, className: "absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A8A29E]" }), _jsx("input", { type: showConfirm ? "text" : "password", required: true, autoComplete: "new-password", value: confirmPassword, onChange: (e) => setConfirmPassword(e.target.value), placeholder: "Repeat your password", className: `w-full pl-10 pr-10 py-3 rounded-xl bg-white/5 border text-xs text-[#F5EBDD] placeholder-[#A8A29E]/50 focus:outline-none transition-colors ${confirmPassword && confirmPassword !== password
                                                    ? "border-red-500/60 focus:border-red-500"
                                                    : "border-white/10 focus:border-[#D9A441]"}` }), _jsx("button", { type: "button", onClick: () => setShowConfirm((v) => !v), className: "absolute right-3 top-1/2 -translate-y-1/2 text-[#A8A29E] hover:text-[#F5EBDD]", tabIndex: -1, children: showConfirm ? _jsx(EyeOff, { size: 15 }) : _jsx(Eye, { size: 15 }) })] }), confirmPassword && confirmPassword !== password && (_jsx("p", { className: "text-[10px] text-red-400 mt-1", children: "Passwords do not match." }))] }), _jsx("button", { type: "submit", disabled: submitting, className: "w-full py-3.5 mt-2 rounded-xl bg-gradient-to-r from-[#FF6B35] to-[#D9A441] text-[#0B0B0B] font-bold text-xs uppercase tracking-widest hover:opacity-95 transition-all shadow-[0_0_20px_rgba(255,107,53,0.3)] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed", children: submitting ? "Creating Account..." : "Create Account" })] }), _jsxs("p", { className: "text-center text-xs text-[#A8A29E]", children: ["Already have an account?", " ", _jsx(Link, { to: "/login", className: "text-[#D9A441] font-bold hover:underline", children: "Sign in here" })] })] }), _jsx(Link, { to: "/", className: "mt-6 text-xs text-[#A8A29E] hover:text-[#F5EBDD] transition-colors", children: "\u2190 Back to Home" })] }));
}
