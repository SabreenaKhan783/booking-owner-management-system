import { useState } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import RestaurantCard from "../components/RestaurantCard";
import { getRestaurantRecommendations } from "../services/restaurantService";
import type { RecommendedRestaurant } from "../services/restaurantService";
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
  const [preferences, setPreferences] = useState("");

  const [results, setResults] = useState<RecommendedRestaurant[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const buildPrefs = (overrides: Partial<Record<"cuisine" | "budget" | "location" | "occasion" | "dietary" | "preferences", string>> = {}) => ({
    cuisine: overrides.cuisine !== undefined ? overrides.cuisine : cuisine !== "Any" ? cuisine : undefined,
    budget: overrides.budget !== undefined ? overrides.budget : budget !== "Any" ? budget : undefined,
    location: location.trim() || undefined,
    occasion: overrides.occasion !== undefined ? overrides.occasion : occasion !== "Any" ? occasion : undefined,
    dietary: overrides.dietary !== undefined ? overrides.dietary : dietaryPref !== "None" ? dietaryPref : undefined,
    preferences: preferences.trim() || (overrides.preferences as string | undefined),
  });

  const handleSubmit = async (e?: React.FormEvent, overrides: Parameters<typeof buildPrefs>[0] = {}) => {
    e?.preventDefault();
    setLoading(true);
    setError("");
    try {
      const data = await getRestaurantRecommendations(buildPrefs(overrides));
      setResults(data);
    } catch (err: any) {
      console.error("Recommendation error:", err);
      setError(err?.response?.data?.message || "We couldn't reach the recommendation engine. Please try again.");
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const applyQuickPick = (prefs: typeof quickPicks[number]["prefs"]) => {
    setCuisine(prefs.cuisine || "Any");
    setBudget(prefs.budget || "Any");
    setOccasion(prefs.occasion || "Any");
    setDietaryPref(prefs.dietary || "None");
    setPreferences(prefs.preferences || "");
    setResults([]);
    handleSubmit(undefined, prefs);
  };

  const selectClass =
    "w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-xs text-[#F5EBDD] focus:border-[#D9A441] cursor-pointer appearance-none";

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: "var(--bg-base)", color: "var(--text-primary)" }}>
      <Navbar />

      <main className="grow max-w-7xl w-full mx-auto px-6 pt-28 pb-16 space-y-10">
        {/* Header */}
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-pill border border-[#D9A441]/40 text-[#D9A441] text-[10px] font-bold uppercase tracking-widest">
            <Sparkles size={13} className="text-[#FF6B35]" />
            Powered by Gemini AI
          </span>
          <h1 className="font-display font-black text-3xl md:text-5xl text-[#F5EBDD] tracking-tight">
            AI Picks for <span className="gold-gradient-text">Your Perfect Table</span>
          </h1>
          <p className="text-xs text-[#A8A29E] font-light max-w-lg mx-auto leading-relaxed">
            Tell us your craving — cuisine, budget, mood and more. Gemini will match you against restaurants
            actually in our catalog, so every pick is bookable.
          </p>
        </div>

        {/* Quick picks */}
        <div className="flex flex-wrap justify-center gap-3">
          {quickPicks.map((q) => (
            <button
              key={q.label}
              onClick={() => applyQuickPick(q.prefs)}
              disabled={loading}
              className="px-4 py-2.5 rounded-xl glass-panel border border-white/15 text-xs font-semibold text-[#F5EBDD] hover:border-[#D9A441]/60 transition-all cursor-pointer disabled:opacity-50"
            >
              {q.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Preference Form */}
          <aside className="lg:col-span-4 glass-panel p-6 rounded-2xl border border-white/10 space-y-4 sticky top-28">
            <h3 className="font-display font-bold text-sm text-[#F5EBDD] flex items-center gap-2">
              <Heart size={15} className="text-[#FF6B35]" />
              Your Preferences
            </h3>

            <form onSubmit={(e) => handleSubmit(e)} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-[10px] font-bold uppercase tracking-widest text-[#A8A29E]">Cuisine</label>
                <select value={cuisine} onChange={(e) => setCuisine(e.target.value)} className={selectClass}>
                  {cuisines.map((c) => (
                    <option key={c} value={c} className="bg-[#151515]">{c}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-[10px] font-bold uppercase tracking-widest text-[#A8A29E]">Budget / Price Range</label>
                <div className="grid grid-cols-5 gap-1.5">
                  {budgets.map((b) => (
                    <button
                      key={b}
                      type="button"
                      onClick={() => setBudget(b)}
                      className={`py-2 rounded-lg text-[11px] font-bold transition-all ${
                        budget === b ? "bg-[#D9A441] text-[#0B0B0B]" : "bg-white/5 border border-white/10 text-[#A8A29E] hover:text-[#F5EBDD]"
                      }`}
                    >
                      {b}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-[10px] font-bold uppercase tracking-widest text-[#A8A29E]">Location / City</label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Lahore, Karachi, Hyderabad"
                  className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-xs text-[#F5EBDD] placeholder-[#A8A29E]/50 focus:border-[#D9A441]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-[10px] font-bold uppercase tracking-widest text-[#A8A29E]">Occasion</label>
                <select value={occasion} onChange={(e) => setOccasion(e.target.value)} className={selectClass}>
                  {occasions.map((o) => (
                    <option key={o} value={o} className="bg-[#151515]">{o}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-[10px] font-bold uppercase tracking-widest text-[#A8A29E]">Dietary Preference</label>
                <select value={dietaryPref} onChange={(e) => setDietaryPref(e.target.value)} className={selectClass}>
                  {dietary.map((d) => (
                    <option key={d} value={d} className="bg-[#151515]">{d}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-[10px] font-bold uppercase tracking-widest text-[#A8A29E]">Other Preferences</label>
                <textarea
                  value={preferences}
                  onChange={(e) => setPreferences(e.target.value)}
                  rows={3}
                  placeholder="e.g. live music, quiet corner, birthday dessert, halal only..."
                  className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-xs text-[#F5EBDD] placeholder-[#A8A29E]/50 focus:border-[#D9A441] resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#FF6B35] to-[#D9A441] text-[#0B0B0B] font-extrabold text-xs uppercase tracking-widest orange-glow flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <Loader2 size={15} className="animate-spin" />
                    <span>Gemini is Deciding...</span>
                  </>
                ) : (
                  <>
                    <Sparkles size={15} />
                    <span>Get AI Recommendations</span>
                  </>
                )}
              </button>
            </form>
          </aside>

          {/* Results */}
          <section className="lg:col-span-8 space-y-6 min-h-[300px]">
            {/* Loading skeletons */}
            {loading && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="h-96 rounded-2xl bg-white/5 animate-pulse border border-white/10" />
                ))}
              </div>
            )}

            {/* Error state */}
            {!loading && error && (
              <div className="p-10 text-center rounded-2xl glass-panel border border-red-500/30 space-y-4">
                <AlertTriangle size={40} className="mx-auto text-red-400" />
                <h3 className="font-display font-bold text-lg text-[#F5EBDD]">Something Went Wrong</h3>
                <p className="text-xs text-[#A8A29E] max-w-md mx-auto">{error}</p>
                <button
                  onClick={() => handleSubmit()}
                  className="px-5 py-2.5 rounded-xl bg-[#D9A441] text-[#0B0B0B] font-bold text-xs uppercase tracking-wider flex items-center gap-2 mx-auto cursor-pointer"
                >
                  <RotateCcw size={13} />
                  Try Again
                </button>
              </div>
            )}

            {/* Empty state */}
            {!loading && !error && results.length === 0 && (
              <div className="p-12 text-center rounded-2xl glass-panel border border-white/10 space-y-4">
                <Utensils size={40} className="mx-auto text-[#A8A29E]" />
                <h3 className="font-display font-bold text-xl text-[#F5EBDD]">Fill in Your Preferences</h3>
                <p className="text-xs text-[#A8A29E] max-w-sm mx-auto">
                  Pick a cuisine, budget or occasion on the left — or tap one of the quick picks above — and see
                  which of our restaurants Gemini recommends for you.
                </p>
              </div>
            )}

            {/* Results */}
            {!loading && !error && results.length > 0 && (
              <>
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-[#D9A441]">AI Curated Matches</span>
                    <h2 className="font-display font-bold text-2xl text-[#F5EBDD]">Recommended For You</h2>
                  </div>
                  <span className="text-[10px] font-bold text-[#A8A29E] uppercase tracking-widest">
                    {results.length} pick{results.length > 1 ? "s" : ""}
                  </span>
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-2 gap-7 items-stretch">
                  {results.map((rec) => (
                    <div key={rec.restaurantId || rec.id} className="flex flex-col gap-3 h-[540px]">
                      {/* AI match score + reason */}
                      <div className="glass-panel rounded-2xl border border-[#D9A441]/30 p-4 space-y-2 shrink-0">
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-[10px] font-bold uppercase tracking-widest text-[#A8A29E] flex items-center gap-1.5">
                            <Sparkles size={12} className="text-[#FF6B35]" />
                            Why it matches:
                          </span>
                          <span className="px-3 py-1 rounded-lg bg-[#D9A441]/15 border border-[#D9A441]/40 text-[#D9A441] text-[11px] font-extrabold">
                            {rec.score}/10
                          </span>
                        </div>
                        <p className="text-xs text-[#F5EBDD]/90 leading-relaxed font-light">{rec.reason}</p>
                      </div>
                      <div className="flex-1 min-h-0">
                        <RestaurantCard restaurant={rec} />
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}