"use client";

import { useEffect, useState } from "react";
import { MapContainer, TileLayer, CircleMarker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";

// Fix Leaflet default icon issues in Next.js/React
import L from "leaflet";
L.Icon.Default.imagePath = "https://unpkg.com/leaflet@1.9.4/dist/images/";

interface GeoPoint {
  id: string;
  lat: number;
  lng: number;
  riskScore: number;
  city: string;
  type: string;
}

export default function CrimeMap({ data }: { data: GeoPoint[] }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <div className="w-full h-full flex items-center justify-center text-dark-500">Loading Map Engine...</div>;
  }

  // India center coordinates
  const indiaCenter: [number, number] = [22.9734, 78.6569];

  return (
    <MapContainer 
      center={indiaCenter} 
      zoom={5} 
      className="w-full h-full"
      zoomControl={false}
      attributionControl={false}
      style={{ background: "#09090b" }} // matches bg-dark-950
    >
      {/* Dark theme tile layer */}
      <TileLayer
        url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
      />

      {/* Render points */}
      {data.map((point) => {
        const isHigh = point.riskScore > 75;
        const isMedium = point.riskScore > 40 && point.riskScore <= 75;
        const color = isHigh ? "#ef4444" : isMedium ? "#f59e0b" : "#22c55e";
        
        return (
          <CircleMarker
            key={point.id}
            center={[point.lat, point.lng]}
            radius={isHigh ? 8 : isMedium ? 5 : 3}
            pathOptions={{
              color: color,
              fillColor: color,
              fillOpacity: 0.7,
              weight: 1
            }}
          >
            <Popup className="custom-popup">
              <div className="font-sans text-xs">
                <strong className="block text-sm mb-1">{point.city}</strong>
                <span className="text-gray-500 block mb-1">{point.type}</span>
                <span className="font-mono font-bold" style={{ color }}>
                  Risk Score: {point.riskScore}
                </span>
              </div>
            </Popup>
          </CircleMarker>
        );
      })}
    </MapContainer>
  );
}
