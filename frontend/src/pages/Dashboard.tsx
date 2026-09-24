import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import ProfileSettings from "../components/ProfileSettings";
import { getUserBookings, cancelBooking } from "../services/bookingService";
import type { BookingRecord } from "../services/bookingService";
import { useAppContext } from "../context/AppContext";
import { Calendar, MapPin, QrCode, XCircle, Sparkles, User as UserIcon, Hourglass } from "lucide-react";
import toast from "react-hot-toast";

export default function Dashboard() {
  const { user } = useAppContext();
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"upcoming" | "past" | "profile">("upcoming");
  const [selectedTicketModal, setSelectedTicketModal] = useState<BookingRecord | null>(null);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const data = await getUserBookings();
      setBookings(data);
    } catch (err: any) {
      // 401 means session expired — the api interceptor will have already cleared the token
      if (err?.response?.status === 401) {
        toast.error("Your session has expired. Please sign in again.");
      } else {
        console.error("Error fetching bookings:", err);
        toast.error("Could not load your reservations. Please refresh.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleCancel = async (bookingId: string) => {
    if (window.confirm("Are you sure you want to cancel this reservation?")) {
      try {
        await cancelBooking(bookingId);
        toast.success("Reservation cancelled.");
        fetchBookings();
      } catch (err: any) {
        toast.error(err?.response?.data?.message || "Failed to cancel reservation.");
      }
    }
  };

  const upcomingBookings = bookings.filter((b) => b.status === "confirmed" || b.status === "pending");
  const pastBookings = bookings.filter((b) => b.status === "cancelled" || b.status === "completed");

  return (
    <div className="min-h-screen flex flex-col pt-24" style={{backgroundColor:'var(--bg-base)', color:'var(--text-primary)'}}>
      <Navbar />

      <main className="grow max-w-7xl w-full mx-auto px-6 py-10 space-y-10">
        {/* Profile Welcome Header */}
        <div className="p-8 rounded-3xl glass-panel border border-white/10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative overflow-hidden">
          <div className="space-y-2 z-10">
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#D9A441] flex items-center gap-1.5">
              <Sparkles size={13} /> DINE Privilege Account
            </span>
            <h1 className="font-display font-bold text-3xl text-[#F5EBDD]">
              Welcome Back, {user?.name || "Valued Guest"}
            </h1>
            <p className="text-xs text-[#A8A29E]">
              Manage your upcoming reservations, access table QR passes, and view dining history.
            </p>
          </div>

          <div className="flex items-center gap-4 z-10">
            <div className="px-4 py-2 rounded-2xl bg-white/5 border border-white/10 text-center">
              <span className="block font-display font-bold text-xl text-[#D9A441]">
                {upcomingBookings.length}
              </span>
              <span className="text-[9px] uppercase tracking-wider text-[#A8A29E]">Upcoming</span>
            </div>

            <div className="px-4 py-2 rounded-2xl bg-white/5 border border-white/10 text-center">
              <span className="block font-display font-bold text-xl text-[#F5EBDD]">
                {pastBookings.length}
              </span>
              <span className="text-[9px] uppercase tracking-wider text-[#A8A29E]">Completed</span>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-white/10 gap-8 text-xs font-bold uppercase tracking-widest">
          <button
            onClick={() => setActiveTab("upcoming")}
            className={`pb-3 transition-colors cursor-pointer ${
              activeTab === "upcoming" ? "text-[#D9A441] border-b-2 border-[#D9A441]" : "text-[#A8A29E] hover:text-[#F5EBDD]"
            }`}
          >
            Upcoming Reservations ({upcomingBookings.length})
          </button>
          <button
            onClick={() => setActiveTab("past")}
            className={`pb-3 transition-colors cursor-pointer ${
              activeTab === "past" ? "text-[#D9A441] border-b-2 border-[#D9A441]" : "text-[#A8A29E] hover:text-[#F5EBDD]"
            }`}
          >
            Past History ({pastBookings.length})
          </button>
          <button
            onClick={() => setActiveTab("profile")}
            className={`pb-3 transition-colors cursor-pointer ${
              activeTab === "profile" ? "text-[#D9A441] border-b-2 border-[#D9A441]" : "text-[#A8A29E] hover:text-[#F5EBDD]"
            }`}
          >
            <span className="inline-flex items-center gap-1.5">
              <UserIcon size={13} />
              Profile Settings
            </span>
          </button>
        </div>

        {/* Reservations Cards List */}
        <div className="space-y-6">
          {activeTab === "profile" ? (
            <ProfileSettings />
          ) : loading ? (
            <div className="p-8 text-center text-xs text-[#A8A29E]">Loading your reservations...</div>
          ) : (activeTab === "upcoming" ? upcomingBookings : pastBookings).length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {(activeTab === "upcoming" ? upcomingBookings : pastBookings).map((b) => (
                <div key={b.bookingId} className="rounded-2xl glass-card border border-white/10 overflow-hidden flex flex-col justify-between hover:border-[#D9A441]/40 transition-all shadow-xl">
                  <div className="p-6 space-y-4">
                    <div className="flex justify-between items-start gap-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={b.restaurant.image}
                          alt={b.restaurant.name}
                          className="w-14 h-14 rounded-xl object-cover border border-white/10"
                        />
                        <div>
                          <h3 className="font-display font-bold text-lg text-[#F5EBDD]">{b.restaurant.name}</h3>
                          <p className="text-xs text-[#A8A29E] flex items-center gap-1">
                            <MapPin size={12} className="text-[#FF6B35]" /> {b.restaurant.address || b.restaurant.location || "—"}
                          </p>
                        </div>
                      </div>

                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        b.status === "confirmed"
                          ? "bg-[#22C55E]/10 text-[#22C55E] border border-[#22C55E]/30"
                          : b.status === "pending"
                          ? "bg-[#D9A441]/10 text-[#D9A441] border border-[#D9A441]/40"
                          : "bg-white/5 text-[#A8A29E]"
                      }`}>
                        {b.status === "pending" ? "Awaiting Confirmation" : b.status}
                      </span>
                    </div>

                    <div className="p-3 rounded-xl bg-white/5 grid grid-cols-2 gap-3 text-xs">
                      <div>
                        <span className="block text-[9px] uppercase text-[#A8A29E]">Date & Time</span>
                        <span className="font-bold text-[#F5EBDD]">
                          {b.date} @ {b.time}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[9px] uppercase text-[#A8A29E]">Table & Party</span>
                        <span className="font-bold text-[#D9A441]">{b.table?.tableNumber || "—"} ({b.guests} Guests)</span>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 border-t border-white/10 bg-black/40 flex justify-between items-center text-xs">
                    {b.status === "confirmed" ? (
                      <button
                        onClick={() => setSelectedTicketModal(b)}
                        className="text-[#D9A441] font-bold hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <QrCode size={14} /> View Ticket Pass
                      </button>
                    ) : b.status === "pending" ? (
                      <span className="text-[#D9A441] font-bold flex items-center gap-1">
                        <Hourglass size={14} /> Awaiting owner confirmation
                      </span>
                    ) : (
                      <span className="text-[#A8A29E]" />
                    )}

                    {(b.status === "confirmed" || b.status === "pending") && (
                      <button
                        onClick={() => handleCancel(b._id || b.bookingId)}
                        className="text-red-400 font-bold hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <XCircle size={14} /> Cancel Booking
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-12 text-center rounded-2xl glass-panel border border-white/10 space-y-4">
              <Calendar size={40} className="mx-auto text-[#A8A29E]" />
              <h3 className="font-display font-bold text-xl text-[#F5EBDD]">No {activeTab} reservations</h3>
              <p className="text-xs text-[#A8A29E]">Explore our dining catalog and reserve your next table.</p>
              <Link
                to="/search"
                className="inline-block px-5 py-2.5 rounded-xl bg-[#D9A441] text-[#0B0B0B] font-bold text-xs uppercase"
              >
                Browse Restaurants
              </Link>
            </div>
          )}
        </div>
      </main>

      {/* Ticket Pass Modal */}
      {selectedTicketModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#151515] p-6 rounded-3xl border border-[#D9A441] space-y-4">
            <div className="flex justify-between items-center border-b border-white/10 pb-3">
              <h3 className="font-display font-bold text-lg text-[#F5EBDD]">Reservation Pass</h3>
              <button onClick={() => setSelectedTicketModal(null)} className="p-1 text-[#A8A29E]"><XCircle size={20} /></button>
            </div>
            <div className="space-y-2 text-xs">
              <p>Ref ID: <span className="font-mono font-bold text-[#D9A441]">{selectedTicketModal.bookingId}</span></p>
              <p>Venue: <span className="font-bold text-[#F5EBDD]">{selectedTicketModal.restaurant.name}</span></p>
              <p>Schedule: <span className="font-bold">{selectedTicketModal.date} @ {selectedTicketModal.time}</span></p>
              <p>Table: <span className="font-bold text-[#FF6B35]">{selectedTicketModal.table?.tableNumber || "—"} ({selectedTicketModal.table?.location || "Reserved"})</span></p>
            </div>
            <button onClick={() => setSelectedTicketModal(null)} className="w-full py-2.5 rounded-xl bg-[#D9A441] text-[#0B0B0B] font-bold uppercase text-xs">Close</button>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
