import { Link } from "react-router-dom";
import { Utensils, Share2, Globe, Heart } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-white/10 pt-16 pb-12 relative overflow-hidden" style={{backgroundColor:'var(--bg-elevated)', color:'var(--text-secondary)'}}>
      {/* Glow Backdrop Effects */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-[#FF6B35]/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-[#D9A441]/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-12 relative z-10">
        {/* Brand Column */}
        <div className="space-y-4 md:col-span-1">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#FF6B35] to-[#D9A441] flex items-center justify-center text-black font-extrabold shadow-[0_0_15px_rgba(255,107,53,0.3)]">
              <Utensils size={18} className="text-[#0B0B0B]" />
            </div>
            <span className="font-display font-black text-2xl tracking-wider" style={{color:'var(--text-primary)'}}>DINE</span>
          </Link>
          <p className="text-xs text-[#A8A29E] leading-relaxed font-light">
            Find Your Table. Make Your Moment. Discover premier dining destinations, preview live interactive floor plans, and reserve your perfect table in seconds.
          </p>
          <div className="flex items-center gap-3 pt-2" style={{color:'var(--text-primary)'}}>
            <a href="#" className="p-2 rounded-lg bg-white/5 border border-white/10 hover:border-[#D9A441] transition-colors"><Share2 size={14} /></a>
            <a href="#" className="p-2 rounded-lg bg-white/5 border border-white/10 hover:border-[#D9A441] transition-colors"><Globe size={14} /></a>
          </div>
        </div>

        {/* Quick Links */}
        <div className="space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-widest" style={{color:'var(--text-primary)'}}>Explore Dining</h4>
          <ul className="space-y-2.5 text-xs">
            <li><Link to="/search" className="hover:text-[#D9A441] transition-colors">All Restaurants</Link></li>
            <li><Link to="/search?vibe=date-night" className="hover:text-[#D9A441] transition-colors">Date Night Venues</Link></li>
            <li><Link to="/search?vibe=rooftop" className="hover:text-[#D9A441] transition-colors">Rooftop & Views</Link></li>
            <li><Link to="/search?cuisine=French" className="hover:text-[#D9A441] transition-colors">French Fine Dining</Link></li>
            <li><Link to="/search?cuisine=Pakistani" className="hover:text-[#D9A441] transition-colors">Royal Pakistani BBQ</Link></li>
          </ul>
        </div>

        {/* Platform & Support */}
        <div className="space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-widest" style={{color:'var(--text-primary)'}}>Platform Services</h4>
          <ul className="space-y-2.5 text-xs">
            <li><Link to="/dashboard" className="hover:text-[#D9A441] transition-colors">Manage Booking</Link></li>
            <li><a href="#how-it-works" className="hover:text-[#D9A441] transition-colors">How Table Booking Works</a></li>
            <li><a href="#" className="hover:text-[#D9A441] transition-colors">For Restaurant Partners</a></li>
            <li><a href="#" className="hover:text-[#D9A441] transition-colors">VIP Concierge Service</a></li>
            <li><a href="#" className="hover:text-[#D9A441] transition-colors">Privacy Policy & Terms</a></li>
          </ul>
        </div>

        {/* Newsletter & Contact */}
        <div className="space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-widest" style={{color:'var(--text-primary)'}}>Stay Inspired</h4>
          <p className="text-xs text-[#A8A29E]">Get exclusive table openings and seasonal tasting menu invites.</p>
          <form onSubmit={(e) => e.preventDefault()} className="space-y-2">
            <input
              type="email"
              placeholder="Enter your email"
              className="w-full px-3.5 py-2.5 rounded-xl border text-xs focus:outline-none focus:border-[#D9A441]"
              style={{backgroundColor:'var(--bg-card)', borderColor:'var(--border-soft)', color:'var(--text-primary)'}}
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#D9A441] text-[#0B0B0B] font-bold text-xs uppercase tracking-wider hover:bg-[#FF6B35] transition-colors cursor-pointer"
            >
              Subscribe
            </button>
          </form>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 mt-12 pt-6 border-t border-white/10 flex flex-col md:flex-row justify-between items-center text-[11px] text-[#A8A29E]">
        <p>© {new Date().getFullYear()} DINE Reservations Inc. All rights reserved.</p>
        <p className="flex items-center gap-1 mt-2 md:mt-0">
          Crafted with <Heart size={12} className="text-[#FF6B35]" /> for exceptional dining moments.
        </p>
      </div>
    </footer>
  );
}
