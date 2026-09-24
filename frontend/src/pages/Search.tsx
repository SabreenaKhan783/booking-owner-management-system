import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import RestaurantCard from "../components/RestaurantCard";
import { getRestaurants } from "../services/restaurantService";
import type { RestaurantData } from "../services/restaurantService";
import { Search as SearchIcon, SlidersHorizontal, X, Utensils } from "lucide-react";

export default function Search() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [restaurants, setRestaurants] = useState<RestaurantData[]>([]);
  const [loading, setLoading] = useState(true);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Filters state
  const [searchQuery, setSearchQuery] = useState(searchParams.get("search") || "");
  const [selectedCuisine, setSelectedCuisine] = useState(searchParams.get("cuisine") || "All");
  const [selectedPrice, setSelectedPrice] = useState(searchParams.get("priceRange") || "All");
  const [minRating, setMinRating] = useState<number>(Number(searchParams.get("rating")) || 0);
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
    } catch (e) {
      console.error("Error loading restaurants:", e);
    } finally {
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

  return (
    <div className="min-h-screen bg-[#0B0B0B] text-[#F5EBDD] flex flex-col pt-24">
      <Navbar />

      <main className="grow max-w-7xl w-full mx-auto px-6 py-8 space-y-8">
        {/* Header Title & Live Counter */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-white/10 pb-6">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#D9A441]">Luxury Dining Catalog</span>
            <h1 className="font-display font-bold text-3xl md:text-4xl text-[#F5EBDD]">
              Explore Restaurants
            </h1>
            <p className="text-xs text-[#A8A29E] mt-1">
              Found <span className="text-[#D9A441] font-bold">{restaurants.length}</span> exceptional dining venues matching your preferences.
            </p>
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto">
            {/* Mobile Filter Toggle */}
            <button
              onClick={() => setMobileFilterOpen(true)}
              className="lg:hidden px-4 py-2.5 rounded-xl glass-panel border border-white/15 text-xs font-semibold flex items-center gap-2 text-[#F5EBDD]"
            >
              <SlidersHorizontal size={14} className="text-[#D9A441]" />
              <span>Filters</span>
            </button>

            {/* Sort Dropdown */}
            <div className="flex items-center gap-2 bg-white/5 border border-white/10 px-3 py-2 rounded-xl text-xs grow md:grow-0">
              <span className="text-[#A8A29E] font-medium hidden sm:inline">Sort:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-transparent text-[#F5EBDD] font-bold focus:outline-none cursor-pointer"
              >
                <option value="recommended" className="bg-[#151515]">Recommended</option>
                <option value="rating" className="bg-[#151515]">Highest Rating</option>
                <option value="price_low" className="bg-[#151515]">Price: Low to High</option>
                <option value="price_high" className="bg-[#151515]">Price: High to Low</option>
              </select>
            </div>
          </div>
        </div>

        {/* Top Search Bar */}
        <div className="relative glass-panel rounded-2xl p-2 border border-white/15 shadow-lg">
          <div className="relative flex items-center">
            <SearchIcon size={18} className="absolute left-4 text-[#D9A441]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by restaurant name, chef, location or tags (e.g. Rooftop, Romantic)..."
              className="w-full pl-12 pr-10 py-3 bg-transparent text-sm text-[#F5EBDD] placeholder-[#A8A29E]/60 focus:outline-none"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-4 p-1 text-[#A8A29E] hover:text-[#F5EBDD]"
              >
                <X size={16} />
              </button>
            )}
          </div>
        </div>

        {/* Layout Grid: Sidebar Filters + Main Restaurant Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Desktop Sidebar Filters */}
          <aside className="hidden lg:block lg:col-span-3 glass-panel p-6 rounded-2xl border border-white/10 space-y-6 sticky top-28">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h3 className="font-display font-bold text-sm text-[#F5EBDD] flex items-center gap-2">
                <SlidersHorizontal size={15} className="text-[#D9A441]" />
                Filter Dining
              </h3>
              <button
                onClick={handleResetFilters}
                className="text-[10px] font-bold uppercase tracking-wider text-[#FF6B35] hover:underline"
              >
                Reset All
              </button>
            </div>

            {/* Cuisine Filter */}
            <div className="space-y-2">
              <label className="block text-[10px] font-bold uppercase tracking-widest text-[#A8A29E]">Cuisine Type</label>
              <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                {cuisinesList.map((c) => (
                  <button
                    key={c}
                    onClick={() => setSelectedCuisine(c)}
                    className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-medium transition-colors flex items-center justify-between ${
                      selectedCuisine === c
                        ? "bg-[#D9A441] text-[#0B0B0B] font-bold"
                        : "text-[#A8A29E] hover:bg-white/5 hover:text-[#F5EBDD]"
                    }`}
                  >
                    <span>{c}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Occasion / Vibe Filter */}
            <div className="space-y-2">
              <label className="block text-[10px] font-bold uppercase tracking-widest text-[#A8A29E]">Occasion & Vibe</label>
              <div className="space-y-1.5">
                {vibesList.map((v) => (
                  <button
                    key={v.value}
                    onClick={() => setSelectedVibe(v.value)}
                    className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                      selectedVibe === v.value
                        ? "bg-[#FF6B35] text-[#0B0B0B] font-bold"
                        : "text-[#A8A29E] hover:bg-white/5 hover:text-[#F5EBDD]"
                    }`}
                  >
                    {v.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Price Range Filter */}
            <div className="space-y-2">
              <label className="block text-[10px] font-bold uppercase tracking-widest text-[#A8A29E]">Price Tier</label>
              <div className="grid grid-cols-5 gap-1">
                {priceList.map((p) => (
                  <button
                    key={p}
                    onClick={() => setSelectedPrice(p)}
                    className={`py-2 rounded-lg text-xs font-bold transition-all text-center ${
                      selectedPrice === p
                        ? "bg-[#D9A441] text-[#0B0B0B]"
                        : "bg-white/5 border border-white/10 text-[#A8A29E] hover:text-[#F5EBDD]"
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            {/* Rating Filter */}
            <div className="space-y-2">
              <label className="block text-[10px] font-bold uppercase tracking-widest text-[#A8A29E]">Minimum Rating</label>
              <div className="flex items-center gap-2">
                {[0, 4.0, 4.5, 4.8].map((r) => (
                  <button
                    key={r}
                    onClick={() => setMinRating(r)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
                      minRating === r
                        ? "bg-[#D9A441] text-[#0B0B0B]"
                        : "bg-white/5 border border-white/10 text-[#A8A29E]"
                    }`}
                  >
                    {r === 0 ? "Any" : `${r}★`}
                  </button>
                ))}
              </div>
            </div>
          </aside>

          {/* Main Restaurants Grid */}
          <div className="lg:col-span-9 space-y-6">
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="h-80 rounded-2xl bg-white/5 animate-pulse border border-white/10" />
                ))}
              </div>
            ) : restaurants.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {restaurants.map((r) => (
                  <RestaurantCard key={r.id} restaurant={r} />
                ))}
              </div>
            ) : (
              <div className="p-12 text-center rounded-2xl glass-panel border border-white/10 space-y-4">
                <Utensils size={40} className="mx-auto text-[#A8A29E]" />
                <h3 className="font-display font-bold text-xl text-[#F5EBDD]">No Restaurants Found</h3>
                <p className="text-xs text-[#A8A29E] max-w-sm mx-auto">
                  We couldn't find any dining options matching your filter criteria. Try adjusting your search or resetting filters.
                </p>
                <button
                  onClick={handleResetFilters}
                  className="px-5 py-2.5 rounded-xl bg-[#D9A441] text-[#0B0B0B] font-bold text-xs uppercase tracking-wider cursor-pointer"
                >
                  Reset Filters
                </button>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Mobile Filter Drawer Modal */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex justify-end">
          <div className="w-full max-w-xs h-full bg-[#151515] p-6 space-y-6 overflow-y-auto border-l border-white/10">
            <div className="flex justify-between items-center border-b border-white/10 pb-4">
              <h3 className="font-display font-bold text-base text-[#F5EBDD]">Filters</h3>
              <button onClick={() => setMobileFilterOpen(false)} className="p-1 text-[#A8A29E]">
                <X size={20} />
              </button>
            </div>

            {/* Mobile Filter Controls */}
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#A8A29E] uppercase mb-2">Cuisine</label>
                <select
                  value={selectedCuisine}
                  onChange={(e) => setSelectedCuisine(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-[#F5EBDD]"
                >
                  {cuisinesList.map((c) => (
                    <option key={c} value={c} className="bg-[#151515]">{c}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#A8A29E] uppercase mb-2">Occasion / Vibe</label>
                <select
                  value={selectedVibe}
                  onChange={(e) => setSelectedVibe(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-[#F5EBDD]"
                >
                  {vibesList.map((v) => (
                    <option key={v.value} value={v.value} className="bg-[#151515]">{v.label}</option>
                  ))}
                </select>
              </div>

              <button
                onClick={() => setMobileFilterOpen(false)}
                className="w-full py-3 rounded-xl bg-[#D9A441] text-[#0B0B0B] font-bold text-xs uppercase"
              >
                Apply Filters
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
