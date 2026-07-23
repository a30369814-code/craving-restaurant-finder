"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import SearchBar from "@/components/SearchBar";
import RadarPing from "@/components/RadarPing";
import type { AuthUser } from "@/types";

export default function HomePage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [locationLabel, setLocationLabel] = useState<string | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);

  // Load current user (if logged in) so the navbar and history can personalize.
  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => data && setUser(data.user))
      .catch(() => {});
  }, []);

  // Ask the browser for location on load — this is the "Geolocation" step of
  // the product flow. Falls back gracefully if the user denies permission.
  useEffect(() => {
    if (!("geolocation" in navigator)) {
      setLocationError("Geolocation isn't supported in this browser.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        setCoords({ lat: latitude, lng: longitude });
        setLocationLabel("Using your current location");
        // Persist last-known location for logged-in users.
        fetch("/api/auth/me", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ latitude, longitude }),
        }).catch(() => {});
      },
      () => {
        setLocationError("Location access denied — enter a search to try anyway with a default area.");
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }, []);

  function handleSearch(query: string) {
    const params = new URLSearchParams({ q: query });
    if (coords) {
      params.set("lat", String(coords.lat));
      params.set("lng", String(coords.lng));
    }
    router.push(`/results?${params.toString()}`);
  }

  return (
    <div className="min-h-screen bg-ink bg-grain">
      <Navbar user={user} />

      <main className="mx-auto flex max-w-3xl flex-col items-center px-6 pb-24 pt-10 text-center md:pt-20">
        <span className="mb-4 rounded-full border border-paper/15 px-3 py-1 font-mono text-[11px] uppercase tracking-widest text-paper/60">
          Craving found. Order placed.
        </span>
        <h1 className="font-display text-4xl font-bold leading-tight text-paper md:text-6xl">
          Say what you want.
          <br />
          <span className="text-chili">We'll find who's serving it.</span>
        </h1>
        <p className="mt-5 max-w-md text-balance text-paper/60">
          Type any dish — Craving matches it against real menus nearby and ranks
          results by distance and how well they actually fit what you asked for.
        </p>

        <div className="mt-10 flex w-full flex-col items-center">
          <SearchBar onSearch={handleSearch} locationLabel={locationError || locationLabel} />
        </div>

        {!coords && !locationError && <RadarPing label="Finding your location" />}
      </main>
    </div>
  );
}
