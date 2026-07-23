"use client";

import { useState } from "react";
import { Search, MapPin } from "lucide-react";

interface SearchBarProps {
  onSearch: (query: string) => void;
  locationLabel?: string | null;
  isSearching?: boolean;
}

const SUGGESTIONS = ["Shawarma", "Burger", "Ramen", "Tacos", "Pad Thai", "Pizza"];

export default function SearchBar({ onSearch, locationLabel, isSearching }: SearchBarProps) {
  const [value, setValue] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (value.trim().length === 0) return;
    onSearch(value.trim());
  }

  return (
    <div className="w-full max-w-xl">
      <form
        onSubmit={handleSubmit}
        className="ticket-edge rounded-b-2xl rounded-t-sm bg-paper p-2 pt-5 shadow-2xl shadow-black/40"
      >
        <div className="flex items-center gap-3 rounded-xl bg-paper px-4 py-3">
          <Search size={20} className="shrink-0 text-clay" />
          <input
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="What are you craving right now?"
            className="w-full bg-transparent font-display text-lg text-ink placeholder:text-clay/70 focus:outline-none"
            aria-label="Search for a meal"
          />
          <button
            type="submit"
            disabled={isSearching}
            className="shrink-0 rounded-full bg-chili px-5 py-2 font-mono text-xs font-medium uppercase tracking-wider text-ink transition hover:brightness-110 disabled:opacity-50"
          >
            {isSearching ? "Finding…" : "Find it"}
          </button>
        </div>

        <div className="flex items-center justify-between border-t border-dashed border-clay/30 px-4 pt-3 pb-1">
          <div className="flex items-center gap-1.5 font-mono text-[11px] text-clay">
            <MapPin size={12} />
            {locationLabel || "Locating you…"}
          </div>
          <span className="font-mono text-[11px] text-clay/70">No. 001</span>
        </div>
      </form>

      <div className="mt-4 flex flex-wrap gap-2">
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            onClick={() => {
              setValue(s);
              onSearch(s);
            }}
            className="rounded-full border border-paper/20 px-3 py-1.5 font-mono text-xs text-paper/70 transition hover:border-chili hover:text-chili"
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}
