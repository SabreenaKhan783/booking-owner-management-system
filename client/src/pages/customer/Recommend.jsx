import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState } from "react";
import Navbar from "../../components/layout/Navbar";
import Footer from "../../components/layout/Footer";
import RestaurantCard from "../../components/restaurant/RestaurantCard";
import { getRestaurantRecommendations } from "../../services/restaurantService";
import { Sparkles, Loader2, AlertTriangle, Utensils, Heart, RotateCcw } from "lucide-react";
const cuisines = ["Any", "Pakistani", "Lahori", "Mughlai", "Fast Food", "Multi-Cuisine", "Italian", "French"];
const budgets = ["Any", "$", "$$", "$$$", "$$$$"];
const occasions = ["Any", "Date Night", "Family Dinner", "Birthday", "Business", "Rooftop / Sunset", "Casual"];
const dietary = ["None", "Vegetarian", "Vegan", "Halal", "Gluten-Free", "Non-Veg / Grill"];
const quickPicks = [
    { label: "💑 Date Night", prefs: { cuisine: "Pakistani", budget: "$$$$", occasion: "Date Night", preferences: "romantic ambiance, rooftop or window view" } },
    { label: "👨‍👩‍👧 Family Dinner", prefs: { cuisine: "Mughlai", budget: "$$$$", occasion: "Family Dinner", dietary: "Non-Veg / Grill", preferences: "family seating, halal food" } },
    { label: "🌅 Rooftop Sunset", prefs: { cuisine: "Multi-Cuisine", budget: "$$$$", occasion: "Rooftop / Sunset", preferences: "city view at sunset" } },
];
export default function Recommend() {
    const [cuisine, setCuisine] = useState("Any");
    const [budget, setBudget] = useState("Any");
    const [location, setLocation] = useState("");
    const [occasion, setOccasion] = useState("Any");
    const [dietaryPref, setDietaryPref] = useState("None");
    const [partySize, setPartySize] = useState("Any");
    const [preferences, setPreferences] = useState("");
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const buildPrefs = (overrides = {}) => ({
        cuisine: overrides.cuisine !== undefined ? overrides.cuisine : cuisine !== "Any" ? cuisine : undefined,
        budget: overrides.budget !== undefined ? overrides.budget : budget !== "Any" ? budget : undefined,
        location: location.trim() || undefined,
        occasion: overrides.occasion !== undefined ? overrides.occasion : occasion !== "Any" ? occasion : undefined,
        dietary: overrides.dietary !== undefined ? overrides.dietary : dietaryPref !== "None" ? dietaryPref : undefined,
        partySize: overrides.partySize !== undefined ? overrides.partySize : partySize !== "Any" ? Number(String(partySize).replace("+", "")) : undefined,
        preferences: preferences.trim() || overrides.preferences,
    });
    const handleSubmit = async (e, overrides = {}) => {
        e?.preventDefault();
        setLoading(true);
        setError("");
        try {
            const data = await getRestaurantRecommendations(buildPrefs(overrides));
            setResults(data);
        }
        catch (err) {
            console.error("Recommendation error:", err);
            setError(err?.response?.data?.message || "We couldn't reach the recommendation engine. Please try again.");
            setResults([]);
        }
        finally {
            setLoading(false);
        }
    };
    const applyQuickPick = (prefs) => {
        setCuisine(prefs.cuisine || "Any");
        setBudget(prefs.budget || "Any");
        setOccasion(prefs.occasion || "Any");
        setDietaryPref(prefs.dietary || "None");
        setPreferences(prefs.preferences || "");
        setResults([]);
        handleSubmit(undefined, prefs);
    };
    const selectClass = "w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-xs text-[#F5EBDD] focus:border-[#D9A441] cursor-pointer appearance-none";
    return (_jsxs("div", { className: "min-h-screen flex flex-col", style: { backgroundColor: "var(--bg-base)", color: "var(--text-primary)" }, children: [_jsx(Navbar, {}), _jsxs("main", { className: "grow max-w-7xl w-full mx-auto px-6 pt-28 pb-16 space-y-10", children: [_jsxs("div", { className: "text-center space-y-3 max-w-2xl mx-auto", children: [_jsxs("span", { className: "inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-pill border border-[#D9A441]/40 text-[#D9A441] text-[10px] font-bold uppercase tracking-widest", children: [_jsx(Sparkles, { size: 13, className: "text-[#FF6B35]" }), "Powered by Gemini AI"] }), _jsxs("h1", { className: "font-display font-black text-3xl md:text-5xl text-[#F5EBDD] tracking-tight", children: ["AI Picks for ", _jsx("span", { className: "gold-gradient-text", children: "Your Perfect Table" })] }), _jsx("p", { className: "text-xs text-[#A8A29E] font-light max-w-lg mx-auto leading-relaxed", children: "Tell us your craving \u2014 cuisine, budget, mood and more. Gemini will match you against restaurants actually in our catalog, so every pick is bookable." })] }), _jsx("div", { className: "flex flex-wrap justify-center gap-3", children: quickPicks.map((q) => (_jsx("button", { onClick: () => applyQuickPick(q.prefs), disabled: loading, className: "px-4 py-2.5 rounded-xl glass-panel border border-white/15 text-xs font-semibold text-[#F5EBDD] hover:border-[#D9A441]/60 transition-all cursor-pointer disabled:opacity-50", children: q.label }, q.label))) }), _jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-12 gap-10 items-start", children: [_jsxs("aside", { className: "lg:col-span-4 glass-panel p-6 rounded-2xl border border-white/10 space-y-4 sticky top-28", children: [_jsxs("h3", { className: "font-display font-bold text-sm text-[#F5EBDD] flex items-center gap-2", children: [_jsx(Heart, { size: 15, className: "text-[#FF6B35]" }), "Your Preferences"] }), _jsxs("form", { onSubmit: (e) => handleSubmit(e), className: "space-y-4", children: [_jsxs("div", { className: "space-y-1.5", children: [_jsx("label", { className: "block text-[10px] font-bold uppercase tracking-widest text-[#A8A29E]", children: "Cuisine" }), _jsx("select", { value: cuisine, onChange: (e) => setCuisine(e.target.value), className: selectClass, children: cuisines.map((c) => (_jsx("option", { value: c, className: "bg-[#151515]", children: c }, c))) })] }), _jsxs("div", { className: "space-y-1.5", children: [_jsx("label", { className: "block text-[10px] font-bold uppercase tracking-widest text-[#A8A29E]", children: "Budget / Price Range" }), _jsx("div", { className: "grid grid-cols-5 gap-1.5", children: budgets.map((b) => (_jsx("button", { type: "button", onClick: () => setBudget(b), className: `py-2 rounded-lg text-[11px] font-bold transition-all ${budget === b ? "bg-[#D9A441] text-[#0B0B0B]" : "bg-white/5 border border-white/10 text-[#A8A29E] hover:text-[#F5EBDD]"}`, children: b }, b))) })] }), _jsxs("div", { className: "space-y-1.5", children: [_jsx("label", { className: "block text-[10px] font-bold uppercase tracking-widest text-[#A8A29E]", children: "Location / City" }), _jsx("input", { type: "text", value: location, onChange: (e) => setLocation(e.target.value), placeholder: "e.g. Lahore, Karachi, Hyderabad", className: "w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-xs text-[#F5EBDD] placeholder-[#A8A29E]/50 focus:border-[#D9A441]" })] }), _jsxs("div", { className: "space-y-1.5", children: [_jsx("label", { className: "block text-[10px] font-bold uppercase tracking-widest text-[#A8A29E]", children: "Occasion" }), _jsx("select", { value: occasion, onChange: (e) => setOccasion(e.target.value), className: selectClass, children: occasions.map((o) => (_jsx("option", { value: o, className: "bg-[#151515]", children: o }, o))) })] }), _jsxs("div", { className: "space-y-1.5", children: [_jsx("label", { className: "block text-[10px] font-bold uppercase tracking-widest text-[#A8A29E]", children: "Dietary Preference" }), _jsx("select", { value: dietaryPref, onChange: (e) => setDietaryPref(e.target.value), className: selectClass, children: dietary.map((d) => (_jsx("option", { value: d, className: "bg-[#151515]", children: d }, d))) })] }), _jsxs("div", { className: "space-y-1.5", children: [_jsx("label", { className: "block text-[10px] font-bold uppercase tracking-widest text-[#A8A29E]", children: "Party Size" }), _jsx("select", { value: partySize, onChange: (e) => setPartySize(e.target.value), className: selectClass, children: ["Any", "2", "4", "6", "8", "10+"].map((p) => (_jsx("option", { value: p, className: "bg-[#151515]", children: p === "Any" ? "Any" : `${p} Guests` }, p))) })] }), _jsxs("div", { className: "space-y-1.5", children: [_jsx("label", { className: "block text-[10px] font-bold uppercase tracking-widest text-[#A8A29E]", children: "Other Preferences" }), _jsx("textarea", { value: preferences, onChange: (e) => setPreferences(e.target.value), rows: 3, placeholder: "e.g. live music, quiet corner, birthday dessert, halal only...", className: "w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-xs text-[#F5EBDD] placeholder-[#A8A29E]/50 focus:border-[#D9A441] resize-none" })] }), _jsx("button", { type: "submit", disabled: loading, className: "w-full py-3.5 rounded-xl bg-gradient-to-r from-[#FF6B35] to-[#D9A441] text-[#0B0B0B] font-extrabold text-xs uppercase tracking-widest orange-glow flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed", children: loading ? (_jsxs(_Fragment, { children: [_jsx(Loader2, { size: 15, className: "animate-spin" }), _jsx("span", { children: "Gemini is Deciding..." })] })) : (_jsxs(_Fragment, { children: [_jsx(Sparkles, { size: 15 }), _jsx("span", { children: "Get AI Recommendations" })] })) })] })] }), _jsxs("section", { className: "lg:col-span-8 space-y-6 min-h-[300px]", children: [loading && (_jsx("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-6", children: Array.from({ length: 4 }).map((_, i) => (_jsx("div", { className: "h-96 rounded-2xl bg-white/5 animate-pulse border border-white/10" }, i))) })), !loading && error && (_jsxs("div", { className: "p-10 text-center rounded-2xl glass-panel border border-red-500/30 space-y-4", children: [_jsx(AlertTriangle, { size: 40, className: "mx-auto text-red-400" }), _jsx("h3", { className: "font-display font-bold text-lg text-[#F5EBDD]", children: "Something Went Wrong" }), _jsx("p", { className: "text-xs text-[#A8A29E] max-w-md mx-auto", children: error }), _jsxs("button", { onClick: () => handleSubmit(), className: "px-5 py-2.5 rounded-xl bg-[#D9A441] text-[#0B0B0B] font-bold text-xs uppercase tracking-wider flex items-center gap-2 mx-auto cursor-pointer", children: [_jsx(RotateCcw, { size: 13 }), "Try Again"] })] })), !loading && !error && results.length === 0 && (_jsxs("div", { className: "p-12 text-center rounded-2xl glass-panel border border-white/10 space-y-4", children: [_jsx(Utensils, { size: 40, className: "mx-auto text-[#A8A29E]" }), _jsx("h3", { className: "font-display font-bold text-xl text-[#F5EBDD]", children: "Fill in Your Preferences" }), _jsx("p", { className: "text-xs text-[#A8A29E] max-w-sm mx-auto", children: "Pick a cuisine, budget or occasion on the left \u2014 or tap one of the quick picks above \u2014 and see which of our restaurants Gemini recommends for you." })] })), !loading && !error && results.length > 0 && (_jsxs(_Fragment, { children: [_jsxs("div", { className: "flex items-center justify-between border-b border-white/10 pb-4", children: [_jsxs("div", { children: [_jsx("span", { className: "text-[10px] font-bold uppercase tracking-widest text-[#D9A441]", children: "AI Curated Matches" }), _jsx("h2", { className: "font-display font-bold text-2xl text-[#F5EBDD]", children: "Recommended For You" })] }), _jsxs("span", { className: "text-[10px] font-bold text-[#A8A29E] uppercase tracking-widest", children: [results.length, " pick", results.length > 1 ? "s" : ""] })] }), _jsx("div", { className: "grid grid-cols-1 xl:grid-cols-2 gap-7 items-stretch", children: results.map((rec) => (_jsxs("div", { className: "flex flex-col gap-3 h-[540px]", children: [_jsxs("div", { className: "glass-panel rounded-2xl border border-[#D9A441]/30 p-4 space-y-2 shrink-0", children: [_jsxs("div", { className: "flex items-center justify-between gap-3", children: [_jsxs("span", { className: "text-[10px] font-bold uppercase tracking-widest text-[#A8A29E] flex items-center gap-1.5", children: [_jsx(Sparkles, { size: 12, className: "text-[#FF6B35]" }), "Why it matches:"] }), _jsxs("span", { className: "px-3 py-1 rounded-lg bg-[#D9A441]/15 border border-[#D9A441]/40 text-[#D9A441] text-[11px] font-extrabold", children: [rec.score, "/10"] })] }), _jsx("p", { className: "text-xs text-[#F5EBDD]/90 leading-relaxed font-light", children: rec.reason })] }), _jsx("div", { className: "flex-1 min-h-0", children: _jsx(RestaurantCard, { restaurant: rec }) })] }, rec.restaurantId || rec.id))) })] }))] })] })] }), _jsx(Footer, {})] }));
}
