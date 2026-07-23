/** Haversine distance between two lat/lng points, in meters. */
export function distanceMeters(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371000; // Earth radius in meters
  const toRad = (deg: number) => (deg * Math.PI) / 180;

  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return Math.round(R * c);
}

/** Rough estimate: walking ~5km/h, driving/delivery ~25km/h effective incl. prep. */
export function estimateEtaMinutes(meters: number, mode: "delivery" | "walking" = "delivery"): number {
  const speedMetersPerMin = mode === "walking" ? 83 : 420; // ~5km/h vs ~25km/h
  const travelMin = meters / speedMetersPerMin;
  const prepBufferMin = mode === "delivery" ? 15 : 0;
  return Math.max(5, Math.round(travelMin + prepBufferMin));
}

export function metersToDisplay(meters: number): string {
  if (meters < 1000) return `${meters} m`;
  return `${(meters / 1000).toFixed(1)} km`;
}
