"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import dynamic from "next/dynamic";
import Navbar from "@/components/Navbar";
import RestaurantCard from "@/components/RestaurantCard";
import RadarPing from "@/components/RadarPing";
import { Search } from "lucide-react";
import type { SearchResponse, AuthUser } from "@/types";

const MapView = dynamic(() => import("@/components/MapView"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center rounded-2xl bg-smoke/10 font-mono text-xs text-paper/50">
      Loading map…
    </div>
  ),
});

function ResultsContent() {
  const router = useRouter();
  const params = useSearchParams();
  const query = params.get("q") || "";
  const lat = params.get("lat");
  const lng = params.get("lng");

  const [user, setUser] = useState<AuthUser | null>(null);
  const [data, setData] = useState<SearchResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [refineValue, setRefineValue] = useState(query);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d && setUser(d.user))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!query || !lat || !lng) {
      setError("Missing search details — head back and try your search again.");
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    fetch("/api/search", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query, latitude: Number(lat), longitude: Number(lng) }),
    })
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Search failed");
        setData(json);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [query, lat, lng]);

  function handleRefine(e: React.FormEvent) {
    e.preventDefault();
    if (!refineValue.trim()) return;
    const p = new URLSearchParams({ q: refineValue.trim() });
    if (lat && lng) {
      p.set("lat", lat);
      p.set("lng", lng);
    }
    router.push(`/results?${p.toString()}`);
  }

  const center = lat && lng ? { lat: Number(lat), lng: Number(lng) } : { lat: 0, lng: 0 };

  return (
    <div className="flex min-h-screen flex-col bg-ink bg-grain">
      <Navbar user={user} />

      <div className="border-y border-paper/10 bg-ink/60 px-6 py-4 md:px-10">
        <form onSubmit={handleRefine} className="flex max-w-lg items-center gap-2">
          <div className="flex flex-1 items-center gap-2 rounded-full border border-paper/15 bg-paper/5 px-4 py-2">
            <Search size={16} className="text-paper/40" />
            <input
              value={refineValue}
              onChange={(e) => setRefineValue(e.target.value)}
              className="w-full bg-transparent text-sm text-paper focus:outline-none"
              aria-label="Refine search"
            />
          </div>
          <button
            type="submit"
            className="rounded-full bg-chili px-4 py-2 font-mono text-xs uppercase tracking-wide text-ink transition hover:brightness-110"
          >
            Search
          </button>
        </form>
      </div>

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-6 py-8 md:flex-row md:px-10">
        <section className="w-full md:w-1/2 lg:w-2/5">
          <h1 className="font-display text-2xl font-bold text-paper">
            {loading ? "Searching…" : `Serving “${data?.query.dish || query}” nearby`}
          </h1>
          {!loading && data && (
            <p className="mt-1 font-mono text-xs text-paper/50">
              {data.results.length} match{data.results.length === 1 ? "" : "es"}, ranked by fit + distance
            </p>
          )}

          <div className="mt-6 flex max-h-[60vh] flex-col gap-3 overflow-y-auto scrollbar-thin pr-1 md:max-h-[70vh]">
            {loading && <RadarPing label="Matching menus nearby" />}

            {error && (
              <div className="rounded-xl border border-chili/30 bg-chili/10 p-4 text-sm text-paper">
                {error}
              </div>
            )}

            {!loading && data && data.results.length === 0 && (
              <div className="rounded-xl border border-paper/10 bg-paper/5 p-6 text-center">
                <p className="font-display text-lg text-paper">Nothing turned up.</p>
                <p className="mt-1 text-sm text-paper/50">
                  Try a broader term, or widen your search radius.
                </p>
              </div>
            )}

            {!loading &&
              data?.results.map((r, i) => (
                <RestaurantCard
                  key={r.id}
                  restaurant={r}
                  rank={i + 1}
                  isActive={activeId === r.id}
                  onSelect={() => setActiveId(r.id)}
                />
              ))}
          </div>
        </section>

        <section className="h-[50vh] w-full md:h-auto md:w-1/2 lg:w-3/5">
          <div className="sticky top-6 h-full min-h-[400px] overflow-hidden rounded-2xl border border-paper/10">
            <MapView
              center={center}
              restaurants={data?.results || []}
              activeId={activeId}
              onMarkerClick={setActiveId}
            />
          </div>
        </section>
      </main>
    </div>
  );
}

export default function ResultsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-ink font-mono text-sm text-paper/60">
          Loading results…
        </div>
      }
    >
      <ResultsContent />
    </Suspense>
  );
}
