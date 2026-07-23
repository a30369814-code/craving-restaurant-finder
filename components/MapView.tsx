"use client";

import { useEffect } from "react";
import { CircleMarker, MapContainer, Popup, TileLayer, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import type { RestaurantResult } from "@/types";

function Recenter({ center }: { center: { lat: number; lng: number } }) {
  const map = useMap();

  useEffect(() => {
    map.setView([center.lat, center.lng], map.getZoom());
  }, [center, map]);

  return null;
}

export default function MapView({
  center,
  restaurants,
  activeId,
  onMarkerClick,
}: {
  center: { lat: number; lng: number };
  restaurants: RestaurantResult[];
  activeId?: string | null;
  onMarkerClick?: (id: string) => void;
}) {
  return (
    <MapContainer
      center={[center.lat, center.lng]}
      zoom={14}
      scrollWheelZoom
      className="h-full w-full rounded-2xl"
    >
      <Recenter center={center} />
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      <CircleMarker
        center={[center.lat, center.lng]}
        radius={8}
        pathOptions={{ color: "#16211C", weight: 2, fillColor: "#F2B807", fillOpacity: 1 }}
      >
        <Popup>Your location</Popup>
      </CircleMarker>

      {restaurants.map((restaurant) => (
        <CircleMarker
          key={restaurant.id}
          center={[restaurant.latitude, restaurant.longitude]}
          radius={activeId === restaurant.id ? 10 : 7}
          pathOptions={{ color: "#16211C", weight: 2, fillColor: "#FF6B35", fillOpacity: 1 }}
          eventHandlers={{ click: () => onMarkerClick?.(restaurant.id) }}
        >
          <Popup>{restaurant.name}</Popup>
        </CircleMarker>
      ))}
    </MapContainer>
  );
}
