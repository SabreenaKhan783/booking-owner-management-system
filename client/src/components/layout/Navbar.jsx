import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAppContext } from "../../context/AppContext";
import { Utensils, LogOut, Menu, X, Sparkles, Sun, Moon, LayoutDashboard, Store, Armchair, CalendarDays } from "lucide-react";

const customerLinks = [
    { to: "/", label: "Home" },
    { to: "/search", label: "Explore Restaurants" },
    { to: "/search?vibe=date-night", label: "Vibe Finder", icon: Sparkles, accent: true },
    { to: "/recommend", label: "AI Picks", icon: Sparkles, accent: true },
];

const ownerLinks = [
    { to: "/owner/dashboard", label: "Owner Dashboard", icon: LayoutDashboard },
    { to: "/owner/dashboard?tab=details", label: "My Restaurant", icon: Store },
    { to: "/owner/dashboard?tab=tables", label: "Tables", icon: Armchair },
    { to: "/owner/dashboard?tab=bookings", label: "Bookings", icon: CalendarDays },
];

function ThemeButton({ theme, toggleTheme, size = 17 }) {
    return (
        <button
            onClick={toggleTheme}
            title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
            className="relative w-9 h-9 rounded-full border hover:border-[#D9A441] transition-all duration-300 cursor-pointer grid place-items-center"
            style={{
                background: "linear-gradient(135deg, rgba(217,164,65,0.18), rgba(255,107,53,0.10))",
                borderColor: "var(--border-mid)",
            }}
        >
            <span
                className="absolute inset-0 rounded-full pointer-events-none"
                style={{
                    boxShadow:
                        theme === "dark"
                            ? "inset 0 1px 0 rgba(255,255,255,0.12), 0 0 18px rgba(217,164,65,0.26)"
                            : "inset 0 1px 0 rgba(255,255,255,0.82), 0 4px 16px rgba(120,90,40,0.18)",
                }}
            />
            <span
                className="relative transition-transform duration-500 ease-out"
                style={{ transform: theme === "dark" ? "rotate(0deg) scale(1)" : "rotate(180deg) scale(0.95)" }}
            >
                {theme === "dark" ? (
                    <Sun size={size} className="text-[#D9A441]" />
                ) : (
                    <Moon size={size} style={{ color: "var(--accent-orange)" }} />
                )}
            </span>
        </button>
    );
}

export default function Navbar() {
    const { user, logout, theme, toggleTheme } = useAppContext();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const location = useLocation();

    const role = user?.role;
    const isOwner = role === "owner";
    const isAdmin = role === "admin";
    const isCustomer = role === "user" || !user;

    const profileRoute = isOwner ? "/owner/dashboard" : isAdmin ? "/admin/dashboard" : "/dashboard";
    const profileLabel = isOwner ? "Owner Profile" : isAdmin ? "Admin Panel" : "My Profile";

    const navLinks = isOwner
        ? ownerLinks
        : isAdmin
          ? [{ to: "/admin/dashboard", label: "Admin Panel", icon: LayoutDashboard }]
          : customerLinks;

    const isActive = (to) => {
        const [path, query] = to.split("?");
        if (location.pathname !== path) return false;
        if (!query) return true;
        return location.search === `?${query}`;
    };

    return (
        <header className="fixed top-0 left-0 right-0 z-50 glass-panel border-b border-white/10 transition-all duration-300">
            <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
                <Link to={isOwner || isAdmin ? profileRoute : "/"} className="flex items-center gap-3 group">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#FF6B35] to-[#D9A441] flex items-center justify-center text-black font-extrabold shadow-[0_0_20px_rgba(255,107,53,0.3)] group-hover:scale-105 transition-transform">
                        <Utensils size={20} className="text-[#0B0B0B]" />
                    </div>
                    <div>
                        <span className="font-display font-black text-2xl tracking-wider text-[#F5EBDD] group-hover:text-[#D9A441] transition-colors" style={{ color: "var(--text-primary)" }}>
                            FOODIES
                        </span>
                        <span className="block text-[9px] tracking-[0.2em] uppercase font-sans font-semibold" style={{ color: "var(--text-secondary)" }}>
                            {isOwner ? "Owner Portal" : isAdmin ? "Admin Console" : "Make Your Moment"}
                        </span>
                    </div>
                </Link>

                <nav className="hidden md:flex items-center gap-8 text-xs font-semibold uppercase tracking-widest" style={{ color: "var(--text-secondary)" }}>
                    {navLinks.map(({ to, label, icon: Icon, accent }) => (
                        <Link
                            key={to}
                            to={to}
                            className={`transition-colors hover:opacity-90 flex items-center gap-1.5 ${
                                isActive(to) ? "text-[#D9A441] border-b border-[#D9A441] pb-1" : accent ? "text-[#FF6B35]" : ""
                            }`}
                            style={isActive(to) || accent ? {} : { color: "var(--text-secondary)" }}
                        >
                            {Icon && <Icon size={13} />}
                            {label}
                        </Link>
                    ))}
                    {isCustomer && user && (
                        <Link
                            to="/dashboard"
                            className={`transition-colors hover:opacity-90 ${isActive("/dashboard") ? "text-[#D9A441] border-b border-[#D9A441] pb-1" : ""}`}
                            style={isActive("/dashboard") ? {} : { color: "var(--text-secondary)" }}
                        >
                            My Bookings
                        </Link>
                    )}
                </nav>

                <div className="hidden md:flex items-center gap-3">
                    <ThemeButton theme={theme} toggleTheme={toggleTheme} />
                    {user ? (
                        <div className="flex items-center gap-3">
                            <Link
                                to={profileRoute}
                                className="flex items-center gap-2.5 px-4 py-2 rounded-xl border hover:border-[#D9A441]/50 text-xs font-semibold transition-all"
                                style={{ background: "var(--glass-pill-bg)", borderColor: "var(--border-soft)", color: "var(--text-primary)" }}
                            >
                                {user.avatar ? (
                                    <img src={user.avatar} alt={user.name} className="w-6 h-6 rounded-full object-cover border border-[#D9A441]/50" />
                                ) : (
                                    <div className="w-6 h-6 rounded-full bg-[#D9A441] text-[#0B0B0B] flex items-center justify-center font-bold text-[10px]">
                                        {user.name?.charAt(0).toUpperCase() || "U"}
                                    </div>
                                )}
                                <span>{user.name}</span>
                            </Link>
                            <button
                                onClick={logout}
                                title="Sign Out"
                                className="p-2 rounded-xl border hover:border-red-500/50 hover:text-red-400 transition-colors cursor-pointer"
                                style={{ borderColor: "var(--border-soft)", color: "var(--text-secondary)" }}
                            >
                                <LogOut size={16} />
                            </button>
                        </div>
                    ) : (
                        <div className="flex items-center gap-3 text-xs font-bold uppercase tracking-wider">
                            <Link to="/login" className="px-4 py-2 hover:text-[#D9A441] transition-colors" style={{ color: "var(--text-primary)" }}>
                                Sign In
                            </Link>
                            <Link to="/register" className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#FF6B35] to-[#D9A441] text-[#0B0B0B] hover:opacity-90 transition-all orange-glow">
                                Register
                            </Link>
                        </div>
                    )}
                </div>

                <div className="flex items-center gap-2 md:hidden">
                    <ThemeButton theme={theme} toggleTheme={toggleTheme} size={16} />
                    <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="p-2 hover:text-[#D9A441] transition-colors" style={{ color: "var(--text-primary)" }}>
                        {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
                    </button>
                </div>
            </div>

            {mobileMenuOpen && (
                <div className="md:hidden glass-panel border-t border-white/10 px-6 py-6 space-y-4 animate-fade-in">
                    {navLinks.map(({ to, label, icon: Icon, accent }) => (
                        <Link
                            key={to}
                            to={to}
                            onClick={() => setMobileMenuOpen(false)}
                            className="flex items-center gap-2 text-sm font-semibold tracking-wider"
                            style={{ color: accent ? "var(--accent-orange)" : "var(--text-primary)" }}
                        >
                            {Icon && <Icon size={15} />}
                            {label}
                        </Link>
                    ))}
                    {isCustomer && user && (
                        <Link
                            to="/dashboard"
                            onClick={() => setMobileMenuOpen(false)}
                            className="block text-sm font-semibold tracking-wider"
                            style={{ color: "var(--text-primary)" }}
                        >
                            My Bookings
                        </Link>
                    )}
                    {user ? (
                        <>
                            <Link
                                to={profileRoute}
                                onClick={() => setMobileMenuOpen(false)}
                                className="block text-sm font-semibold tracking-wider text-[#D9A441]"
                            >
                                {profileLabel}
                            </Link>
                            <button
                                onClick={() => {
                                    logout();
                                    setMobileMenuOpen(false);
                                }}
                                className="block text-xs font-semibold text-red-400 uppercase tracking-widest pt-2 cursor-pointer"
                            >
                                Sign Out
                            </button>
                        </>
                    ) : (
                        <div className="pt-4 border-t border-white/10 space-y-3">
                            <Link
                                to="/login"
                                onClick={() => setMobileMenuOpen(false)}
                                className="block w-full py-3 rounded-xl border text-center text-xs font-bold uppercase tracking-wider"
                                style={{ borderColor: "var(--border-mid)", color: "var(--text-primary)" }}
                            >
                                Sign In
                            </Link>
                            <Link
                                to="/register"
                                onClick={() => setMobileMenuOpen(false)}
                                className="block w-full py-3 rounded-xl bg-gradient-to-r from-[#FF6B35] to-[#D9A441] text-[#0B0B0B] text-center text-xs font-bold uppercase tracking-wider"
                            >
                                Register Account
                            </Link>
                        </div>
                    )}
                </div>
            )}
        </header>
    );
}
