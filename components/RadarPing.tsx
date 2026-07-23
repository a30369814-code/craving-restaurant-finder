"use client";

/** The signature "searching" moment: concentric pings expanding from a dot,
 * standing in for the user's location while we look for matches nearby. */
export default function RadarPing({ label }: { label?: string }) {
  return (
    <div className="flex flex-col items-center gap-4 py-10">
      <div className="relative flex h-16 w-16 items-center justify-center">
        <span className="absolute h-16 w-16 animate-radarPing rounded-full bg-chili/60" />
        <span
          className="absolute h-16 w-16 animate-radarPing rounded-full bg-chili/40"
          style={{ animationDelay: "0.6s" }}
        />
        <span className="relative h-3 w-3 rounded-full bg-chili" />
      </div>
      {label && (
        <p className="font-mono text-xs uppercase tracking-widest text-paper/60">{label}</p>
      )}
    </div>
  );
}
