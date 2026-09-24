import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import TableMap from "../components/booking/TableMap";
import { getRestaurantBySlug, getBookedTables } from "../services/restaurantService";
import type { RestaurantData, TableItem } from "../services/restaurantService";
import { createBooking } from "../services/bookingService";
import { useAppContext } from "../context/AppContext";
import { Star, MapPin, CheckCircle2, ChevronRight, ShieldAlert } from "lucide-react";
import toast from "react-hot-toast";

export default function RestaurantDetail() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { user } = useAppContext();

  const [restaurant, setRestaurant] = useState<RestaurantData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"overview" | "menu" | "reviews">("overview");

  // Booking Flow Steps: 1: Date & Time, 2: Guests, 3: Interactive Table Map, 4: Summary & Confirm
  const [step, setStep] = useState<number>(1);
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [time, setTime] = useState("");
  const [guests, setGuests] = useState<number>(2);
  const [selectedTable, setSelectedTable] = useState<TableItem | null>(null);
  const [bookedTableNumbers, setBookedTableNumbers] = useState<string[]>([]);
  const [occasion, setOccasion] = useState("Date Night");
  const [specialRequests, setSpecialRequests] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!slug) return;
    (async () => {
      setLoading(true);
      try {
        const data = await getRestaurantBySlug(slug);
        setRestaurant(data);
        if (data && data.availableSlots.length > 0) {
          setTime(data.availableSlots[0]);
        }
      } catch (err) {
        console.error("Error loading restaurant:", err);
      } finally {
        setLoading(false);
      }
    })();
  }, [slug]);

  // Refresh live table availability whenever the date/time changes.
  useEffect(() => {
    if (!restaurant || !date || !time) return;
    (async () => {
      const restaurantId = restaurant.id || restaurant._id || restaurant.slug;
      const booked = await getBookedTables(restaurantId, date, time);
      setBookedTableNumbers(booked);
      setSelectedTable((current) => {
        if (current && booked.includes(current.tableNumber)) {
          return null;
        }
        return current;
      });
    })();
  }, [restaurant, date, time]);

  if (loading || !restaurant) {
    return (
      <div className="min-h-screen bg-[#0B0B0B] text-[#F5EBDD] flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 rounded-full border-2 border-[#D9A441] border-t-transparent animate-spin mx-auto" />
          <p className="text-xs text-[#A8A29E] uppercase tracking-widest">Loading Culinary Experience...</p>
        </div>
      </div>
    );
  }

  const handleConfirmReservation = async () => {
    if (!selectedTable) {
      toast.error("Please select a table on the interactive floor map.");
      return;
    }

    if (!user) {
      toast.error("Please register and login first to book a table.");
      navigate("/login", { state: { returnTo: `/restaurant/${slug}` } });
      return;
    }

    setSubmitting(true);
    try {
      const result = await createBooking({
        restaurantId: restaurant.id || restaurant._id || restaurant.slug,
        restaurantName: restaurant.name,
        restaurantImage: restaurant.image,
        restaurantAddress: restaurant.address,
        date,
        time,
        guests,
        table: selectedTable,
        occasion,
        specialRequests,
      });

      toast.success("Reservation submitted! Waiting for owner confirmation.");
      navigate("/booking/confirmation", { state: { booking: result, restaurant } });
    } catch (err: any) {
      const backendMessage = err?.response?.data?.message;
      toast.error(backendMessage || "Reservation failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0B0B] text-[#F5EBDD] flex flex-col pt-20">
      <Navbar />

      {/* Hero Banner & Gallery */}
      <section className="relative h-[450px] w-full overflow-hidden bg-stone-900">
        <img
          src={restaurant.image}
          alt={restaurant.name}
          className="w-full h-full object-cover brightness-75 scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0B] via-[#0B0B0B]/40 to-black/60" />

        <div className="absolute bottom-10 left-0 right-0 max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#D9A441]">
              <span className="px-3 py-1 rounded-full glass-pill border border-[#D9A441]/40 uppercase tracking-widest text-[10px]">
                {restaurant.cuisine}
              </span>
              <span>•</span>
              <span className="text-[#F5EBDD] font-extrabold">{restaurant.priceRange}</span>
              <span>•</span>
              <div className="flex items-center gap-1">
                <Star size={13} className="fill-[#D9A441]" />
                <span>{restaurant.rating} ({restaurant.reviewCount} Reviews)</span>
              </div>
            </div>

            <h1 className="font-display font-black text-3xl md:text-5xl text-[#F5EBDD]">
              {restaurant.name}
            </h1>

            <p className="text-xs md:text-sm text-[#A8A29E] flex items-center gap-2">
              <MapPin size={14} className="text-[#FF6B35]" />
              {restaurant.address} • Chef {restaurant.chef}
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              if (!user) {
                toast.error("Please register and login first to book a table.");
                navigate("/login", { state: { returnTo: `/restaurant/${slug}` } });
                return;
              }
              document.getElementById("book")?.scrollIntoView({ behavior: "smooth" });
            }}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#FF6B35] to-[#D9A441] text-[#0B0B0B] font-extrabold text-xs uppercase tracking-widest orange-glow hover:opacity-90 transition-all cursor-pointer shrink-0"
          >
            {user ? "Reserve Table" : "Login to Reserve"}
          </button>
        </div>
      </section>

      <main className="grow max-w-7xl w-full mx-auto px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Left Column: Restaurant Info, Gallery, Menu, Reviews */}
        <div className="lg:col-span-7 space-y-10">
          {/* Navigation Tabs */}
          <div className="flex border-b border-white/10 gap-8 text-xs font-bold uppercase tracking-widest">
            <button
              onClick={() => setActiveTab("overview")}
              className={`pb-3 transition-colors cursor-pointer ${
                activeTab === "overview" ? "text-[#D9A441] border-b-2 border-[#D9A441]" : "text-[#A8A29E] hover:text-[#F5EBDD]"
              }`}
            >
              Overview & Specs
            </button>
            <button
              onClick={() => setActiveTab("menu")}
              className={`pb-3 transition-colors cursor-pointer ${
                activeTab === "menu" ? "text-[#D9A441] border-b-2 border-[#D9A441]" : "text-[#A8A29E] hover:text-[#F5EBDD]"
              }`}
            >
              Menu Preview
            </button>
            <button
              onClick={() => setActiveTab("reviews")}
              className={`pb-3 transition-colors cursor-pointer ${
                activeTab === "reviews" ? "text-[#D9A441] border-b-2 border-[#D9A441]" : "text-[#A8A29E] hover:text-[#F5EBDD]"
              }`}
            >
              Guest Reviews ({restaurant.reviewCount})
            </button>
          </div>

          {/* Tab 1: Overview */}
          {activeTab === "overview" && (
            <div className="space-y-8 animate-fade-in">
              <div className="space-y-3">
                <h3 className="font-display font-bold text-xl text-[#F5EBDD]">About the Experience</h3>
                <p className="text-xs md:text-sm text-[#A8A29E] leading-relaxed font-light">
                  {restaurant.description}
                </p>
              </div>

              {/* Photo Gallery Grid */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-widest text-[#D9A441]">Ambiance Gallery</h4>
                <div className="grid grid-cols-1 gap-4">
                  {restaurant.gallery.slice(0, 1).map((img, idx) => (
                    <div key={idx} className="w-full h-64 rounded-xl overflow-hidden glass-card border border-white/10 group">
                      <img
                        src={img}
                        alt={`Gallery ${idx}`}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Amenities */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-widest text-[#D9A441]">Features & Amenities</h4>
                <div className="flex flex-wrap gap-2">
                  {restaurant.amenities.map((item, idx) => (
                    <div
                      key={idx}
                      className="px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-[#F5EBDD] flex items-center gap-2"
                    >
                      <CheckCircle2 size={13} className="text-[#22C55E]" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* Tab 2: Menu Preview */}
          {activeTab === "menu" && (
            <div className="space-y-6 animate-fade-in">
              <h3 className="font-display font-bold text-xl text-[#F5EBDD]">Chef's Signature Tasting Menu</h3>
              {restaurant.menu && restaurant.menu.length > 0 ? (
                <div className="space-y-4">
                  {restaurant.menu.map((item, idx) => (
                    <div key={idx} className="p-4 rounded-xl glass-card border border-white/10 flex justify-between items-start">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] uppercase font-bold text-[#D9A441] px-2 py-0.5 rounded bg-[#D9A441]/10">
                            {item.category}
                          </span>
                          <h4 className="font-bold text-sm text-[#F5EBDD]">{item.name}</h4>
                        </div>
                        <p className="text-xs text-[#A8A29E] font-light">{item.description}</p>
                      </div>
                      <span className="font-display font-extrabold text-sm text-[#FF6B35]">{item.price}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#A8A29E]">Seasonal tasting menu updated daily by the executive chef.</p>
              )}
            </div>
          )}

          {/* Tab 3: Guest Reviews */}
          {activeTab === "reviews" && (
            <div className="space-y-6 animate-fade-in">
              <h3 className="font-display font-bold text-xl text-[#F5EBDD]">Verified Diner Experience</h3>
              <div className="space-y-4">
                <div className="p-4 rounded-xl glass-card border border-white/10 space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-xs text-[#F5EBDD]">Marcus Vance</span>
                    <span className="text-xs text-[#D9A441]">★★★★★</span>
                  </div>
                  <p className="text-xs text-[#A8A29E] font-light">"Sensational dining experience! Table T1 had prime window views. Service was flawless."</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Multi-Step Interactive Table Reservation Widget */}
        <div id="book" className="lg:col-span-5 glass-panel p-6 md:p-8 rounded-3xl border border-[#D9A441]/40 gold-border-glow space-y-6 sticky top-28">
          <div className="border-b border-white/10 pb-4 space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#D9A441]">Live Table Reservation</span>
            <h3 className="font-display font-bold text-xl text-[#F5EBDD]">Reserve Your Moment</h3>
          </div>

          {/* Auth Gate: must be logged in to reserve */}
          {!user ? (
            <div className="p-6 rounded-2xl bg-white/5 border border-white/10 space-y-4 animate-fade-in text-center">
              <ShieldAlert size={36} className="mx-auto text-[#D9A441]" />
              <h4 className="font-display font-bold text-lg text-[#F5EBDD]">Please register and login first to book a table.</h4>
              <p className="text-xs text-[#A8A29E] leading-relaxed">
                You need a DINE account to book a table. Register for free to unlock reservations, VIP perks, and manage your dining history.
              </p>
              <Link
                to="/register"
                state={{ returnTo: `/restaurant/${slug}` }}
                className="block w-full py-3 rounded-xl bg-gradient-to-r from-[#FF6B35] to-[#D9A441] text-[#0B0B0B] font-bold text-xs uppercase tracking-widest orange-glow text-center"
              >
                Register Now — It's Free
              </Link>
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-white/10" />
                </div>
                <span className="relative px-3 bg-transparent text-[10px] uppercase font-bold text-[#A8A29E]" style={{ backgroundColor: "var(--bg-card, #1C1C1E)" }}>
                  Already a member?
                </span>
              </div>
              <Link
                to="/login"
                state={{ returnTo: `/restaurant/${slug}` }}
                className="block w-full py-3 rounded-xl border border-white/20 text-xs font-bold text-[#F5EBDD] uppercase text-center hover:bg-white/5 transition-colors"
              >
                Sign In to Your Account
              </Link>
              <p className="text-[10px] text-[#A8A29E]">
                After signing in you will be returned here to complete your booking.
              </p>
            </div>
          ) : (
            <></>
          )}

          {/* Progress Step Indicator */}
          {user && (
            <div className="grid grid-cols-3 gap-2 text-center text-[10px] font-bold uppercase tracking-widest">
              <div className={`py-1.5 rounded-lg border ${step === 1 ? "bg-[#D9A441] text-[#0B0B0B] border-[#D9A441]" : "bg-white/5 border-white/10 text-[#A8A29E]"}`}>
                1. Date & Time
              </div>
              <div className={`py-1.5 rounded-lg border ${step === 2 ? "bg-[#D9A441] text-[#0B0B0B] border-[#D9A441]" : "bg-white/5 border-white/10 text-[#A8A29E]"}`}>
                2. Select Table
              </div>
              <div className={`py-1.5 rounded-lg border ${step === 3 ? "bg-[#D9A441] text-[#0B0B0B] border-[#D9A441]" : "bg-white/5 border-white/10 text-[#A8A29E]"}`}>
                3. Confirm
              </div>
            </div>
          )}

          {/* STEP 1: Date, Time & Guests Selection */}
          {user && step === 1 && (
            <div className="space-y-5 animate-fade-in">
              <div className="space-y-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#A8A29E]">Choose Date</label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full p-3 rounded-xl bg-white/5 border border-white/10 text-xs text-[#F5EBDD] focus:border-[#D9A441]"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#A8A29E]">Party Size</label>
                <div className="grid grid-cols-4 gap-2">
                  {[2, 4, 6, 8].map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setGuests(g)}
                      className={`py-2.5 rounded-xl text-xs font-bold border transition-all ${
                        guests === g ? "bg-[#D9A441] text-[#0B0B0B] border-[#D9A441]" : "bg-white/5 border-white/10 text-[#A8A29E]"
                      }`}
                    >
                      {g} Guests
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#A8A29E]">Available Time Slots</label>
                <div className="grid grid-cols-3 gap-2">
                  {restaurant.availableSlots.map((slot) => {
                    const isFullyBooked = restaurant.fullyBookedSlots?.includes(slot);
                    return (
                      <button
                        key={slot}
                        type="button"
                        disabled={isFullyBooked}
                        onClick={() => setTime(slot)}
                        className={`py-2.5 rounded-xl text-xs font-bold border transition-all ${
                          isFullyBooked
                            ? "bg-red-500/10 text-red-500 border-red-500/30 cursor-not-allowed line-through"
                            : time === slot
                            ? "bg-[#FF6B35] text-[#0B0B0B] border-[#FF6B35] orange-glow"
                            : "bg-white/5 border-white/10 text-[#F5EBDD] hover:border-[#D9A441]"
                        }`}
                      >
                        {slot} {isFullyBooked && "(Full)"}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setStep(2)}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#FF6B35] to-[#D9A441] text-[#0B0B0B] font-extrabold text-xs uppercase tracking-widest orange-glow cursor-pointer flex items-center justify-center gap-2"
              >
                <span>Proceed to Interactive Table Map</span>
                <ChevronRight size={16} />
              </button>
            </div>
          )}

          {/* STEP 2: Interactive Table Layout Selection */}
          {user && step === 2 && (
            <div className="space-y-5 animate-fade-in">
              <TableMap
                tables={restaurant.tables}
                selectedTable={selectedTable}
                onSelectTable={(table) => setSelectedTable(table)}
                bookedTableNumbers={bookedTableNumbers}
              />

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="w-1/3 py-3 rounded-xl border border-white/20 text-xs font-bold text-[#A8A29E] uppercase cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="button"
                  disabled={!selectedTable}
                  onClick={() => setStep(3)}
                  className="w-2/3 py-3 rounded-xl bg-[#D9A441] text-[#0B0B0B] font-extrabold text-xs uppercase tracking-widest cursor-pointer disabled:opacity-50"
                >
                  Confirm Table & Review
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: Final Reservation Review & Submit */}
          {user && step === 3 && (
            <div className="space-y-5 animate-fade-in text-xs">
              <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-3">
                <div className="flex justify-between">
                  <span className="text-[#A8A29E]">Venue:</span>
                  <span className="font-bold text-[#F5EBDD]">{restaurant.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#A8A29E]">Date & Time:</span>
                  <span className="font-bold text-[#D9A441]">{date} @ {time}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#A8A29E]">Guests:</span>
                  <span className="font-bold text-[#F5EBDD]">{guests} Diners</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#A8A29E]">Selected Table:</span>
                  <span className="font-bold text-[#FF6B35]">{selectedTable?.tableNumber} ({selectedTable?.location})</span>
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-[#A8A29E]">Occasion</label>
                <select
                  value={occasion}
                  onChange={(e) => setOccasion(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-[#F5EBDD]"
                >
                  <option value="Date Night" className="bg-[#151515]">❤️ Date Night</option>
                  <option value="Birthday" className="bg-[#151515]">🎂 Birthday</option>
                  <option value="Family" className="bg-[#151515]">👨‍👩‍👧 Family Dinner</option>
                  <option value="Business" className="bg-[#151515]">💼 Business Meeting</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-[#A8A29E]">Special Requests (Optional)</label>
                <textarea
                  rows={2}
                  value={specialRequests}
                  onChange={(e) => setSpecialRequests(e.target.value)}
                  placeholder="Dietary requirements, champagne toast..."
                  className="w-full p-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-[#F5EBDD]"
                />
              </div>

              <div className="p-4 rounded-xl bg-[#D9A441]/10 border border-[#D9A441]/40 text-[#D9A441] text-[11px] leading-relaxed">
                After finalizing, your reservation is sent to the restaurant owner for confirmation. You will see it in your dashboard with status <span className="font-bold uppercase">"Pending"</span> until the owner confirms or cancels it.
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="w-1/3 py-3 rounded-xl border border-white/20 text-xs font-bold text-[#A8A29E] uppercase cursor-pointer"
                >
                  Change Table
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleConfirmReservation}
                  className="w-2/3 py-3.5 rounded-xl bg-gradient-to-r from-[#FF6B35] to-[#D9A441] text-[#0B0B0B] font-extrabold text-xs uppercase tracking-widest orange-glow cursor-pointer disabled:opacity-50"
                >
                  {submitting ? "Confirming..." : "Finalize Reservation"}
                </button>
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
