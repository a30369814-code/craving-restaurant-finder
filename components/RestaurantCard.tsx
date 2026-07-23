"use client";

import { Star, Clock, MapPin } from "lucide-react";
import { metersToDisplay } from "@/lib/geo";
import type { RestaurantResult } from "@/types";

const PRICE_LABELS = ["Free", "$", "$$", "$$$", "$$$$"];

export default function RestaurantCard({
  restaurant,
  rank,
  onSelect,
  isActive,
}: {
  restaurant: RestaurantResult;
  rank: number;
  onSelect?: () => void;
  isActive?: boolean;
}) {
  return (
    <button
      onClick={onSelect}
      className={`group flex w-full animate-riseIn gap-4 rounded-xl border p-4 text-left transition ${
        isActive ? "border-chili bg-smoke" : "border-transparent bg-paper hover:border-clay/30"
      }`}
    >
      <div className="flex w-10 shrink-0 flex-col items-center pt-1 font-mono text-xs text-clay">
        <span>No.</span>
        <span className="text-base font-semibold text-ink">{String(rank).padStart(2, "0")}</span>
      </div>

      <div className="min-w-0 flex-1 border-l border-dashed border-clay/30 pl-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="truncate font-display text-base font-bold text-ink">{restaurant.name}</h3>
          {restaurant.isOpenNow != null && (
            <span
              className={`shrink-0 rounded-full px-2 py-0.5 font-mono text-[10px] uppercase tracking-wide ${
                restaurant.isOpenNow ? "bg-basil/15 text-basil" : "bg-clay/15 text-clay"
              }`}
            >
              {restaurant.isOpenNow ? "Open now" : "Closed"}
            </span>
          )}
        </div>

        {restaurant.cuisineTags.length > 0 && (
          <p className="mt-0.5 truncate text-xs text-clay">{restaurant.cuisineTags.slice(0, 3).join(" · ")}</p>
        )}

        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-xs text-clay">
          {restaurant.rating != null && (
            <span className="flex items-center gap-1 text-turmeric">
              <Star size={12} fill="currentColor" /> {restaurant.rating.toFixed(1)}
            </span>
          )}
          <span className="flex items-center gap-1">
            <MapPin size={12} /> {metersToDisplay(restaurant.distanceMeters)}
          </span>
          <span className="flex items-center gap-1">
            <Clock size={12} /> ~{restaurant.etaMinutes} min
          </span>
          {restaurant.priceLevel != null && <span>{PRICE_LABELS[restaurant.priceLevel]}</span>}
        </div>

        <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-clay/15">
          <div
            className="h-full rounded-full bg-chili transition-all"
            style={{ width: `${Math.round(restaurant.relevanceScore * 100)}%` }}
            title={`${Math.round(restaurant.relevanceScore * 100)}% match`}
          />
        </div>
      </div>
    </button>
  );
}
