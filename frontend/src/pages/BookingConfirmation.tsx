import { useLocation, Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { Calendar, Clock, Users, MapPin, ArrowLeft, Sparkles, Hourglass } from "lucide-react";

export default function BookingConfirmation() {
  const location = useLocation();
  const booking = location.state?.booking;
  const restaurant = location.state?.restaurant;

  // Fallback demo booking data if user navigated directly
  const displayBooking = booking || {
    bookingId: "DINE-88F9A2",
    restaurant: {
      name: restaurant?.name || "L'Artiste Gastronomie",
      image: restaurant?.image || "/restaurant_1.png",
      address: restaurant?.address || "542 5th Avenue, New York, NY",
    },
    date: new Date().toISOString().split("T")[0],
    time: "19:30",
    guests: 2,
    table: {
      tableNumber: "T1",
      location: "Window Side",
      features: "Panoramic view & candle lighting",
    },
    status: "pending",
  };

  return (
    <div className="min-h-screen bg-[#0B0B0B] text-[#F5EBDD] flex flex-col pt-24">
      <Navbar />

      <main className="grow max-w-2xl w-full mx-auto px-6 py-12 space-y-8 animate-fade-in text-center">
        {/* Pending Status Badge */}
        <div className="w-20 h-20 rounded-full border-2 bg-[#D9A441]/10 border-[#D9A441] text-[#D9A441] shadow-[0_0_35px_rgba(217,164,65,0.3)] animate-pulse flex items-center justify-center mx-auto">
          <Hourglass size={44} />
        </div>

        <div className="space-y-2">
          <span className="text-[10px] font-bold uppercase tracking-widest text-[#D9A441] flex items-center justify-center gap-1">
            <Sparkles size={13} /> Reservation Pending
          </span>
          <h1 className="font-display font-black text-3xl md:text-5xl text-[#F5EBDD]">
            Your reservation is awaiting owner confirmation.
          </h1>
          <p className="text-xs md:text-sm text-[#A8A29E] max-w-md mx-auto font-light">
            We have sent your reservation request to the restaurant owner. It will only show
            as <span className="text-[#22C55E] font-bold uppercase">Confirmed</span> once the owner approves it.
            You can track its status in your dashboard.
          </p>
        </div>

        {/* Reservation Summary Card */}
        <div className="rounded-3xl glass-panel border border-[#D9A441]/40 gold-border-glow text-left shadow-2xl p-6 md:p-8 bg-[#151515]">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#D9A441]">Venue</span>
                <span className="px-2.5 py-0.5 rounded-full border bg-[#D9A441]/20 border-[#D9A441]/40 text-[#D9A441] font-bold text-[9px] uppercase">
                  Pending &middot; Awaiting Owner Confirmation
                </span>
              </div>
              <h3 className="font-display font-bold text-xl text-[#F5EBDD]">{displayBooking.restaurant.name}</h3>
              <p className="text-xs text-[#A8A29E] flex items-center gap-1" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-6">
            <div className="space-y-1">
              <span className="text-[10px] font-bold uppercase text-[#A8A29E]">Booking Reference ID</span>
              <p className="font-mono font-bold text-lg text-[#D9A441]">{displayBooking.bookingId}</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center gap-2">
                <Calendar size={16} className="text-[#FF6B35]" />
                <div>
                  <span className="block text-[9px] uppercase text-[#A8A29E]">Date</span>
                  <span className="font-bold text-xs">{displayBooking.date}</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Clock size={16} className="text-[#FF6B35]" />
                <div>
                  <span className="block text-[9px] uppercase text-[#A8A29E]">Time</span>
                  <span className="font-bold text-xs">{displayBooking.time}</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Users size={16} className="text-[#FF6B35]" />
                <div>
                  <span className="block text-[9px] uppercase text-[#A8A29E]">Guests</span>
                  <span className="font-bold text-xs">{displayBooking.guests} Diners</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <MapPin size={16} className="text-[#FF6B35]" />
                <div>
                  <span className="block text-[9px] uppercase text-[#A8A29E]">Assigned Table</span>
                  <span className="font-bold text-xs text-[#D9A441]">
                    {displayBooking.table.tableNumber} ({displayBooking.table.location})
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation CTAs */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
          <Link
            to="/dashboard"
            className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-[#D9A441] text-[#0B0B0B] font-extrabold text-xs uppercase tracking-widest hover:bg-[#FF6B35] transition-colors cursor-pointer"
          >
            View Reservation in Dashboard
          </Link>
          <Link
            to="/search"
            className="w-full sm:w-auto px-6 py-3.5 rounded-xl border border-white/20 text-[#F5EBDD] font-bold text-xs uppercase tracking-widest hover:border-white/40 transition-colors flex items-center justify-center gap-2"
          >
            <ArrowLeft size={14} />
            Back to Restaurants
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}
