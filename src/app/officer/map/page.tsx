"use client";

// ═══════════════════════════════════════════════════════════════
// Geospatial Crime Map — Currently on the mock Data
// Shows seeded GeoPoint data on a labeled map placeholder
// ═══════════════════════════════════════════════════════════════

import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";

const CrimeMap = dynamic(() => import("@/components/CrimeMap"), {
  ssr: false,
  loading: () => <div className="w-full h-full flex items-center justify-center text-dark-500 font-mono text-sm">Initializing Map Engine...</div>
});

interface GeoPoint {
  id: string;
  city: string;
  state: string;
  lat: number;
  lng: number;
  crimeType: string;
  report: { riskLevel: string; scamType: string | null; riskScore: number };
}

const CITY_POSITIONS: Record<string, { x: number; y: number }> = {
  Mumbai: { x: 22, y: 62 },
  Delhi: { x: 40, y: 28 },
  Bengaluru: { x: 34, y: 75 },
  Chennai: { x: 40, y: 82 },
  Hyderabad: { x: 37, y: 65 },
  Kolkata: { x: 65, y: 40 },
  Pune: { x: 25, y: 64 },
  Jaipur: { x: 34, y: 33 },
  Lucknow: { x: 50, y: 32 },
  Ahmedabad: { x: 22, y: 47 },
};

export default function MapPage() {
  const [points, setPoints] = useState<GeoPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<GeoPoint | null>(null);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    fetch("/api/graph")
      .then(r => r.json())
      .then(() => {
        // Use seeded data
        fetch("/api/kpi")
          .then(r => r.json())
          .then(data => {
            setLoading(false);
          });
      })
      .catch(() => setLoading(false));

    // Populate with simulated geo data
    const mock: GeoPoint[] = [
      { id: "1", city: "Mumbai", state: "Maharashtra", lat: 19.076, lng: 72.877, crimeType: "Digital Arrest Scam", report: { riskLevel: "HIGH", scamType: "Digital Arrest Scam", riskScore: 95 } },
      { id: "2", city: "Mumbai", state: "Maharashtra", lat: 19.076, lng: 72.877, crimeType: "UPI Fraud", report: { riskLevel: "HIGH", scamType: "UPI Fraud", riskScore: 88 } },
      { id: "3", city: "Delhi", state: "Delhi", lat: 28.704, lng: 77.102, crimeType: "Digital Arrest Scam", report: { riskLevel: "HIGH", scamType: "Digital Arrest Scam", riskScore: 92 } },
      { id: "4", city: "Delhi", state: "Delhi", lat: 28.704, lng: 77.102, crimeType: "Phishing", report: { riskLevel: "MEDIUM", scamType: "Phishing", riskScore: 65 } },
      { id: "5", city: "Bengaluru", state: "Karnataka", lat: 12.972, lng: 77.594, crimeType: "Investment Fraud", report: { riskLevel: "HIGH", scamType: "Investment Fraud", riskScore: 90 } },
      { id: "6", city: "Chennai", state: "Tamil Nadu", lat: 13.083, lng: 80.27, crimeType: "Tech Support Scam", report: { riskLevel: "MEDIUM", scamType: "Tech Support Scam", riskScore: 55 } },
      { id: "7", city: "Hyderabad", state: "Telangana", lat: 17.385, lng: 78.487, crimeType: "Loan Fraud", report: { riskLevel: "HIGH", scamType: "Loan Fraud", riskScore: 85 } },
      { id: "8", city: "Kolkata", state: "West Bengal", lat: 22.573, lng: 88.364, crimeType: "Phishing", report: { riskLevel: "LOW", scamType: "Phishing", riskScore: 30 } },
      { id: "9", city: "Pune", state: "Maharashtra", lat: 18.52, lng: 73.857, crimeType: "UPI Fraud", report: { riskLevel: "MEDIUM", scamType: "UPI Fraud", riskScore: 60 } },
      { id: "10", city: "Jaipur", state: "Rajasthan", lat: 26.912, lng: 75.787, crimeType: "Lottery Scam", report: { riskLevel: "HIGH", scamType: "Lottery Scam", riskScore: 82 } },
      { id: "11", city: "Lucknow", state: "Uttar Pradesh", lat: 26.847, lng: 80.947, crimeType: "Digital Arrest Scam", report: { riskLevel: "HIGH", scamType: "Digital Arrest Scam", riskScore: 94 } },
      { id: "12", city: "Ahmedabad", state: "Gujarat", lat: 23.023, lng: 72.571, crimeType: "Investment Fraud", report: { riskLevel: "MEDIUM", scamType: "Investment Fraud", riskScore: 70 } },
    ];
    setPoints(mock);
    setLoading(false);
  }, []);

  const filtered = filter === "all" ? points : points.filter(p => p.report.riskLevel === filter.toUpperCase());

  const cityGroups = filtered.reduce<Record<string, GeoPoint[]>>((acc, p) => {
    if (!acc[p.city]) acc[p.city] = [];
    acc[p.city].push(p);
    return acc;
  }, {});

  return (
    <div className="h-screen flex flex-col overflow-hidden">

      {/* ── Header ──────────────────────────────────────── */}
      <div className="border-b border-white/[0.06] px-6 py-4 bg-dark-800/50 backdrop-blur-xl flex items-center justify-between flex-shrink-0">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h2 className="text-lg font-bold text-white font-display">Geospatial Crime Map</h2>
          </div>
          <p className="text-xs text-dark-400">Leaflet + heatmap layer · Production will use real Citizen complaint geodata</p>
        </div>
        {/* Filters */}
        <div className="flex gap-2">
          {["all", "high", "medium", "low"].map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-all ${
                filter === f
                  ? "bg-indigo-500/20 text-indigo-300 border border-indigo-500/30"
                  : "text-dark-400 hover:text-white border border-white/10 hover:border-white/20"
              }`}
            >
              {f === "all" ? "All Risk" : `${f.charAt(0).toUpperCase() + f.slice(1)} Risk`}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        <div className="flex-1 relative bg-dark-900 overflow-hidden">
            {/* Interactive Leaflet Map Engine */}
            <div className="absolute inset-0 z-0">
              <CrimeMap data={filtered.map(p => ({
                id: p.id,
                lat: p.lat,
                lng: p.lng,
                city: p.city,
                riskScore: p.report.riskScore, // Use the riskScore from the report
                type: p.crimeType // Use the top-level crimeType
              }))} />
            </div>
            
            {/* Overlay gradient to blend map edges softly */}
            <div className="absolute inset-0 pointer-events-none ring-1 ring-inset ring-white/5 rounded-2xl z-10 shadow-[inset_0_0_60px_rgba(0,0,0,0.8)]" />

          <div className="absolute bottom-4 left-4 glass-card p-3 border border-amber-500/20 max-w-xs z-[500]">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-amber-400 text-xs font-mono font-bold">⚠️ NOTE</span>
            </div>
            <p className="text-xs text-dark-300">

              Currently showing simulated geodata from seeded database only.
            </p>
          </div>

          {/* Legend */}
          <div className="absolute top-4 right-4 glass-card p-3 z-[500]">
            <div className="text-[10px] text-dark-400 font-mono uppercase mb-2">Risk Level</div>
            <div className="space-y-1.5">
              {[["#ef4444", "HIGH Risk"], ["#f59e0b", "MEDIUM Risk"], ["#22c55e", "LOW Risk"]].map(([color, label]) => (
                <div key={label} className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: color }} />
                  <span className="text-xs text-dark-300">{label}</span>
                </div>
              ))}
              <div className="pt-1 border-t border-white/5 text-[10px] text-dark-500">
                Dot size = incident count
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="w-64 border-l border-white/[0.06] bg-dark-800/40 p-4 overflow-y-auto">
          <div className="text-xs text-dark-400 font-mono uppercase tracking-wider mb-4">
            {filtered.length} Incidents · {Object.keys(cityGroups).length} Cities
          </div>
          <div className="space-y-2">
            {Object.entries(cityGroups).map(([city, pts]) => {
              const high = pts.filter(p => p.report.riskLevel === "HIGH").length;
              return (
                <motion.div
                  key={city}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="glass-card p-3 cursor-pointer hover:border-indigo-500/30 transition-all"
                  onClick={() => setSelected(pts[0])}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-semibold text-white">{city}</span>
                    <span className="text-xs font-mono text-dark-400">{pts.length}</span>
                  </div>
                  {high > 0 && (
                    <span className="text-[10px] badge-high px-2 py-0.5 rounded-full border">
                      {high} HIGH
                    </span>
                  )}
                  <div className="text-[10px] text-dark-400 mt-1">
                    {[...new Set(pts.map(p => p.crimeType))].slice(0, 2).join(", ")}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
