import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import Navbar from "../../components/layout/Navbar";
import Footer from "../../components/layout/Footer";
import RestaurantCard from "../../components/restaurant/RestaurantCard";
import { getRestaurants } from "../../services/restaurantService";
import { Search as SearchIcon, SlidersHorizontal, X, Utensils } from "lucide-react";
export default function Search() {
    const [searchParams, setSearchParams] = useSearchParams();
    const [restaurants, setRestaurants] = useState([]);
    const [loading, setLoading] = useState(true);
    const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
    // Filters state
    const [searchQuery, setSearchQuery] = useState(searchParams.get("search") || "");
    const [selectedCuisine, setSelectedCuisine] = useState(searchParams.get("cuisine") || "All");
    const [selectedPrice, setSelectedPrice] = useState(searchParams.get("priceRange") || "All");
    const [minRating, setMinRating] = useState(Number(searchParams.get("rating")) || 0);
    const [selectedVibe, setSelectedVibe] = useState(searchParams.get("vibe") || "All");
    const [sortBy, setSortBy] = useState(searchParams.get("sort") || "recommended");
    const cuisinesList = ["All", "Pakistani", "Italian", "French", "Mughlai"];
    const priceList = ["All", "$", "$$", "$$$", "$$$$"];
    const vibesList = [
        { label: "All Vibes", value: "All" },
        { label: "❤️ Date Night", value: "date-night" },
        { label: "🎂 Birthday", value: "birthday" },
        { label: "👨‍👩‍👧 Family", value: "family" },
        { label: "💼 Business", value: "business" },
        { label: "🌅 Sunset Rooftop", value: "sunset" }
    ];
    const fetchFilteredData = async () => {
        setLoading(true);
        try {
            const data = await getRestaurants({
                search: searchQuery,
                cuisine: selectedCuisine !== "All" ? selectedCuisine : undefined,
                priceRange: selectedPrice !== "All" ? selectedPrice : undefined,
                rating: minRating > 0 ? minRating : undefined,
                vibe: selectedVibe !== "All" ? selectedVibe : undefined,
                sort: sortBy !== "recommended" ? sortBy : undefined
            });
            setRestaurants(data);
        }
        catch (e) {
            console.error("Error loading restaurants:", e);
        }
        finally {
            setLoading(false);
        }
    };
    useEffect(() => {
        fetchFilteredData();
    }, [searchQuery, selectedCuisine, selectedPrice, minRating, selectedVibe, sortBy]);
    const handleResetFilters = () => {
        setSearchQuery("");
        setSelectedCuisine("All");
        setSelectedPrice("All");
        setMinRating(0);
        setSelectedVibe("All");
        setSortBy("recommended");
        setSearchParams({});
    };
    return (_jsxs("div", { className: "min-h-screen bg-[#0B0B0B] text-[#F5EBDD] flex flex-col pt-24", children: [_jsx(Navbar, {}), _jsxs("main", { className: "grow max-w-7xl w-full mx-auto px-6 py-8 space-y-8", children: [_jsxs("div", { className: "flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-white/10 pb-6", children: [_jsxs("div", { children: [_jsx("span", { className: "text-[10px] font-bold uppercase tracking-widest text-[#D9A441]", children: "Luxury Dining Catalog" }), _jsx("h1", { className: "font-display font-bold text-3xl md:text-4xl text-[#F5EBDD]", children: "Explore Restaurants" }), _jsxs("p", { className: "text-xs text-[#A8A29E] mt-1", children: ["Found ", _jsx("span", { className: "text-[#D9A441] font-bold", children: restaurants.length }), " exceptional dining venues matching your preferences."] })] }), _jsxs("div", { className: "flex items-center gap-3 w-full md:w-auto", children: [_jsxs("button", { onClick: () => setMobileFilterOpen(true), className: "lg:hidden px-4 py-2.5 rounded-xl glass-panel border border-white/15 text-xs font-semibold flex items-center gap-2 text-[#F5EBDD]", children: [_jsx(SlidersHorizontal, { size: 14, className: "text-[#D9A441]" }), _jsx("span", { children: "Filters" })] }), _jsxs("div", { className: "flex items-center gap-2 bg-white/5 border border-white/10 px-3 py-2 rounded-xl text-xs grow md:grow-0", children: [_jsx("span", { className: "text-[#A8A29E] font-medium hidden sm:inline", children: "Sort:" }), _jsxs("select", { value: sortBy, onChange: (e) => setSortBy(e.target.value), className: "bg-transparent text-[#F5EBDD] font-bold focus:outline-none cursor-pointer", children: [_jsx("option", { value: "recommended", className: "bg-[#151515]", children: "Recommended" }), _jsx("option", { value: "rating", className: "bg-[#151515]", children: "Highest Rating" }), _jsx("option", { value: "price_low", className: "bg-[#151515]", children: "Price: Low to High" }), _jsx("option", { value: "price_high", className: "bg-[#151515]", children: "Price: High to Low" })] })] })] })] }), _jsx("div", { className: "relative glass-panel rounded-2xl p-2 border border-white/15 shadow-lg", children: _jsxs("div", { className: "relative flex items-center", children: [_jsx(SearchIcon, { size: 18, className: "absolute left-4 text-[#D9A441]" }), _jsx("input", { type: "text", value: searchQuery, onChange: (e) => setSearchQuery(e.target.value), placeholder: "Search by restaurant name, chef, location or tags (e.g. Rooftop, Romantic)...", className: "w-full pl-12 pr-10 py-3 bg-transparent text-sm text-[#F5EBDD] placeholder-[#A8A29E]/60 focus:outline-none" }), searchQuery && (_jsx("button", { onClick: () => setSearchQuery(""), className: "absolute right-4 p-1 text-[#A8A29E] hover:text-[#F5EBDD]", children: _jsx(X, { size: 16 }) }))] }) }), _jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-12 gap-8 items-start", children: [_jsxs("aside", { className: "hidden lg:block lg:col-span-3 glass-panel p-6 rounded-2xl border border-white/10 space-y-6 sticky top-28", children: [_jsxs("div", { className: "flex items-center justify-between border-b border-white/10 pb-4", children: [_jsxs("h3", { className: "font-display font-bold text-sm text-[#F5EBDD] flex items-center gap-2", children: [_jsx(SlidersHorizontal, { size: 15, className: "text-[#D9A441]" }), "Filter Dining"] }), _jsx("button", { onClick: handleResetFilters, className: "text-[10px] font-bold uppercase tracking-wider text-[#FF6B35] hover:underline", children: "Reset All" })] }), _jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "block text-[10px] font-bold uppercase tracking-widest text-[#A8A29E]", children: "Cuisine Type" }), _jsx("div", { className: "space-y-1.5 max-h-48 overflow-y-auto pr-1", children: cuisinesList.map((c) => (_jsx("button", { onClick: () => setSelectedCuisine(c), className: `w-full text-left px-3 py-1.5 rounded-lg text-xs font-medium transition-colors flex items-center justify-between ${selectedCuisine === c
                                                        ? "bg-[#D9A441] text-[#0B0B0B] font-bold"
                                                        : "text-[#A8A29E] hover:bg-white/5 hover:text-[#F5EBDD]"}`, children: _jsx("span", { children: c }) }, c))) })] }), _jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "block text-[10px] font-bold uppercase tracking-widest text-[#A8A29E]", children: "Occasion & Vibe" }), _jsx("div", { className: "space-y-1.5", children: vibesList.map((v) => (_jsx("button", { onClick: () => setSelectedVibe(v.value), className: `w-full text-left px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${selectedVibe === v.value
                                                        ? "bg-[#FF6B35] text-[#0B0B0B] font-bold"
                                                        : "text-[#A8A29E] hover:bg-white/5 hover:text-[#F5EBDD]"}`, children: v.label }, v.value))) })] }), _jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "block text-[10px] font-bold uppercase tracking-widest text-[#A8A29E]", children: "Price Tier" }), _jsx("div", { className: "grid grid-cols-5 gap-1", children: priceList.map((p) => (_jsx("button", { onClick: () => setSelectedPrice(p), className: `py-2 rounded-lg text-xs font-bold transition-all text-center ${selectedPrice === p
                                                        ? "bg-[#D9A441] text-[#0B0B0B]"
                                                        : "bg-white/5 border border-white/10 text-[#A8A29E] hover:text-[#F5EBDD]"}`, children: p }, p))) })] }), _jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "block text-[10px] font-bold uppercase tracking-widest text-[#A8A29E]", children: "Minimum Rating" }), _jsx("div", { className: "flex items-center gap-2", children: [0, 4.0, 4.5, 4.8].map((r) => (_jsx("button", { onClick: () => setMinRating(r), className: `px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${minRating === r
                                                        ? "bg-[#D9A441] text-[#0B0B0B]"
                                                        : "bg-white/5 border border-white/10 text-[#A8A29E]"}`, children: r === 0 ? "Any" : `${r}★` }, r))) })] })] }), _jsx("div", { className: "lg:col-span-9 space-y-6", children: loading ? (_jsx("div", { className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6", children: Array.from({ length: 6 }).map((_, i) => (_jsx("div", { className: "h-80 rounded-2xl bg-white/5 animate-pulse border border-white/10" }, i))) })) : restaurants.length > 0 ? (_jsx("div", { className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6", children: restaurants.map((r) => (_jsx(RestaurantCard, { restaurant: r }, r.id))) })) : (_jsxs("div", { className: "p-12 text-center rounded-2xl glass-panel border border-white/10 space-y-4", children: [_jsx(Utensils, { size: 40, className: "mx-auto text-[#A8A29E]" }), _jsx("h3", { className: "font-display font-bold text-xl text-[#F5EBDD]", children: "No Restaurants Found" }), _jsx("p", { className: "text-xs text-[#A8A29E] max-w-sm mx-auto", children: "We couldn't find any dining options matching your filter criteria. Try adjusting your search or resetting filters." }), _jsx("button", { onClick: handleResetFilters, className: "px-5 py-2.5 rounded-xl bg-[#D9A441] text-[#0B0B0B] font-bold text-xs uppercase tracking-wider cursor-pointer", children: "Reset Filters" })] })) })] })] }), mobileFilterOpen && (_jsx("div", { className: "fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex justify-end", children: _jsxs("div", { className: "w-full max-w-xs h-full bg-[#151515] p-6 space-y-6 overflow-y-auto border-l border-white/10", children: [_jsxs("div", { className: "flex justify-between items-center border-b border-white/10 pb-4", children: [_jsx("h3", { className: "font-display font-bold text-base text-[#F5EBDD]", children: "Filters" }), _jsx("button", { onClick: () => setMobileFilterOpen(false), className: "p-1 text-[#A8A29E]", children: _jsx(X, { size: 20 }) })] }), _jsxs("div", { className: "space-y-4", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-xs font-bold text-[#A8A29E] uppercase mb-2", children: "Cuisine" }), _jsx("select", { value: selectedCuisine, onChange: (e) => setSelectedCuisine(e.target.value), className: "w-full p-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-[#F5EBDD]", children: cuisinesList.map((c) => (_jsx("option", { value: c, className: "bg-[#151515]", children: c }, c))) })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-xs font-bold text-[#A8A29E] uppercase mb-2", children: "Occasion / Vibe" }), _jsx("select", { value: selectedVibe, onChange: (e) => setSelectedVibe(e.target.value), className: "w-full p-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-[#F5EBDD]", children: vibesList.map((v) => (_jsx("option", { value: v.value, className: "bg-[#151515]", children: v.label }, v.value))) })] }), _jsx("button", { onClick: () => setMobileFilterOpen(false), className: "w-full py-3 rounded-xl bg-[#D9A441] text-[#0B0B0B] font-bold text-xs uppercase", children: "Apply Filters" })] })] }) })), _jsx(Footer, {})] }));
}
