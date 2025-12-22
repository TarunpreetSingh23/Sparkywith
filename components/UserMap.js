"use client";

import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { useEffect, useState } from "react";
import L from "leaflet";

// ✅ Fix Leaflet marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

// Punjab bounds
const PUNJAB_BOUNDS = [
  [29.5, 73.5],
  [32.7, 76.0],
];

// 🔹 Marker + click handler
function LocationMarker({ position, setPosition, setAddress }) {
  useMapEvents({
    click: async (e) => {
      const { lat, lng } = e.latlng;
      setPosition([lat, lng]);
      await reverseGeocode(lat, lng, setAddress);
    },
  });

  return position ? <Marker position={position} /> : null;
}

// 🔹 Reverse geocode
async function reverseGeocode(lat, lng, setAddress) {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`
    );
    const data = await res.json();
    if (data?.display_name) {
      setAddress(data.display_name);
    }
  } catch (err) {
    console.error("Reverse geocoding failed", err);
  }
}

export default function UserMap({ setAddress }) {
  const [position, setPosition] = useState([31.1471, 75.3412]); // Punjab center
  const [query, setQuery] = useState(null);
  const [map, setMap] = useState(null);

  // 🔍 Search location (manual input)
  const searchLocation = async () => {
    if (!query) return;

    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
          query
        )}`
      );
      const data = await res.json();

      if (!data.length) {
        alert("Location not found");
        return;
      }

      const { lat, lon, display_name } = data[0];
      const coords = [parseFloat(lat), parseFloat(lon)];

      setPosition(coords);
      setAddress(display_name);
      map?.setView(coords, 15);
    } catch (err) {
      console.error("Search failed", err);
    }
  };

  return (
    <div className="space-y-4">
      {/* 🔍 SEARCH INPUT */}
      <div className="flex gap-2">
        <input
          value={query || ""}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search area, landmark, city"
          className="flex-1 p-4 rounded-2xl bg-[#111827]/80 border border-white/10 text-white outline-none text-sm"
        />
        <button
          onClick={searchLocation}
          className="px-6 rounded-2xl bg-blue-600 text-white font-black text-xs uppercase tracking-widest"
        >
          Search
        </button>
      </div>

      {/* 🗺️ MAP */}
      <MapContainer
        whenCreated={setMap}
        bounds={PUNJAB_BOUNDS}
        center={position}
        zoom={8}
        className="h-[350px] w-full rounded-3xl overflow-hidden border border-white/10"
        scrollWheelZoom
      >
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <LocationMarker
          position={position}
          setPosition={setPosition}
          setAddress={setAddress}
        />
      </MapContainer>

      <p className="text-center text-[11px] text-gray-500 font-medium">
        Tap on map to fine-tune your location
      </p>
    </div>
  );
}
