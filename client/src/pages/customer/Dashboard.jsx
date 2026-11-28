import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Navbar from "../../components/layout/Navbar";
import Footer from "../../components/layout/Footer";
import ProfileSettings from "../../components/profile/ProfileSettings";
import { getUserBookings, cancelBooking } from "../../services/bookingService";
import { useAppContext } from "../../context/AppContext";
import { Calendar, MapPin, QrCode, XCircle, Sparkles, User as UserIcon, Hourglass } from "lucide-react";
import toast from "react-hot-toast";
export default function Dashboard() {
    const { user } = useAppContext();
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState("upcoming");
    const [selectedTicketModal, setSelectedTicketModal] = useState(null);
    const fetchBookings = async () => {
        setLoading(true);
        try {
            const data = await getUserBookings();
            setBookings(data);
        }
        catch (err) {
            // 401 means session expired — the api interceptor will have already cleared the token
            if (err?.response?.status === 401) {
                toast.error("Your session has expired. Please sign in again.");
            }
            else {
                console.error("Error fetching bookings:", err);
                toast.error("Could not load your reservations. Please refresh.");
            }
        }
        finally {
            setLoading(false);
        }
    };
    useEffect(() => {
        fetchBookings();
    }, []);
    const handleCancel = async (bookingId) => {
        if (window.confirm("Are you sure you want to cancel this reservation?")) {
            try {
                await cancelBooking(bookingId);
                toast.success("Reservation cancelled.");
                fetchBookings();
            }
            catch (err) {
                toast.error(err?.response?.data?.message || "Failed to cancel reservation.");
            }
        }
    };
    const upcomingBookings = bookings.filter((b) => b.status === "confirmed" || b.status === "pending");
    const pastBookings = bookings.filter((b) => b.status === "cancelled" || b.status === "completed");
    return (_jsxs("div", { className: "min-h-screen flex flex-col pt-24", style: { backgroundColor: 'var(--bg-base)', color: 'var(--text-primary)' }, children: [_jsx(Navbar, {}), _jsxs("main", { className: "grow max-w-7xl w-full mx-auto px-6 py-10 space-y-10", children: [_jsxs("div", { className: "p-8 rounded-3xl glass-panel border border-white/10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative overflow-hidden", children: [_jsxs("div", { className: "space-y-2 z-10", children: [_jsxs("span", { className: "text-[10px] font-bold uppercase tracking-widest text-[#D9A441] flex items-center gap-1.5", children: [_jsx(Sparkles, { size: 13 }), " FOODIES Privilege Account"] }), _jsxs("h1", { className: "font-display font-bold text-3xl text-[#F5EBDD]", children: ["Welcome Back, ", user?.name || "Valued Guest"] }), _jsx("p", { className: "text-xs text-[#A8A29E]", children: "Manage your upcoming reservations, access table QR passes, and view dining history." })] }), _jsxs("div", { className: "flex items-center gap-4 z-10", children: [_jsxs("div", { className: "px-4 py-2 rounded-2xl bg-white/5 border border-white/10 text-center", children: [_jsx("span", { className: "block font-display font-bold text-xl text-[#D9A441]", children: upcomingBookings.length }), _jsx("span", { className: "text-[9px] uppercase tracking-wider text-[#A8A29E]", children: "Upcoming" })] }), _jsxs("div", { className: "px-4 py-2 rounded-2xl bg-white/5 border border-white/10 text-center", children: [_jsx("span", { className: "block font-display font-bold text-xl text-[#F5EBDD]", children: pastBookings.length }), _jsx("span", { className: "text-[9px] uppercase tracking-wider text-[#A8A29E]", children: "Completed" })] })] })] }), _jsxs("div", { className: "flex border-b border-white/10 gap-8 text-xs font-bold uppercase tracking-widest", children: [_jsxs("button", { onClick: () => setActiveTab("upcoming"), className: `pb-3 transition-colors cursor-pointer ${activeTab === "upcoming" ? "text-[#D9A441] border-b-2 border-[#D9A441]" : "text-[#A8A29E] hover:text-[#F5EBDD]"}`, children: ["Upcoming Reservations (", upcomingBookings.length, ")"] }), _jsxs("button", { onClick: () => setActiveTab("past"), className: `pb-3 transition-colors cursor-pointer ${activeTab === "past" ? "text-[#D9A441] border-b-2 border-[#D9A441]" : "text-[#A8A29E] hover:text-[#F5EBDD]"}`, children: ["Past History (", pastBookings.length, ")"] }), _jsx("button", { onClick: () => setActiveTab("profile"), className: `pb-3 transition-colors cursor-pointer ${activeTab === "profile" ? "text-[#D9A441] border-b-2 border-[#D9A441]" : "text-[#A8A29E] hover:text-[#F5EBDD]"}`, children: _jsxs("span", { className: "inline-flex items-center gap-1.5", children: [_jsx(UserIcon, { size: 13 }), "Profile Settings"] }) })] }), _jsx("div", { className: "space-y-6", children: activeTab === "profile" ? (_jsx(ProfileSettings, {})) : loading ? (_jsx("div", { className: "p-8 text-center text-xs text-[#A8A29E]", children: "Loading your reservations..." })) : (activeTab === "upcoming" ? upcomingBookings : pastBookings).length > 0 ? (_jsx("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-6", children: (activeTab === "upcoming" ? upcomingBookings : pastBookings).map((b) => (_jsxs("div", { className: "rounded-2xl glass-card border border-white/10 overflow-hidden flex flex-col justify-between hover:border-[#D9A441]/40 transition-all shadow-xl", children: [_jsxs("div", { className: "p-6 space-y-4", children: [_jsxs("div", { className: "flex justify-between items-start gap-4", children: [_jsxs("div", { className: "flex items-center gap-3", children: [_jsx("img", { src: b.restaurant.image, alt: b.restaurant.name, className: "w-14 h-14 rounded-xl object-cover border border-white/10" }), _jsxs("div", { children: [_jsx("h3", { className: "font-display font-bold text-lg text-[#F5EBDD]", children: b.restaurant.name }), _jsxs("p", { className: "text-xs text-[#A8A29E] flex items-center gap-1", children: [_jsx(MapPin, { size: 12, className: "text-[#FF6B35]" }), " ", b.restaurant.address || b.restaurant.location || "—"] })] })] }), _jsx("span", { className: `px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${b.status === "confirmed"
                                                            ? "bg-[#22C55E]/10 text-[#22C55E] border border-[#22C55E]/30"
                                                            : b.status === "pending"
                                                                ? "bg-[#D9A441]/10 text-[#D9A441] border border-[#D9A441]/40"
                                                                : "bg-white/5 text-[#A8A29E]"}`, children: b.status === "pending" ? "Awaiting Confirmation" : b.status })] }), _jsxs("div", { className: "p-3 rounded-xl bg-white/5 grid grid-cols-2 gap-3 text-xs", children: [_jsxs("div", { children: [_jsx("span", { className: "block text-[9px] uppercase text-[#A8A29E]", children: "Date & Time" }), _jsxs("span", { className: "font-bold text-[#F5EBDD]", children: [b.date, " @ ", b.time] })] }), _jsxs("div", { children: [_jsx("span", { className: "block text-[9px] uppercase text-[#A8A29E]", children: "Table & Party" }), _jsxs("span", { className: "font-bold text-[#D9A441]", children: [b.table?.tableNumber || "—", " (", b.guests, " Guests)"] })] })] })] }), _jsxs("div", { className: "p-4 border-t border-white/10 bg-black/40 flex justify-between items-center text-xs", children: [b.status === "confirmed" ? (_jsxs("button", { onClick: () => setSelectedTicketModal(b), className: "text-[#D9A441] font-bold hover:underline flex items-center gap-1 cursor-pointer", children: [_jsx(QrCode, { size: 14 }), " View Ticket Pass"] })) : b.status === "pending" ? (_jsxs("span", { className: "text-[#D9A441] font-bold flex items-center gap-1", children: [_jsx(Hourglass, { size: 14 }), " Awaiting owner confirmation"] })) : (_jsx("span", { className: "text-[#A8A29E]" })), (b.status === "confirmed" || b.status === "pending") && (_jsxs("button", { onClick: () => handleCancel(b._id || b.bookingId), className: "text-red-400 font-bold hover:underline flex items-center gap-1 cursor-pointer", children: [_jsx(XCircle, { size: 14 }), " Cancel Booking"] }))] })] }, b.bookingId))) })) : (_jsxs("div", { className: "p-12 text-center rounded-2xl glass-panel border border-white/10 space-y-4", children: [_jsx(Calendar, { size: 40, className: "mx-auto text-[#A8A29E]" }), _jsxs("h3", { className: "font-display font-bold text-xl text-[#F5EBDD]", children: ["No ", activeTab, " reservations"] }), _jsx("p", { className: "text-xs text-[#A8A29E]", children: "Explore our dining catalog and reserve your next table." }), _jsx(Link, { to: "/search", className: "inline-block px-5 py-2.5 rounded-xl bg-[#D9A441] text-[#0B0B0B] font-bold text-xs uppercase", children: "Browse Restaurants" })] })) })] }), selectedTicketModal && (_jsx("div", { className: "fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4", children: _jsxs("div", { className: "w-full max-w-md bg-[#151515] p-6 rounded-3xl border border-[#D9A441] space-y-4", children: [_jsxs("div", { className: "flex justify-between items-center border-b border-white/10 pb-3", children: [_jsx("h3", { className: "font-display font-bold text-lg text-[#F5EBDD]", children: "Reservation Pass" }), _jsx("button", { onClick: () => setSelectedTicketModal(null), className: "p-1 text-[#A8A29E]", children: _jsx(XCircle, { size: 20 }) })] }), _jsxs("div", { className: "space-y-2 text-xs", children: [_jsxs("p", { children: ["Ref ID: ", _jsx("span", { className: "font-mono font-bold text-[#D9A441]", children: selectedTicketModal.bookingId })] }), _jsxs("p", { children: ["Venue: ", _jsx("span", { className: "font-bold text-[#F5EBDD]", children: selectedTicketModal.restaurant.name })] }), _jsxs("p", { children: ["Schedule: ", _jsxs("span", { className: "font-bold", children: [selectedTicketModal.date, " @ ", selectedTicketModal.time] })] }), _jsxs("p", { children: ["Table: ", _jsxs("span", { className: "font-bold text-[#FF6B35]", children: [selectedTicketModal.table?.tableNumber || "—", " (", selectedTicketModal.table?.location || "Reserved", ")"] })] })] }), _jsx("button", { onClick: () => setSelectedTicketModal(null), className: "w-full py-2.5 rounded-xl bg-[#D9A441] text-[#0B0B0B] font-bold uppercase text-xs", children: "Close" })] }) })), _jsx(Footer, {})] }));
}
