import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import RestaurantCard from "../components/RestaurantCard";
import VibeSection from "../components/home/VibeSection";
import { getRestaurants } from "../services/restaurantService";
import type { RestaurantData } from "../services/restaurantService";
import { Search, MapPin, Calendar, Clock, Users, Sparkles, ChevronRight, Star } from "lucide-react";

export default function Home() {
  const navigate = useNavigate();
  const [restaurants, setRestaurants] = useState<RestaurantData[]>([]);

  // Search widget states
  const [searchQuery, setSearchQuery] = useState("");
  const [location, setLocation] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [time, setTime] = useState("19:00");
  const [guests, setGuests] = useState("2");

  useEffect(() => {
    (async () => {
      try {
        const data = await getRestaurants();
        setRestaurants(data);
      } catch (e) {
        console.error("Error loading restaurants:", e);
      }
    })();
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const queryParams = new URLSearchParams();
    if (searchQuery) queryParams.set("search", searchQuery);
    if (location) queryParams.set("location", location);
    if (date) queryParams.set("date", date);
    if (time) queryParams.set("time", time);
    if (guests) queryParams.set("guests", guests);
    navigate(`/search?${queryParams.toString()}`);
  };

  const cuisines = [
    { name: "Pakistani BBQ & Mandi", cuisineParam: "Pakistani", count: "4 Venues", img: "https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=400&auto=format&fit=crop" },
    { name: "Italian Trattoria", cuisineParam: "Italian", count: "2 Venues", img: "https://images.unsplash.com/photo-1537047902294-62a40c20a6ae?q=80&w=400&auto=format&fit=crop" },
    { name: "French Haute Cuisine", cuisineParam: "French", count: "2 Venues", img: "https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?q=80&w=400&auto=format&fit=crop" },
    { name: "Mughlai Heritage", cuisineParam: "Mughlai", count: "2 Venues", img: "https://images.unsplash.com/photo-1514933651103-005eec06c04b?q=80&w=400&auto=format&fit=crop" },
  ];

  const reviews = [
    { name: "Sophia Martinez", role: "Food & Wine Critic", text: "DINE completely transformed how we book high-end dinners. Selecting our exact window table in advance made our anniversary unforgettable.", rating: 5 },
    { name: "Alexander Vance", role: "Executive Producer", text: "The interactive floor map is brilliant. You know exactly what view and seating layout you are getting before stepping inside.", rating: 5 },
    { name: "Elena Rostova", role: "Lifestyle Curator", text: "Sleek, fast, and insanely reliable. Booking SkyRoofTop took less than 20 seconds. 10/10 experience.", rating: 5 }
  ];

  return (
    <div className="min-h-screen flex flex-col" style={{backgroundColor:'var(--bg-base)', color:'var(--text-primary)'}}>
      <Navbar />

      {/* Hero Section */}
      <section className="relative pt-32 pb-24 md:pt-44 md:pb-36 overflow-hidden">
        {/* Cinematic Backdrop Image */}
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=2000&auto=format&fit=crop"
            alt="Hero Background"
            className="w-full h-full object-cover brightness-30 scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0B0B0B]/80 via-[#0B0B0B]/90 to-[#0B0B0B]" />
        </div>

        {/* Ambient Glowing Orbs */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-[#FF6B35]/15 rounded-full blur-[140px] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-6 relative z-10 space-y-10 text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-pill border border-[#D9A441]/40 text-[#D9A441] text-xs font-bold uppercase tracking-widest animate-fade-in shadow-[0_0_20px_rgba(217,164,65,0.2)]">
            <Sparkles size={14} className="text-[#FF6B35]" />
            DINE — The Luxury Reservation Network
          </div>

          {/* Editorial Headline */}
          <div className="space-y-4 max-w-4xl mx-auto">
            <h1 className="font-display font-black text-4xl sm:text-6xl md:text-7xl tracking-tight leading-[1.1] text-[#F5EBDD]">
              Find Your Table. <br />
              <span className="gold-gradient-text">Make Your Moment.</span>
            </h1>
            <p className="text-sm sm:text-base md:text-lg text-[#A8A29E] font-light max-w-2xl mx-auto leading-relaxed">
              Discover exceptional restaurants, choose your perfect table layout, and reserve in seconds.
            </p>
          </div>

          {/* Prominent Search & Booking Widget */}
          <div className="max-w-5xl mx-auto glass-panel p-4 md:p-6 rounded-3xl border border-white/15 shadow-[0_30px_70px_rgba(0,0,0,0.8)] gold-border-glow">
            <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-center">
              {/* Search Keyword Input */}
              <div className="lg:col-span-3 space-y-1 text-left px-3 py-2 bg-white/5 rounded-2xl border border-white/10 focus-within:border-[#D9A441]">
                <label className="text-[10px] font-bold uppercase tracking-widest text-[#A8A29E] flex items-center gap-1">
                  <Search size={11} className="text-[#D9A441]" /> Restaurant or Cuisine
                </label>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="e.g. L'Artiste, French, Sushi"
                  className="w-full bg-transparent text-xs text-[#F5EBDD] placeholder-[#A8A29E]/50 focus:outline-none"
                />
              </div>

              {/* Location Input */}
              <div className="lg:col-span-2 space-y-1 text-left px-3 py-2 bg-white/5 rounded-2xl border border-white/10 focus-within:border-[#D9A441]">
                <label className="text-[10px] font-bold uppercase tracking-widest text-[#A8A29E] flex items-center gap-1">
                  <MapPin size={11} className="text-[#D9A441]" /> Location
                </label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Manhattan, NY"
                  className="w-full bg-transparent text-xs text-[#F5EBDD] placeholder-[#A8A29E]/50 focus:outline-none"
                />
              </div>

              {/* Date Input */}
              <div className="lg:col-span-2 space-y-1 text-left px-3 py-2 bg-white/5 rounded-2xl border border-white/10 focus-within:border-[#D9A441]">
                <label className="text-[10px] font-bold uppercase tracking-widest text-[#A8A29E] flex items-center gap-1">
                  <Calendar size={11} className="text-[#D9A441]" /> Date
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full bg-transparent text-xs text-[#F5EBDD] focus:outline-none"
                />
              </div>

              {/* Time Input */}
              <div className="lg:col-span-2 space-y-1 text-left px-3 py-2 bg-white/5 rounded-2xl border border-white/10 focus-within:border-[#D9A441]">
                <label className="text-[10px] font-bold uppercase tracking-widest text-[#A8A29E] flex items-center gap-1">
                  <Clock size={11} className="text-[#D9A441]" /> Time
                </label>
                <select
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="w-full bg-transparent text-xs text-[#F5EBDD] focus:outline-none cursor-pointer"
                >
                  <option value="17:00" className="bg-[#151515]">5:00 PM</option>
                  <option value="18:00" className="bg-[#151515]">6:00 PM</option>
                  <option value="19:00" className="bg-[#151515]">7:00 PM</option>
                  <option value="20:00" className="bg-[#151515]">8:00 PM</option>
                  <option value="21:00" className="bg-[#151515]">9:00 PM</option>
                </select>
              </div>

              {/* Guests Input */}
              <div className="lg:col-span-1 space-y-1 text-left px-3 py-2 bg-white/5 rounded-2xl border border-white/10 focus-within:border-[#D9A441]">
                <label className="text-[10px] font-bold uppercase tracking-widest text-[#A8A29E] flex items-center gap-1">
                  <Users size={11} className="text-[#D9A441]" /> Guests
                </label>
                <select
                  value={guests}
                  onChange={(e) => setGuests(e.target.value)}
                  className="w-full bg-transparent text-xs text-[#F5EBDD] focus:outline-none cursor-pointer"
                >
                  <option value="2" className="bg-[#151515]">2 Guests</option>
                  <option value="4" className="bg-[#151515]">4 Guests</option>
                  <option value="6" className="bg-[#151515]">6 Guests</option>
                  <option value="8" className="bg-[#151515]">8+ Guests</option>
                </select>
              </div>

              {/* Submit CTA */}
              <div className="lg:col-span-2 h-full">
                <button
                  type="submit"
                  className="w-full h-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-[#FF6B35] to-[#D9A441] text-[#0B0B0B] font-extrabold text-xs uppercase tracking-wider hover:opacity-95 transition-all orange-glow flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Search size={15} />
                  <span>Find Table</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* Trending Restaurants Section */}
      <section className="py-16 bg-[#151515]/60 border-y border-white/5">
        <div className="max-w-7xl mx-auto px-6 space-y-10">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b border-white/10 pb-6">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#D9A441]">Handpicked Destinations</span>
              <h2 className="font-display font-bold text-3xl text-[#F5EBDD]">Trending Restaurants</h2>
            </div>
            <button
              onClick={() => navigate("/search")}
              className="text-xs font-bold uppercase tracking-wider text-[#FF6B35] hover:text-[#D9A441] transition-colors flex items-center gap-1"
            >
              View All ({restaurants.length}) <ChevronRight size={14} />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {restaurants.slice(0, 3).map((restaurant) => (
              <RestaurantCard key={restaurant.id} restaurant={restaurant} />
            ))}
          </div>
        </div>
      </section>

      {/* Choose Your Vibe Interactive Section */}
      <VibeSection />

      {/* Explore By Cuisine */}
      <section className="py-20 bg-[#151515]/80">
        <div className="max-w-7xl mx-auto px-6 space-y-12">
          <div className="text-center space-y-2 max-w-xl mx-auto">
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#D9A441]">Culinary Journeys</span>
            <h2 className="font-display font-bold text-3xl md:text-4xl text-[#F5EBDD]">Explore by Cuisine</h2>
            <p className="text-xs text-[#A8A29E]">Savor world-class flavors crafted by celebrated master chefs.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {cuisines.map((c, idx) => (
              <div
                key={idx}
                onClick={() => navigate(`/search?cuisine=${encodeURIComponent(c.cuisineParam)}`)}
                className="group relative rounded-2xl overflow-hidden glass-card border border-white/10 h-48 p-5 flex flex-col justify-end transition-all duration-500 hover:-translate-y-1.5 cursor-pointer hover:border-[#D9A441]/50 shadow-xl"
              >
                <img
                  src={c.img}
                  alt={c.name}
                  className="absolute inset-0 w-full h-full object-cover brightness-60 group-hover:scale-110 group-hover:brightness-75 transition-all duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent" />
                <div className="relative z-10 space-y-0.5">
                  <h4 className="font-display font-bold text-sm text-[#F5EBDD] group-hover:text-[#D9A441] transition-colors leading-tight">
                    {c.name}
                  </h4>
                  <span className="text-[10px] text-[#A8A29E] font-medium">{c.count}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 bg-[#0B0B0B] relative">
        <div className="max-w-7xl mx-auto px-6 space-y-14">
          <div className="text-center space-y-3 max-w-xl mx-auto">
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#FF6B35]">Seamless Table Booking</span>
            <h2 className="font-display font-bold text-3xl md:text-4xl text-[#F5EBDD]">How DINE Works</h2>
            <p className="text-xs text-[#A8A29E]">Reserve your exact seat in three effortless steps.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            <div className="p-8 rounded-2xl glass-card border border-white/10 space-y-4 relative text-center">
              <div className="w-14 h-14 rounded-2xl bg-[#FF6B35]/10 border border-[#FF6B35]/30 text-[#FF6B35] flex items-center justify-center font-display font-black text-2xl mx-auto">
                01
              </div>
              <h3 className="font-display font-bold text-xl text-[#F5EBDD]">Discover & Filter</h3>
              <p className="text-xs text-[#A8A29E] leading-relaxed font-light">
                Browse hand-picked Michelin & fine dining venues by cuisine, rooftop vibes, or date night mood.
              </p>
            </div>

            <div className="p-8 rounded-2xl glass-card border border-[#D9A441]/40 bg-[#D9A441]/5 space-y-4 relative text-center gold-border-glow">
              <div className="w-14 h-14 rounded-2xl bg-[#D9A441]/20 border border-[#D9A441]/50 text-[#D9A441] flex items-center justify-center font-display font-black text-2xl mx-auto">
                02
              </div>
              <h3 className="font-display font-bold text-xl text-[#F5EBDD]">Interactive Table Selection</h3>
              <p className="text-xs text-[#A8A29E] leading-relaxed font-light">
                View the restaurant's live floor layout. Choose a window booth, chef counter, or garden terrace seat.
              </p>
            </div>

            <div className="p-8 rounded-2xl glass-card border border-white/10 space-y-4 relative text-center">
              <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center font-display font-black text-2xl mx-auto">
                03
              </div>
              <h3 className="font-display font-bold text-xl text-[#F5EBDD]">Instant Confirmation</h3>
              <p className="text-xs text-[#A8A29E] leading-relaxed font-light">
                Receive instant confirmation with a digital QR ticket saved directly in your personal dashboard.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Customer Reviews Section */}
      <section className="py-20 bg-[#151515]/60 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-6 space-y-12">
          <div className="text-center space-y-2 max-w-xl mx-auto">
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#D9A441]">Guest Experience</span>
            <h2 className="font-display font-bold text-3xl text-[#F5EBDD]">Loved by Connoisseurs</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {reviews.map((r, idx) => (
              <div key={idx} className="p-8 rounded-2xl glass-card border border-white/10 space-y-4">
                <div className="flex gap-1 text-[#D9A441]">
                  {Array.from({ length: r.rating }).map((_, i) => (
                    <Star key={i} size={14} className="fill-[#D9A441]" />
                  ))}
                </div>
                <p className="text-xs text-[#F5EBDD]/90 italic leading-relaxed font-light">"{r.text}"</p>
                <div className="pt-2 border-t border-white/10">
                  <h4 className="font-bold text-xs text-[#F5EBDD]">{r.name}</h4>
                  <span className="text-[10px] text-[#A8A29E]">{r.role}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Call to Action Banner */}
      <section className="py-20 relative overflow-hidden">
        <div className="max-w-5xl mx-auto px-6 relative z-10 text-center p-12 rounded-3xl glass-panel border border-[#D9A441]/40 gold-border-glow space-y-6">
          <h2 className="font-display font-bold text-3xl sm:text-4xl text-[#F5EBDD]">
            Ready to Reserve Your Moment?
          </h2>
          <p className="text-xs sm:text-sm text-[#A8A29E] max-w-xl mx-auto font-light">
            Join thousands of food lovers enjoying effortless table reservations at the city's most coveted restaurants.
          </p>
          <button
            onClick={() => navigate("/search")}
            className="px-8 py-4 rounded-xl bg-gradient-to-r from-[#FF6B35] to-[#D9A441] text-[#0B0B0B] font-extrabold text-xs uppercase tracking-widest hover:opacity-95 transition-all orange-glow cursor-pointer inline-flex items-center gap-2"
          >
            <Sparkles size={16} />
            <span>Explore All Restaurants</span>
          </button>
        </div>
      </section>

      <Footer />
    </div>
  );
}
