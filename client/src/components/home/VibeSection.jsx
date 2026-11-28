import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Sparkles, Heart, Cake, Users, Briefcase, PartyPopper, Sunset } from "lucide-react";
export const VIBES = [
    {
        id: "date-night",
        name: "Date Night",
        icon: _jsx(Heart, { className: "text-[#FF6B35]", size: 22 }),
        tagline: "Romantic candlelit alcoves & vintage wines",
        gradient: "from-[#FF6B35]/20 to-transparent",
        bgImage: "https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?q=80&w=600&auto=format&fit=crop"
    },
    {
        id: "birthday",
        name: "Birthday Celebration",
        icon: _jsx(Cake, { className: "text-[#D9A441]", size: 22 }),
        tagline: "Festive group tables & complimentary dessert",
        gradient: "from-[#D9A441]/20 to-transparent",
        bgImage: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=600&auto=format&fit=crop"
    },
    {
        id: "family",
        name: "Family Dinner",
        icon: _jsx(Users, { className: "text-emerald-400", size: 22 }),
        tagline: "Spacious booths, kid-friendly & grand feasts",
        gradient: "from-emerald-500/20 to-transparent",
        bgImage: "https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=600&auto=format&fit=crop"
    },
    {
        id: "business",
        name: "Business Dinner",
        icon: _jsx(Briefcase, { className: "text-sky-400", size: 22 }),
        tagline: "Quiet private dining rooms & executive service",
        gradient: "from-sky-500/20 to-transparent",
        bgImage: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?q=80&w=600&auto=format&fit=crop"
    },
    {
        id: "friends",
        name: "Friends Gathering",
        icon: _jsx(PartyPopper, { className: "text-purple-400", size: 22 }),
        tagline: "Vibrant sharing platters & craft cocktails",
        gradient: "from-purple-500/20 to-transparent",
        bgImage: "https://images.unsplash.com/photo-1559339352-11d035aa65de?q=80&w=600&auto=format&fit=crop"
    },
    {
        id: "sunset",
        name: "Sunset & Skyline",
        icon: _jsx(Sunset, { className: "text-[#FF6B35]", size: 22 }),
        tagline: "Rooftop vantage points & golden hour cocktails",
        gradient: "from-[#FF6B35]/20 to-transparent",
        bgImage: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=600&auto=format&fit=crop"
    }
];
export default function VibeSection() {
    const navigate = useNavigate();
    const [selectedVibe, setSelectedVibe] = useState(null);
    const handleVibeClick = (vibeId) => {
        setSelectedVibe(vibeId);
        setTimeout(() => {
            navigate(`/search?vibe=${vibeId}`);
        }, 200);
    };
    return (_jsx("section", { className: "py-20 bg-[#0B0B0B] relative", children: _jsxs("div", { className: "max-w-7xl mx-auto px-6 space-y-12", children: [_jsxs("div", { className: "text-center space-y-3 max-w-2xl mx-auto", children: [_jsxs("div", { className: "inline-flex items-center gap-2 px-3.5 py-1 rounded-full glass-pill text-[#D9A441] text-xs font-bold uppercase tracking-widest", children: [_jsx(Sparkles, { size: 13 }), "Tailored Experiences"] }), _jsx("h2", { className: "font-display font-bold text-3xl md:text-4xl text-[#F5EBDD]", children: "What's the Occasion?" }), _jsx("p", { className: "text-xs md:text-sm text-[#A8A29E] leading-relaxed", children: "Select your desired dining atmosphere to discover curated venues crafted for your exact moment." })] }), _jsx("div", { className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6", children: VIBES.map((vibe) => {
                        const isSelected = selectedVibe === vibe.id;
                        return (_jsxs("div", { onClick: () => handleVibeClick(vibe.id), className: `group relative rounded-2xl overflow-hidden glass-card border p-6 transition-all duration-500 cursor-pointer hover:-translate-y-1.5 ${isSelected
                                ? "border-[#D9A441] bg-[#D9A441]/10 gold-border-glow scale-105"
                                : "border-white/10 hover:border-[#D9A441]/50"}`, children: [_jsxs("div", { className: "absolute inset-0 z-0", children: [_jsx("img", { src: vibe.bgImage, alt: vibe.name, className: "w-full h-full object-cover opacity-20 group-hover:opacity-30 group-hover:scale-110 transition-all duration-700" }), _jsx("div", { className: `absolute inset-0 bg-gradient-to-tr ${vibe.gradient} via-[#151515]/90 to-[#151515]` })] }), _jsxs("div", { className: "relative z-10 space-y-4", children: [_jsx("div", { className: "w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center group-hover:scale-110 transition-transform", children: vibe.icon }), _jsxs("div", { className: "space-y-1", children: [_jsx("h3", { className: "font-display font-bold text-lg text-[#F5EBDD] group-hover:text-[#D9A441] transition-colors", children: vibe.name }), _jsx("p", { className: "text-xs text-[#A8A29E] font-light leading-relaxed", children: vibe.tagline })] }), _jsxs("div", { className: "pt-2 flex items-center gap-1 text-xs font-bold text-[#D9A441] opacity-0 group-hover:opacity-100 transition-opacity", children: [_jsx("span", { children: "Explore Venues" }), _jsx("span", { children: "\u2192" })] })] })] }, vibe.id));
                    }) })] }) }));
}
