import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAppContext } from "../context/AppContext";
import { Utensils, LogOut, Menu, X, Sparkles, Sun, Moon } from "lucide-react";

export default function Navbar() {
  const { user, logout, theme, toggleTheme } = useAppContext();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const profileRoute = user?.role === "owner" ? "/owner/dashboard" : user?.role === "admin" ? "/admin/dashboard" : "/dashboard";
  const profileLabel = user?.role === "owner" ? "Owner Profile" : user?.role === "admin" ? "Admin Panel" : "My Profile";

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 glass-panel border-b border-white/10 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#FF6B35] to-[#D9A441] flex items-center justify-center text-black font-extrabold shadow-[0_0_20px_rgba(255,107,53,0.3)] group-hover:scale-105 transition-transform">
              <Utensils size={20} className="text-[#0B0B0B]" />
            </div>
            <div>
              <span className="font-display font-black text-2xl tracking-wider text-[#F5EBDD] group-hover:text-[#D9A441] transition-colors" style={{color: 'var(--text-primary)'}}>
                DINE
              </span>
              <span className="block text-[9px] tracking-[0.2em] uppercase font-sans font-semibold" style={{color: 'var(--text-secondary)'}}>
                Make Your Moment
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8 text-xs font-semibold uppercase tracking-widest" style={{color: 'var(--text-secondary)'}}>
            <Link
              to="/"
              className={`transition-colors hover:opacity-90 ${
                location.pathname === "/" ? "text-[#D9A441] border-b border-[#D9A441] pb-1" : ""
              }`}
              style={location.pathname !== "/" ? {color: 'var(--text-secondary)'} : {}}
            >
              Home
            </Link>
            <Link
              to="/search"
              className={`transition-colors hover:opacity-90 ${
                location.pathname === "/search" ? "text-[#D9A441] border-b border-[#D9A441] pb-1" : ""
              }`}
              style={location.pathname !== "/search" ? {color: 'var(--text-secondary)'} : {}}
            >
              Explore Restaurants
            </Link>
            <Link
              to="/search?vibe=date-night"
              className="hover:text-[#F5EBDD] transition-colors flex items-center gap-1.5 text-[#FF6B35]"
            >
              <Sparkles size={13} />
              Vibe Finder
            </Link>
            <Link
              to="/recommend"
              className={`transition-colors hover:opacity-90 flex items-center gap-1.5 ${
                location.pathname === "/recommend" ? "text-[#D9A441] border-b border-[#D9A441] pb-1" : ""
              }`}
              style={location.pathname !== "/recommend" ? {color: 'var(--text-secondary)'} : {}}
            >
              <Sparkles size={13} className="text-[#FF6B35]" />
              AI Picks
            </Link>
            {user && (
              <Link
                to={profileRoute}
                className={`transition-colors hover:opacity-90 ${
                  location.pathname === profileRoute ? "text-[#D9A441] border-b border-[#D9A441] pb-1" : ""
                }`}
                style={location.pathname !== profileRoute ? {color: 'var(--text-secondary)'} : {}}
              >
                {profileLabel}
              </Link>
            )}
          </nav>

          {/* User Auth / Theme Toggle / CTAs */}
          <div className="hidden md:flex items-center gap-4">
            {/* Light / Dark Mode Toggle */}
            <button
              onClick={toggleTheme}
              title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
              className="relative w-10 h-10 rounded-full border hover:border-[#D9A441] transition-all duration-300 cursor-pointer grid place-items-center"
              style={{
                background: "linear-gradient(135deg, rgba(217,164,65,0.18), rgba(255,107,53,0.10))",
                borderColor: "var(--border-mid)",
              }}
            >
              <span className="absolute inset-0 rounded-full pointer-events-none" style={{
                boxShadow: theme === "dark"
                  ? "inset 0 1px 0 rgba(255,255,255,0.12), 0 0 18px rgba(217,164,65,0.26)"
                  : "inset 0 1px 0 rgba(255,255,255,0.82), 0 4px 16px rgba(120,90,40,0.18)"
              }} />
              <span className="relative transition-transform duration-500 ease-out" style={{ transform: theme === "dark" ? "rotate(0deg) scale(1)" : "rotate(180deg) scale(0.95)" }}>
                {theme === "dark"
                  ? <Sun size={17} className="text-[#D9A441]" />
                  : <Moon size={17} style={{ color: "var(--accent-orange)" }} />}
              </span>
            </button>

            {user ? (
              <div className="flex items-center gap-3">
                <Link
                  to={profileRoute}
                  className="flex items-center gap-2.5 px-4 py-2 rounded-xl border hover:border-[#D9A441]/50 text-xs font-semibold transition-all"
                  style={{background:'var(--glass-pill-bg)', borderColor:'var(--border-soft)', color:'var(--text-primary)'}}
                >
                  <div className="w-6 h-6 rounded-full bg-[#D9A441] text-[#0B0B0B] flex items-center justify-center font-bold text-[10px]">
                    {user.name?.charAt(0).toUpperCase() || "U"}
                  </div>
                  <span>{user.name}</span>
                </Link>
                <button
                  onClick={logout}
                  title="Sign Out"
                  className="p-2 rounded-xl border hover:border-red-500/50 hover:text-red-400 transition-colors cursor-pointer"
                  style={{borderColor:'var(--border-soft)', color:'var(--text-secondary)'}}
                >
                  <LogOut size={16} />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3 text-xs font-bold uppercase tracking-wider">
                <Link
                  to="/login"
                  className="px-4 py-2 hover:text-[#D9A441] transition-colors"
                  style={{color:'var(--text-primary)'}}
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#FF6B35] to-[#D9A441] text-[#0B0B0B] hover:opacity-90 transition-all orange-glow"
                >
                  Register
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Right Controls: Theme Toggle & Hamburger */}
          <div className="flex items-center gap-2 md:hidden">
            <button
              onClick={toggleTheme}
              title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
              className="relative w-9 h-9 rounded-full border hover:border-[#D9A441] transition-all duration-300 cursor-pointer grid place-items-center"
              style={{
                background: "linear-gradient(135deg, rgba(217,164,65,0.18), rgba(255,107,53,0.10))",
                borderColor: "var(--border-mid)",
              }}
            >
              <span className="absolute inset-0 rounded-full pointer-events-none" style={{
                boxShadow: theme === "dark"
                  ? "inset 0 1px 0 rgba(255,255,255,0.12), 0 0 14px rgba(217,164,65,0.24)"
                  : "inset 0 1px 0 rgba(255,255,255,0.82), 0 3px 12px rgba(120,90,40,0.16)"
              }} />
              <span className="relative transition-transform duration-500 ease-out" style={{ transform: theme === "dark" ? "rotate(0deg) scale(1)" : "rotate(180deg) scale(0.95)" }}>
                {theme === "dark"
                  ? <Sun size={16} className="text-[#D9A441]" />
                  : <Moon size={16} style={{ color: "var(--accent-orange)" }} />}
              </span>
            </button>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 hover:text-[#D9A441] transition-colors"
              style={{color:'var(--text-primary)'}}
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden glass-panel border-t border-white/10 px-6 py-6 space-y-4 animate-fade-in">
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className="block text-sm font-semibold tracking-wider"
              style={{color:'var(--text-primary)'}}
            >
              Home
            </Link>
            <Link
              to="/search"
              onClick={() => setMobileMenuOpen(false)}
              className="block text-sm font-semibold tracking-wider"
              style={{color:'var(--text-primary)'}}
            >
              Explore Restaurants
            </Link>
            <Link
              to="/search?vibe=date-night"
              onClick={() => setMobileMenuOpen(false)}
              className="block text-sm font-semibold tracking-wider"
              style={{color:'var(--accent-orange)'}}
            >
              ✨ Choose Your Vibe
            </Link>
            <Link
              to="/recommend"
              onClick={() => setMobileMenuOpen(false)}
              className="block text-sm font-semibold tracking-wider"
              style={{color:'var(--accent-orange)'}}
            >
              ✨ AI Picks
            </Link>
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
                  style={{borderColor:'var(--border-mid)', color:'var(--text-primary)'}}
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
    </>
  );
}
