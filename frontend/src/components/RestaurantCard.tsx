import { Link, useNavigate } from "react-router-dom";
import type { RestaurantData } from "../services/restaurantService";
import { Star, MapPin, Utensils, Calendar } from "lucide-react";
interface RestaurantCardProps {
  restaurant: RestaurantData;
}

export default function RestaurantCard({ restaurant }: RestaurantCardProps) {
  const navigate = useNavigate();
  const fallbackImage = "/restaurant_1.png";

  return (
    <div className="group relative rounded-2xl glass-card border border-white/10 overflow-hidden hover:border-[#D9A441]/50 transition-all duration-500 hover:-translate-y-1.5 shadow-xl flex flex-col h-full">
      {/* Image Banner */}
      <div className="relative h-56 w-full overflow-hidden bg-stone-900">
        <img
          src={restaurant.image || fallbackImage}
          alt={restaurant.name}
          onError={(event) => {
            event.currentTarget.onerror = null;
            event.currentTarget.src = fallbackImage;
          }}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 brightness-90 group-hover:brightness-100"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#151515] via-transparent to-black/30" />

        {/* Rating Badge */}
        <div className="absolute top-3 left-3 px-3 py-1 rounded-full glass-panel border border-white/10 flex items-center gap-1.5 text-xs font-bold backdrop-blur-md" style={{color:'var(--text-primary)'}}>
          <Star size={13} className="fill-[#D9A441] text-[#D9A441]" />
          <span>{restaurant.rating}</span>
          <span className="text-[10px] font-normal" style={{color:'var(--text-secondary)'}}>({restaurant.reviewCount})</span>
        </div>

        {/* Price Range Badge */}
        <div className="absolute top-3 right-3 px-3 py-1 rounded-full glass-panel border border-white/10 text-xs font-extrabold tracking-wider text-[#D9A441]">
          {restaurant.priceRange}
        </div>

        {/* Cuisine Tag Overlay */}
        <div className="absolute bottom-3 left-3 px-3 py-1 rounded-lg bg-black/60 backdrop-blur-sm border border-white/10 text-[10px] font-bold uppercase tracking-wider text-[#FF6B35] flex items-center gap-1">
          <Utensils size={10} />
          {restaurant.cuisine}
        </div>
      </div>

      {/* Card Content Body */}
      <div className="p-6 flex flex-col justify-between grow space-y-4">
        <div className="space-y-2">
        {/* Restaurant name */}
            <h3 className="font-display font-bold text-xl group-hover:text-[#D9A441] transition-colors line-clamp-1" style={{color:'var(--text-primary)'}}>
              {restaurant.name}
            </h3>

          <div className="flex items-center gap-1.5 text-xs" style={{color:'var(--text-secondary)'}}>
            <MapPin size={13} className="text-[#D9A441] shrink-0" />
            <span className="truncate">{restaurant.location}</span>
          </div>

          <p className="text-xs line-clamp-2 leading-relaxed font-light pt-1" style={{color:'var(--text-secondary)'}}>
            {restaurant.description}
          </p>

          {/* Tags */}
          <div className="flex flex-wrap gap-1.5 pt-2">
            {restaurant.tags.slice(0, 3).map((tag, idx) => (
              <span
                key={idx}
                className="px-2.5 py-0.5 rounded-md text-[10px] font-semibold"
                style={{background:'var(--glass-pill-bg)', border:'1px solid var(--border-soft)', color:'var(--text-primary)'}}
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        {/* Action Buttons Footer */}
        <div className="pt-4 border-t border-white/10 grid grid-cols-2 gap-3 mt-auto">
          <Link
            to={`/restaurant/${restaurant.slug}`}
            className="py-2.5 px-3 rounded-xl border hover:border-[#D9A441] text-xs font-semibold text-center transition-colors flex items-center justify-center gap-1"
            style={{borderColor:'var(--border-mid)', color:'var(--text-primary)'}}
          >
            <span>View Profile</span>
          </Link>

          <button
            onClick={() => navigate(`/restaurant/${restaurant.slug}#book`)}
            className="py-2.5 px-3 rounded-xl bg-gradient-to-r from-[#FF6B35] to-[#D9A441] text-[#0B0B0B] text-xs font-bold uppercase tracking-wider text-center transition-all hover:opacity-90 orange-glow flex items-center justify-center gap-1 cursor-pointer"
          >
            <Calendar size={13} />
            <span>Book Table</span>
          </button>
        </div>
      </div>
    </div>
  );
}
