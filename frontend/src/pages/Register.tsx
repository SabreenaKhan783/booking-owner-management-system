import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAppContext } from "../context/AppContext";
import { User, Mail, Lock, Phone, Utensils, Eye, EyeOff } from "lucide-react";
import toast from "react-hot-toast";

export default function Register() {
  const { register, isAuthenticated, loading } = useAppContext();
  const navigate = useNavigate();
  const location = useLocation();

  // Preserve where the user wanted to go (e.g. a booking page) through register → login
  const returnTo = (location.state as { returnTo?: string })?.returnTo || "";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState<"user" | "owner">("user");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Already logged in → go to dashboard
  useEffect(() => {
    if (!loading && isAuthenticated) {
      navigate("/dashboard", { replace: true });
    }
  }, [isAuthenticated, loading, navigate]);

  const validate = (): string | null => {
    if (!name.trim() || name.trim().length < 2) return "Full name must be at least 2 characters.";
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) return "Please enter a valid email address.";
    if (phone.trim() && phone.trim().replace(/\s+/g, "").length < 6) return "Phone number must be at least 6 digits.";
    if (password.length < 6) return "Password must be at least 6 characters.";
    if (password !== confirmPassword) return "Passwords do not match.";
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const err = validate();
    if (err) {
      toast.error(err);
      return;
    }
    setSubmitting(true);
    try {
      const ok = await register(
        name.trim(),
        email.trim().toLowerCase(),
        password,
        confirmPassword,
        phone.trim() || undefined,
        role
      );
      if (ok) {
        toast.success("Account created! Please sign in to continue.");
        navigate("/login", { replace: true, state: returnTo ? { returnTo } : undefined });
      }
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

      <div className="w-full max-w-md rounded-2xl border border-white/10 p-8 shadow-2xl space-y-6"
        style={{ backgroundColor: "var(--bg-elevated)" }}>

        {/* Header */}
        <div className="text-center space-y-1">
          <h1 className="font-display font-bold text-2xl text-[#F5EBDD]">Create Your Account</h1>
          <p className="text-xs text-[#A8A29E]">
            Join DINE to book tables, unlock VIP perks, and manage your dining history.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {/* Full Name */}
          <div className="space-y-1">
            <label className="block text-[10px] font-bold uppercase tracking-widest text-[#A8A29E]">
              Full Name <span className="text-[#FF6B35]">*</span>
            </label>
            <div className="relative">
              <User size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A8A29E]" />
              <input
                type="text"
                required
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Alex Johnson"
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 text-xs text-[#F5EBDD] placeholder-[#A8A29E]/50 focus:outline-none focus:border-[#D9A441] transition-colors"
              />
            </div>
          </div>

          {/* Email */}
          <div className="space-y-1">
            <label className="block text-[10px] font-bold uppercase tracking-widest text-[#A8A29E]">
              Email Address <span className="text-[#FF6B35]">*</span>
            </label>
            <div className="relative">
              <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A8A29E]" />
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@domain.com"
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 text-xs text-[#F5EBDD] placeholder-[#A8A29E]/50 focus:outline-none focus:border-[#D9A441] transition-colors"
              />
            </div>
          </div>

          {/* Phone */}
          <div className="space-y-1">
            <label className="block text-[10px] font-bold uppercase tracking-widest text-[#A8A29E]">
              Phone Number <span className="text-[#A8A29E]/60">(optional)</span>
            </label>
            <div className="relative">
              <Phone size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A8A29E]" />
              <input
                type="tel"
                autoComplete="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 555 000 0000"
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 text-xs text-[#F5EBDD] placeholder-[#A8A29E]/50 focus:outline-none focus:border-[#D9A441] transition-colors"
              />
            </div>
          </div>

          {/* Account Type */}
          <div className="space-y-1">
            <label className="block text-[10px] font-bold uppercase tracking-widest text-[#A8A29E]">Account Type</label>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => setRole("user")}
                className={`py-2.5 rounded-xl border text-center font-semibold transition-all ${
                  role === "user"
                    ? "border-[#D9A441] bg-[#D9A441]/10 text-[#D9A441]"
                    : "border-white/10 text-[#A8A29E] hover:border-white/20"
                }`}
              >
                Diner / Guest
              </button>
              <button
                type="button"
                onClick={() => setRole("owner")}
                className={`py-2.5 rounded-xl border text-center font-semibold transition-all ${
                  role === "owner"
                    ? "border-[#FF6B35] bg-[#FF6B35]/10 text-[#FF6B35]"
                    : "border-white/10 text-[#A8A29E] hover:border-white/20"
                }`}
              >
                Restaurant Owner
              </button>
            </div>
          </div>

          {/* Password */}
          <div className="space-y-1">
            <label className="block text-[10px] font-bold uppercase tracking-widest text-[#A8A29E]">
              Password <span className="text-[#FF6B35]">*</span>
            </label>
            <div className="relative">
              <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A8A29E]" />
              <input
                type={showPassword ? "text" : "password"}
                required
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min. 6 characters"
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

          {/* Confirm Password */}
          <div className="space-y-1">
            <label className="block text-[10px] font-bold uppercase tracking-widest text-[#A8A29E]">
              Confirm Password <span className="text-[#FF6B35]">*</span>
            </label>
            <div className="relative">
              <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A8A29E]" />
              <input
                type={showConfirm ? "text" : "password"}
                required
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repeat your password"
                className={`w-full pl-10 pr-10 py-3 rounded-xl bg-white/5 border text-xs text-[#F5EBDD] placeholder-[#A8A29E]/50 focus:outline-none transition-colors ${
                  confirmPassword && confirmPassword !== password
                    ? "border-red-500/60 focus:border-red-500"
                    : "border-white/10 focus:border-[#D9A441]"
                }`}
              />
              <button
                type="button"
                onClick={() => setShowConfirm((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A8A29E] hover:text-[#F5EBDD]"
                tabIndex={-1}
              >
                {showConfirm ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
            {confirmPassword && confirmPassword !== password && (
              <p className="text-[10px] text-red-400 mt-1">Passwords do not match.</p>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 mt-2 rounded-xl bg-gradient-to-r from-[#FF6B35] to-[#D9A441] text-[#0B0B0B] font-bold text-xs uppercase tracking-widest hover:opacity-95 transition-all shadow-[0_0_20px_rgba(255,107,53,0.3)] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting ? "Creating Account..." : "Create Account"}
          </button>
        </form>

        {/* Redirect to login */}
        <p className="text-center text-xs text-[#A8A29E]">
          Already have an account?{" "}
          <Link to="/login" className="text-[#D9A441] font-bold hover:underline">
            Sign in here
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
