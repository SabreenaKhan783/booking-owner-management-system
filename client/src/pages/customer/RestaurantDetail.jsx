import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import Navbar from "../../components/layout/Navbar";
import Footer from "../../components/layout/Footer";
import TableMap from "../../components/booking/TableMap";
import { getRestaurantBySlug, getRestaurantTables } from "../../services/restaurantService";
import { createBooking } from "../../services/bookingService";
import { useAppContext } from "../../context/AppContext";
import { Star, MapPin, CheckCircle2, ChevronRight, ShieldAlert } from "lucide-react";
import toast from "react-hot-toast";
export default function RestaurantDetail() {
    const { slug } = useParams();
    const navigate = useNavigate();
    const { user } = useAppContext();
    const [restaurant, setRestaurant] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState("overview");
    // Booking Flow Steps: 1: Date & Time, 2: Guests, 3: Interactive Table Map, 4: Summary & Confirm
    const [step, setStep] = useState(1);
    const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
    const [time, setTime] = useState("");
    const [guests, setGuests] = useState(2);
    const [selectedTable, setSelectedTable] = useState(null);
    const [bookedTableNumbers, setBookedTableNumbers] = useState([]);
    const [liveTables, setLiveTables] = useState([]);
    const [occasion, setOccasion] = useState("Date Night");
    const [specialRequests, setSpecialRequests] = useState("");
    const [submitting, setSubmitting] = useState(false);
    useEffect(() => {
        if (!slug)
            return;
        (async () => {
            setLoading(true);
            try {
                const data = await getRestaurantBySlug(slug);
                setRestaurant(data);
                if (data && data.availableSlots.length > 0) {
                    setTime(data.availableSlots[0]);
                }
            }
            catch (err) {
                console.error("Error loading restaurant:", err);
            }
            finally {
                setLoading(false);
            }
        })();
    }, [slug]);
    // Refresh live table availability whenever the date/time changes.
    useEffect(() => {
        if (!restaurant || !date || !time)
            return;
        (async () => {
            const restaurantId = restaurant.id || restaurant._id || restaurant.slug;
            const { tables, bookedTables } = await getRestaurantTables(restaurantId, date, time);
            if (tables.length > 0) {
                setLiveTables(tables);
            }
            setBookedTableNumbers(bookedTables);
            setSelectedTable((current) => {
                if (current && bookedTables.includes(current.tableNumber)) {
                    return null;
                }
                return current;
            });
        })();
    }, [restaurant, date, time]);
    if (loading || !restaurant) {
        return (_jsx("div", { className: "min-h-screen bg-[#0B0B0B] text-[#F5EBDD] flex items-center justify-center", children: _jsxs("div", { className: "text-center space-y-4", children: [_jsx("div", { className: "w-12 h-12 rounded-full border-2 border-[#D9A441] border-t-transparent animate-spin mx-auto" }), _jsx("p", { className: "text-xs text-[#A8A29E] uppercase tracking-widest", children: "Loading Culinary Experience..." })] }) }));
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
        }
        catch (err) {
            const backendMessage = err?.response?.data?.message;
            toast.error(backendMessage || "Reservation failed. Please try again.");
        }
        finally {
            setSubmitting(false);
        }
    };
    const galleryImages = (Array.isArray(restaurant.gallery) ? restaurant.gallery : [])
        .filter((img) => typeof img === "string" && img.length > 0 && img !== restaurant.image);
    return (_jsxs("div", { className: "min-h-screen bg-[#0B0B0B] text-[#F5EBDD] flex flex-col pt-20", children: [_jsx(Navbar, {}), _jsxs("section", { className: "relative h-[450px] w-full overflow-hidden bg-stone-900", children: [_jsx("img", { src: restaurant.image || galleryImages[0] || "", alt: restaurant.name, className: "w-full h-full object-cover brightness-75 scale-105" }), _jsx("div", { className: "absolute inset-0 bg-gradient-to-t from-[#0B0B0B] via-[#0B0B0B]/40 to-black/60" }), _jsxs("div", { className: "absolute bottom-10 left-0 right-0 max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-start md:items-end gap-6", children: [_jsxs("div", { className: "space-y-3 max-w-2xl", children: [_jsxs("div", { className: "flex flex-wrap items-center gap-2 text-xs font-bold text-[#D9A441]", children: [_jsx("span", { className: "px-3 py-1 rounded-full glass-pill border border-[#D9A441]/40 uppercase tracking-widest text-[10px]", children: restaurant.cuisine }), _jsx("span", { children: "\u2022" }), _jsx("span", { className: "text-[#F5EBDD] font-extrabold", children: restaurant.priceRange }), _jsx("span", { children: "\u2022" }), _jsxs("div", { className: "flex items-center gap-1", children: [_jsx(Star, { size: 13, className: "fill-[#D9A441]" }), _jsxs("span", { children: [restaurant.rating, " (", restaurant.reviewCount, " Reviews)"] })] })] }), _jsx("h1", { className: "font-display font-black text-3xl md:text-5xl text-[#F5EBDD]", children: restaurant.name }), _jsxs("p", { className: "text-xs md:text-sm text-[#A8A29E] flex items-center gap-2", children: [_jsx(MapPin, { size: 14, className: "text-[#FF6B35]" }), restaurant.address, " \u2022 Chef ", restaurant.chef] })] }), _jsx("button", { type: "button", onClick: () => {
                                    if (!user) {
                                        toast.error("Please register and login first to book a table.");
                                        navigate("/login", { state: { returnTo: `/restaurant/${slug}` } });
                                        return;
                                    }
                                    document.getElementById("book")?.scrollIntoView({ behavior: "smooth" });
                                }, className: "px-6 py-3 rounded-xl bg-gradient-to-r from-[#FF6B35] to-[#D9A441] text-[#0B0B0B] font-extrabold text-xs uppercase tracking-widest orange-glow hover:opacity-90 transition-all cursor-pointer shrink-0", children: user ? "Reserve Table" : "Login to Reserve" })] })] }), _jsxs("main", { className: "grow max-w-7xl w-full mx-auto px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start", children: [_jsxs("div", { className: "lg:col-span-7 space-y-10", children: [_jsxs("div", { className: "flex border-b border-white/10 gap-8 text-xs font-bold uppercase tracking-widest", children: [_jsx("button", { onClick: () => setActiveTab("overview"), className: `pb-3 transition-colors cursor-pointer ${activeTab === "overview" ? "text-[#D9A441] border-b-2 border-[#D9A441]" : "text-[#A8A29E] hover:text-[#F5EBDD]"}`, children: "Overview & Specs" }), _jsx("button", { onClick: () => setActiveTab("menu"), className: `pb-3 transition-colors cursor-pointer ${activeTab === "menu" ? "text-[#D9A441] border-b-2 border-[#D9A441]" : "text-[#A8A29E] hover:text-[#F5EBDD]"}`, children: "Menu Preview" }), _jsxs("button", { onClick: () => setActiveTab("reviews"), className: `pb-3 transition-colors cursor-pointer ${activeTab === "reviews" ? "text-[#D9A441] border-b-2 border-[#D9A441]" : "text-[#A8A29E] hover:text-[#F5EBDD]"}`, children: ["Guest Reviews (", restaurant.reviewCount, ")"] })] }), activeTab === "overview" && (_jsxs("div", { className: "space-y-8 animate-fade-in", children: [_jsxs("div", { className: "space-y-3", children: [_jsx("h3", { className: "font-display font-bold text-xl text-[#F5EBDD]", children: "About the Experience" }), _jsx("p", { className: "text-xs md:text-sm text-[#A8A29E] leading-relaxed font-light", children: restaurant.description })] }), galleryImages.length > 0 && _jsxs("div", { className: "space-y-3", children: [_jsx("h4", { className: "text-xs font-bold uppercase tracking-widest text-[#D9A441]", children: "Ambiance Gallery" }), _jsx("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-4", children: galleryImages.map((img, idx) => (_jsx("div", { className: "w-full h-64 rounded-xl overflow-hidden glass-card border border-white/10 group", children: _jsx("img", { src: img, alt: `Gallery ${idx}`, className: "w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" }) }, idx))) })] }), _jsxs("div", { className: "space-y-3", children: [_jsx("h4", { className: "text-xs font-bold uppercase tracking-widest text-[#D9A441]", children: "Features & Amenities" }), _jsx("div", { className: "flex flex-wrap gap-2", children: restaurant.amenities.map((item, idx) => (_jsxs("div", { className: "px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-[#F5EBDD] flex items-center gap-2", children: [_jsx(CheckCircle2, { size: 13, className: "text-[#22C55E]" }), _jsx("span", { children: item })] }, idx))) })] })] })), activeTab === "menu" && (_jsxs("div", { className: "space-y-6 animate-fade-in", children: [_jsx("h3", { className: "font-display font-bold text-xl text-[#F5EBDD]", children: "Chef's Signature Tasting Menu" }), restaurant.menu && restaurant.menu.length > 0 ? (_jsx("div", { className: "space-y-4", children: restaurant.menu.map((item, idx) => (_jsxs("div", { className: "p-4 rounded-xl glass-card border border-white/10 flex justify-between items-start", children: [_jsxs("div", { className: "space-y-1", children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx("span", { className: "text-[10px] uppercase font-bold text-[#D9A441] px-2 py-0.5 rounded bg-[#D9A441]/10", children: item.category }), _jsx("h4", { className: "font-bold text-sm text-[#F5EBDD]", children: item.name })] }), _jsx("p", { className: "text-xs text-[#A8A29E] font-light", children: item.description })] }), _jsx("span", { className: "font-display font-extrabold text-sm text-[#FF6B35]", children: item.price })] }, idx))) })) : (_jsx("p", { className: "text-xs text-[#A8A29E]", children: "Seasonal tasting menu updated daily by the executive chef." }))] })), activeTab === "reviews" && (_jsxs("div", { className: "space-y-6 animate-fade-in", children: [_jsx("h3", { className: "font-display font-bold text-xl text-[#F5EBDD]", children: "Verified Diner Experience" }), _jsx("div", { className: "space-y-4", children: _jsxs("div", { className: "p-4 rounded-xl glass-card border border-white/10 space-y-2", children: [_jsxs("div", { className: "flex justify-between items-center", children: [_jsx("span", { className: "font-bold text-xs text-[#F5EBDD]", children: "Marcus Vance" }), _jsx("span", { className: "text-xs text-[#D9A441]", children: "\u2605\u2605\u2605\u2605\u2605" })] }), _jsx("p", { className: "text-xs text-[#A8A29E] font-light", children: "\"Sensational dining experience! Table T1 had prime window views. Service was flawless.\"" })] }) })] }))] }), _jsxs("div", { id: "book", className: "lg:col-span-5 glass-panel p-6 md:p-8 rounded-3xl border border-[#D9A441]/40 gold-border-glow space-y-6 sticky top-28", children: [_jsxs("div", { className: "border-b border-white/10 pb-4 space-y-1", children: [_jsx("span", { className: "text-[10px] font-bold uppercase tracking-widest text-[#D9A441]", children: "Live Table Reservation" }), _jsx("h3", { className: "font-display font-bold text-xl text-[#F5EBDD]", children: "Reserve Your Moment" })] }), !user ? (_jsxs("div", { className: "p-6 rounded-2xl bg-white/5 border border-white/10 space-y-4 animate-fade-in text-center", children: [_jsx(ShieldAlert, { size: 36, className: "mx-auto text-[#D9A441]" }), _jsx("h4", { className: "font-display font-bold text-lg text-[#F5EBDD]", children: "Please register and login first to book a table." }), _jsx("p", { className: "text-xs text-[#A8A29E] leading-relaxed", children: "You need a FOODIES account to book a table. Register for free to unlock reservations, VIP perks, and manage your dining history." }), _jsx(Link, { to: "/register", state: { returnTo: `/restaurant/${slug}` }, className: "block w-full py-3 rounded-xl bg-gradient-to-r from-[#FF6B35] to-[#D9A441] text-[#0B0B0B] font-bold text-xs uppercase tracking-widest orange-glow text-center", children: "Register Now \u2014 It's Free" }), _jsxs("div", { className: "relative", children: [_jsx("div", { className: "absolute inset-0 flex items-center", children: _jsx("div", { className: "w-full border-t border-white/10" }) }), _jsx("span", { className: "relative px-3 bg-transparent text-[10px] uppercase font-bold text-[#A8A29E]", style: { backgroundColor: "var(--bg-card, #1C1C1E)" }, children: "Already a member?" })] }), _jsx(Link, { to: "/login", state: { returnTo: `/restaurant/${slug}` }, className: "block w-full py-3 rounded-xl border border-white/20 text-xs font-bold text-[#F5EBDD] uppercase text-center hover:bg-white/5 transition-colors", children: "Sign In to Your Account" }), _jsx("p", { className: "text-[10px] text-[#A8A29E]", children: "After signing in you will be returned here to complete your booking." })] })) : (_jsx(_Fragment, {})), user && (_jsxs("div", { className: "grid grid-cols-3 gap-2 text-center text-[10px] font-bold uppercase tracking-widest", children: [_jsx("div", { className: `py-1.5 rounded-lg border ${step === 1 ? "bg-[#D9A441] text-[#0B0B0B] border-[#D9A441]" : "bg-white/5 border-white/10 text-[#A8A29E]"}`, children: "1. Date & Time" }), _jsx("div", { className: `py-1.5 rounded-lg border ${step === 2 ? "bg-[#D9A441] text-[#0B0B0B] border-[#D9A441]" : "bg-white/5 border-white/10 text-[#A8A29E]"}`, children: "2. Select Table" }), _jsx("div", { className: `py-1.5 rounded-lg border ${step === 3 ? "bg-[#D9A441] text-[#0B0B0B] border-[#D9A441]" : "bg-white/5 border-white/10 text-[#A8A29E]"}`, children: "3. Confirm" })] })), user && step === 1 && (_jsxs("div", { className: "space-y-5 animate-fade-in", children: [_jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "block text-xs font-bold uppercase tracking-wider text-[#A8A29E]", children: "Choose Date" }), _jsx("input", { type: "date", value: date, onChange: (e) => setDate(e.target.value), className: "w-full p-3 rounded-xl bg-white/5 border border-white/10 text-xs text-[#F5EBDD] focus:border-[#D9A441]" })] }), _jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "block text-xs font-bold uppercase tracking-wider text-[#A8A29E]", children: "Party Size" }), _jsx("div", { className: "grid grid-cols-4 gap-2", children: [2, 4, 6, 8].map((g) => (_jsxs("button", { type: "button", onClick: () => setGuests(g), className: `py-2.5 rounded-xl text-xs font-bold border transition-all ${guests === g ? "bg-[#D9A441] text-[#0B0B0B] border-[#D9A441]" : "bg-white/5 border-white/10 text-[#A8A29E]"}`, children: [g, " Guests"] }, g))) })] }), _jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "block text-xs font-bold uppercase tracking-wider text-[#A8A29E]", children: "Available Time Slots" }), _jsx("div", { className: "grid grid-cols-3 gap-2", children: restaurant.availableSlots.map((slot) => {
                                                    const isFullyBooked = restaurant.fullyBookedSlots?.includes(slot);
                                                    return (_jsxs("button", { type: "button", disabled: isFullyBooked, onClick: () => setTime(slot), className: `py-2.5 rounded-xl text-xs font-bold border transition-all ${isFullyBooked
                                                            ? "bg-red-500/10 text-red-500 border-red-500/30 cursor-not-allowed line-through"
                                                            : time === slot
                                                                ? "bg-[#FF6B35] text-[#0B0B0B] border-[#FF6B35] orange-glow"
                                                                : "bg-white/5 border-white/10 text-[#F5EBDD] hover:border-[#D9A441]"}`, children: [slot, " ", isFullyBooked && "(Full)"] }, slot));
                                                }) })] }), _jsxs("button", { type: "button", onClick: () => setStep(2), className: "w-full py-3.5 rounded-xl bg-gradient-to-r from-[#FF6B35] to-[#D9A441] text-[#0B0B0B] font-extrabold text-xs uppercase tracking-widest orange-glow cursor-pointer flex items-center justify-center gap-2", children: [_jsx("span", { children: "Proceed to Interactive Table Map" }), _jsx(ChevronRight, { size: 16 })] })] })), user && step === 2 && (_jsxs("div", { className: "space-y-5 animate-fade-in", children: [(() => { const totalTables = (liveTables.length > 0 ? liveTables : restaurant.tables || []).length; const bookedCount = bookedTableNumbers.length; const allBooked = totalTables > 0 && bookedCount >= totalTables; return (_jsxs("div", { className: `flex items-center gap-3 px-4 py-3 rounded-xl border text-xs ${allBooked ? "bg-red-500/10 border-red-500/40 text-red-300" : bookedCount > 0 ? "bg-amber-500/10 border-amber-500/30 text-amber-200" : "bg-emerald-500/10 border-emerald-500/30 text-emerald-200"}`, children: [_jsx(ShieldAlert, { size: 16, className: "shrink-0" }), _jsxs("span", { children: [allBooked ? "All tables are booked for this slot. Please pick another date or time." : bookedCount > 0 ? `${bookedCount} of ${totalTables} table${totalTables === 1 ? "" : "s"} already booked for this slot — red tables are unavailable.` : `All ${totalTables} table${totalTables === 1 ? " is" : "s are"} available for this slot.`] })] })); })(), _jsx(TableMap, { tables: liveTables.length > 0 ? liveTables : restaurant.tables, selectedTable: selectedTable, onSelectTable: (table) => setSelectedTable(table), onBookedTable: (table) => toast.error(`Table ${table.tableNumber} has already been booked for this time slot. Please choose another table.`), bookedTableNumbers: bookedTableNumbers }), _jsxs("div", { className: "flex gap-3", children: [_jsx("button", { type: "button", onClick: () => setStep(1), className: "w-1/3 py-3 rounded-xl border border-white/20 text-xs font-bold text-[#A8A29E] uppercase cursor-pointer", children: "Back" }), _jsx("button", { type: "button", disabled: !selectedTable, onClick: () => setStep(3), className: "w-2/3 py-3 rounded-xl bg-[#D9A441] text-[#0B0B0B] font-extrabold text-xs uppercase tracking-widest cursor-pointer disabled:opacity-50", children: "Confirm Table & Review" })] })] })), user && step === 3 && (_jsxs("div", { className: "space-y-5 animate-fade-in text-xs", children: [_jsxs("div", { className: "p-4 rounded-xl bg-white/5 border border-white/10 space-y-3", children: [_jsxs("div", { className: "flex justify-between", children: [_jsx("span", { className: "text-[#A8A29E]", children: "Venue:" }), _jsx("span", { className: "font-bold text-[#F5EBDD]", children: restaurant.name })] }), _jsxs("div", { className: "flex justify-between", children: [_jsx("span", { className: "text-[#A8A29E]", children: "Date & Time:" }), _jsxs("span", { className: "font-bold text-[#D9A441]", children: [date, " @ ", time] })] }), _jsxs("div", { className: "flex justify-between", children: [_jsx("span", { className: "text-[#A8A29E]", children: "Guests:" }), _jsxs("span", { className: "font-bold text-[#F5EBDD]", children: [guests, " Diners"] })] }), _jsxs("div", { className: "flex justify-between", children: [_jsx("span", { className: "text-[#A8A29E]", children: "Selected Table:" }), _jsxs("span", { className: "font-bold text-[#FF6B35]", children: [selectedTable?.tableNumber, " (", selectedTable?.location, ")"] })] })] }), _jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "block text-[10px] font-bold uppercase tracking-wider text-[#A8A29E]", children: "Occasion" }), _jsxs("select", { value: occasion, onChange: (e) => setOccasion(e.target.value), className: "w-full p-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-[#F5EBDD]", children: [_jsx("option", { value: "Date Night", className: "bg-[#151515]", children: "\u2764\uFE0F Date Night" }), _jsx("option", { value: "Birthday", className: "bg-[#151515]", children: "\uD83C\uDF82 Birthday" }), _jsx("option", { value: "Family", className: "bg-[#151515]", children: "\uD83D\uDC68\u200D\uD83D\uDC69\u200D\uD83D\uDC67 Family Dinner" }), _jsx("option", { value: "Business", className: "bg-[#151515]", children: "\uD83D\uDCBC Business Meeting" })] })] }), _jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "block text-[10px] font-bold uppercase tracking-wider text-[#A8A29E]", children: "Special Requests (Optional)" }), _jsx("textarea", { rows: 2, value: specialRequests, onChange: (e) => setSpecialRequests(e.target.value), placeholder: "Dietary requirements, champagne toast...", className: "w-full p-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-[#F5EBDD]" })] }), _jsxs("div", { className: "p-4 rounded-xl bg-[#D9A441]/10 border border-[#D9A441]/40 text-[#D9A441] text-[11px] leading-relaxed", children: ["After finalizing, your reservation is sent to the restaurant owner for confirmation. You will see it in your dashboard with status ", _jsx("span", { className: "font-bold uppercase", children: "\"Pending\"" }), " until the owner confirms or cancels it."] }), _jsxs("div", { className: "flex gap-3 pt-2", children: [_jsx("button", { type: "button", onClick: () => setStep(2), className: "w-1/3 py-3 rounded-xl border border-white/20 text-xs font-bold text-[#A8A29E] uppercase cursor-pointer", children: "Change Table" }), _jsx("button", { type: "button", disabled: submitting, onClick: handleConfirmReservation, className: "w-2/3 py-3.5 rounded-xl bg-gradient-to-r from-[#FF6B35] to-[#D9A441] text-[#0B0B0B] font-extrabold text-xs uppercase tracking-widest orange-glow cursor-pointer disabled:opacity-50", children: submitting ? "Confirming..." : "Finalize Reservation" })] })] }))] })] }), _jsx(Footer, {})] }));
}
