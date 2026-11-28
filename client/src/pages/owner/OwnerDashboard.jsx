import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { useAppContext } from "../../context/AppContext";
import Navbar from "../../components/layout/Navbar";
import Footer from "../../components/layout/Footer";
import Loader from "../../components/layout/Loader";
import { CalendarIcon, SettingsIcon, StoreIcon, Armchair } from "lucide-react";
import RestaurantWizard from "../../components/owner/RestaurantWizard";
import PendingApproval from "../../components/owner/PendingApproval";
import RequestRejected from "../../components/owner/RequestRejected";
import OwnerBookings from "../../components/owner/OwnerBookings";
import OwnerProfileDetails from "../../components/owner/OwnerProfileDetails";
import OwnerTables from "../../components/owner/OwnerTables";
import api from "../../lib/api";
import toast from "react-hot-toast";

const TABS = ["bookings", "tables", "details"];

export default function OwnerDashboard() {
    const { logout } = useAppContext();
    const [searchParams] = useSearchParams();
    const [restaurant, setRestaurant] = useState(null);
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState("bookings");

    // Deep links like /owner/dashboard?tab=tables
    useEffect(() => {
        const tab = searchParams.get("tab");
        if (tab && TABS.includes(tab)) setActiveTab(tab);
    }, [searchParams]);

    const fetchOwnerData = async () => {
        try {
            setLoading(true);
            const res = await api.get("/owner/restaurant");
            setRestaurant(res.data);
            if (res.data) {
                const bookingsRes = await api.get("/owner/bookings", {
                    headers: { "Cache-Control": "no-cache" },
                });
                setBookings(bookingsRes.data);
            }
        } catch (error) {
            toast.error(error?.response?.data?.message || "Failed to load dashboard data");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOwnerData();
    }, []);

    if (loading) {
        return <Loader text="Loading Owner Dashboard..." />;
    }

    return (
        <div className="min-h-screen bg-surface flex flex-col pt-20">
            <Navbar />

            <main className="grow max-w-7xl w-full mx-auto px-6 md:px-10 py-12">
                {/* Heading */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-outline-variant/10 pb-8 mb-8 text-left">
                    <div>
                        <h1 className="font-display text-2xl md:text-3xl font-medium text-primary flex items-center gap-2">
                            <StoreIcon size={28} className="text-secondary" /> Restaurant Portal
                        </h1>
                        <p className="text-xs text-black/55 mt-1.5">
                            Review capacity limits, process live reservations, and update your restaurant profile.
                        </p>
                        {restaurant?.status === "approved" && (
                            <span className="inline-block mt-2 text-[9px] font-bold tracking-widest uppercase px-2 py-0.5 rounded-sm bg-green-100 text-green-800">
                                Approved
                            </span>
                        )}
                    </div>
                    <button
                        onClick={logout}
                        className="bg-error-container hover:bg-error-container/85 text-error px-4 py-2 text-[10px] font-medium tracking-widest uppercase transition-colors rounded-sm cursor-pointer"
                    >
                        Sign Out
                    </button>
                </div>

                {/* Case 1: No Restaurant Setup Profile */}
                {!restaurant ? (
                    <RestaurantWizard setRestaurant={setRestaurant} />
                ) : restaurant.status === "pending" ? (
                    <PendingApproval restaurant={restaurant} />
                ) : restaurant.status === "rejected" ? (
                    <div className="space-y-10">
                        <RequestRejected restaurant={restaurant} />
                        {/* Editing a rejected restaurant resubmits it for admin review */}
                        <OwnerProfileDetails restaurant={restaurant} setRestaurant={setRestaurant} />
                    </div>
                ) : (
                    /* Approved - Full Dashboard Panel */
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                        {/* Tab Navigation Sidebar */}
                        <aside className="lg:col-span-3 space-y-6 bg-white border border-outline-variant/20 p-6 rounded-md shadow-sm h-fit">
                            <nav className="flex flex-col gap-1.5">
                                <button
                                    onClick={() => setActiveTab("bookings")}
                                    className={`w-full flex items-center gap-3 px-4 py-3 text-xs font-medium tracking-wider uppercase text-left rounded-sm cursor-pointer transition-colors ${
                                        activeTab === "bookings" ? "bg-primary text-white" : "text-black/55 hover:bg-surface"
                                    }`}
                                >
                                    <CalendarIcon size={14} />
                                    Bookings ({bookings.length})
                                </button>

                                <button
                                    onClick={() => setActiveTab("tables")}
                                    className={`w-full flex items-center gap-3 px-4 py-3 text-xs font-medium tracking-wider uppercase text-left rounded-sm cursor-pointer transition-colors ${
                                        activeTab === "tables" ? "bg-primary text-white" : "text-black/55 hover:bg-surface"
                                    }`}
                                >
                                    <Armchair size={14} />
                                    Tables
                                </button>

                                <button
                                    onClick={() => setActiveTab("details")}
                                    className={`w-full flex items-center gap-3 px-4 py-3 text-xs font-medium tracking-wider uppercase text-left rounded-sm cursor-pointer transition-colors ${
                                        activeTab === "details" ? "bg-primary text-white" : "text-black/55 hover:bg-surface"
                                    }`}
                                >
                                    <SettingsIcon size={14} />
                                    Profile Details
                                </button>
                            </nav>
                        </aside>

                        {/* Content Area */}
                        <div className="lg:col-span-9 space-y-8">
                            {activeTab === "bookings" && (
                                <OwnerBookings bookings={bookings} setBookings={setBookings} totalSeats={restaurant.totalSeats} />
                            )}

                            {activeTab === "tables" && <OwnerTables />}

                            {activeTab === "details" && <OwnerProfileDetails restaurant={restaurant} setRestaurant={setRestaurant} />}
                        </div>
                    </div>
                )}
            </main>

            <Footer />
        </div>
    );
}
