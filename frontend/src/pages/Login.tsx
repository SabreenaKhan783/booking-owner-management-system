import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAppContext } from "../context/AppContext";
import { Mail, Lock, Utensils, Eye, EyeOff } from "lucide-react";
import toast from "react-hot-toast";

export default function Login() {
  const { login, isAuthenticated, loading } = useAppContext();
  const navigate = useNavigate();
  const location = useLocation();

  // Capture the page the user was trying to reach before being redirected here
  const returnTo = (location.state as { returnTo?: string })?.returnTo || "";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Already logged in → skip this page
  useEffect(() => {
    if (!loading && isAuthenticated) {
      navigate(returnTo || "/dashboard", { replace: true });
    }
  }, [isAuthenticated, loading, navigate, returnTo]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      toast.error("Please enter your email/phone and password.");
      return;
    }
    setSubmitting(true);
    try {
      await login(email.trim(), password, returnTo || undefined);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-4 py-12"
      style={{ backgroundColor: "var(--bg-base)", color: "var(--text-primary)" }}
    >
      {/* Logo */}
      <Link to="/" className="flex items-center gap-3 mb-8 group">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#FF6B35] to-[#D9A441] flex items-center justify-center shadow-[0_0_20px_rgba(255,107,53,0.3)] group-hover:scale-105 transition-transform">
          <Utensils size={20} className="text-[#0B0B0B]" />
        </div>
        <span className="font-display font-black text-2xl tracking-wider text-[#F5EBDD]">DINE</span>
      </Link>

      <div
        className="w-full max-w-md rounded-2xl border border-white/10 p-8 shadow-2xl space-y-6"
        style={{ backgroundColor: "var(--bg-elevated)" }}
      >
        {/* Header */}
        <div className="text-center space-y-1">
          <h1 className="font-display font-bold text-2xl text-[#F5EBDD]">Sign In to DINE</h1>
          <p className="text-xs text-[#A8A29E]">
            {returnTo
              ? "Sign in to continue with your reservation."
              : "Access your reservations and manage your dining experience."}
          </p>
        </div>

        {/* Return-to banner */}
        {returnTo && (
          <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-[#D9A441]/10 border border-[#D9A441]/30 text-xs text-[#D9A441]">
            <span className="font-bold">🔒</span>
            <span>You'll be redirected back to complete your booking after signing in.</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {/* Email */}
          <div className="space-y-1">
            <label className="block text-[10px] font-bold uppercase tracking-widest text-[#A8A29E]">
              Email or Phone Number
            </label>
            <div className="relative">
              <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A8A29E]" />
              <input
                type="text"
                required
                autoComplete="username"
                autoFocus
                inputMode="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@domain.com or +1 555 000 0000"
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 text-xs text-[#F5EBDD] placeholder-[#A8A29E]/50 focus:outline-none focus:border-[#D9A441] transition-colors"
              />
            </div>
          </div>

          {/* Password */}
          <div className="space-y-1">
            <label className="block text-[10px] font-bold uppercase tracking-widest text-[#A8A29E]">
              Password
            </label>
            <div className="relative">
              <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A8A29E]" />
              <input
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-10 py-3 rounded-xl bg-white/5 border border-white/10 text-xs text-[#F5EBDD] placeholder-[#A8A29E]/50 focus:outline-none focus:border-[#D9A441] transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A8A29E] hover:text-[#F5EBDD]"
                tabIndex={-1}
              >
                {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 mt-2 rounded-xl bg-gradient-to-r from-[#FF6B35] to-[#D9A441] text-[#0B0B0B] font-bold text-xs uppercase tracking-widest hover:opacity-95 transition-all shadow-[0_0_20px_rgba(255,107,53,0.3)] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting ? "Signing In..." : "Sign In"}
          </button>
        </form>

        {/* Register link */}
        <p className="text-center text-xs text-[#A8A29E]">
          Don't have an account?{" "}
          <Link
            to="/register"
            state={returnTo ? { returnTo } : undefined}
            className="text-[#D9A441] font-bold hover:underline"
          >
            Create one here
          </Link>
        </p>
      </div>

      {/* Back to home */}
      <Link to="/" className="mt-6 text-xs text-[#A8A29E] hover:text-[#F5EBDD] transition-colors">
        ← Back to Home
      </Link>
    </div>
  );
}
