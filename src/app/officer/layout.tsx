"use client";

// ═══════════════════════════════════════════════════════════════
// Officer Dashboard Layout — Premium Command Center Shell
// ═══════════════════════════════════════════════════════════════

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";

const NAV_ITEMS = [
  { href: "/officer", label: "Dashboard", icon: "⬛", emoji: "📊", exact: true, desc: "Overview & KPIs" },
  { href: "/officer/graph", label: "Fraud Graph", icon: "⬛", emoji: "🔗", desc: "Network analysis" },
  { href: "/officer/copilot", label: "AI Copilot", icon: "⬛", emoji: "🤖", desc: "Investigator assistant" },
  { href: "/officer/monitor", label: "Session Monitor", icon: "⬛", emoji: "📡", desc: "Live call analysis", badge: "LIVE" },
  { href: "/officer/counterfeit", label: "Counterfeit", icon: "⬛", emoji: "💵", desc: "Currency detection" },
  { href: "/officer/map", label: "Crime Map", icon: "⬛", emoji: "🗺️", desc: "Geospatial intel" },
];

function LiveClock() {
  const [time, setTime] = useState<string>("");

  useEffect(() => {
    const update = () => {
      const now = new Date();
      setTime(now.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }));
    };
    update();
    const t = setInterval(update, 1000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="font-mono text-xs text-dark-300 tabular-nums">{time} IST</div>
  );
}

export default function OfficerLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const isActive = (href: string, exact?: boolean) => {
    if (exact) return pathname === href;
    return pathname.startsWith(href);
  };

  return (
    <div className="min-h-screen bg-dark-900 bg-grid-fine flex">

      {/* ── Sidebar ────────────────────────────────────────── */}
      <motion.aside
        initial={{ x: -20, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className={`${sidebarOpen ? "w-64" : "w-[72px]"} border-r border-white/[0.06] bg-dark-800/60 backdrop-blur-2xl flex flex-col transition-all duration-300 ease-in-out sticky top-0 h-screen z-20 overflow-hidden`}
      >
        {/* Top shimmer line */}
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-indigo-500/40 to-transparent" />

        {/* Brand */}
        <div className="px-4 py-5 border-b border-white/[0.06]">
          <Link href="/" className="flex items-center gap-3 min-w-0">
            <div className="relative flex-shrink-0">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
                <span className="font-black text-white text-sm font-display">S</span>
              </div>
              {/* Live pulse */}
              <span className="absolute -top-0.5 -right-0.5 flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-400 border-2 border-dark-800" />
              </span>
            </div>
            {sidebarOpen && (
              <div className="min-w-0">
                <h1 className="text-sm font-black text-white font-display tracking-tight leading-none">SentinelAI</h1>
                <p className="text-[9px] text-dark-400 uppercase tracking-widest mt-0.5 font-mono">Command Center</p>
              </div>
            )}
          </Link>
        </div>

        {/* Toggle button */}
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="absolute -right-3.5 top-[72px] w-7 h-7 rounded-full bg-dark-700 border border-white/10 flex items-center justify-center text-[10px] text-dark-300 hover:text-white hover:bg-dark-600 hover:border-indigo-500/30 transition-all z-30 shadow-lg"
        >
          {sidebarOpen ? "‹" : "›"}
        </button>

        {/* Live clock (only when expanded) */}
        {sidebarOpen && (
          <div className="px-4 py-2.5 border-b border-white/[0.04]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-red-400" />
                </span>
                <span className="text-[10px] text-red-400 font-mono font-bold">LIVE</span>
              </div>
              <LiveClock />
            </div>
          </div>
        )}

        {/* Nav Section label */}
        {sidebarOpen && (
          <div className="px-4 pt-5 pb-2">
            <span className="text-[9px] text-dark-400 uppercase tracking-widest font-mono">Modules</span>
          </div>
        )}

        {/* Nav */}
        <nav className={`flex-1 ${sidebarOpen ? "px-2.5" : "px-2"} space-y-1 pb-4`}>
          {NAV_ITEMS.map((item, i) => {
            const active = isActive(item.href, item.exact);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative flex items-center gap-3 rounded-xl text-sm transition-all duration-200 group overflow-hidden
                  ${sidebarOpen ? "px-3 py-2.5" : "px-2.5 py-2.5 justify-center"}
                  ${active
                    ? "bg-indigo-500/10 border border-indigo-500/20 text-indigo-300"
                    : "text-dark-300 hover:text-white hover:bg-white/[0.04] border border-transparent hover:border-white/[0.06]"
                  }`}
              >
                {/* Active left accent */}
                {active && (
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-indigo-400 rounded-r-full" />
                )}

                <span className="text-lg flex-shrink-0 leading-none">{item.emoji}</span>

                {sidebarOpen && (
                  <div className="flex-1 min-w-0">
                    <div className="font-medium leading-none text-[13px]">{item.label}</div>
                    <div className="text-[10px] text-dark-400 mt-0.5 group-hover:text-dark-300 transition-colors">{item.desc}</div>
                  </div>
                )}

                {/* Badge */}
                {sidebarOpen && item.badge && (
                  <span className={`text-[9px] px-1.5 py-0.5 rounded font-mono font-bold flex-shrink-0 ${
                    item.badge === "LIVE"
                      ? "bg-red-500/20 text-red-400 border border-red-500/20"
                      : "bg-dark-600 text-dark-400 border border-white/5"
                  }`}>
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Bottom — Switch Role */}
        <div className="p-3 border-t border-white/[0.06]">
          <Link
            href="/citizen"
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-dark-400 hover:text-amber-300 hover:bg-amber-500/5 border border-transparent hover:border-amber-500/10 transition-all ${!sidebarOpen ? "justify-center" : ""}`}
          >
            <span className="text-lg flex-shrink-0">👤</span>
            {sidebarOpen && <span className="text-xs font-medium">Switch to Citizen</span>}
          </Link>
        </div>
      </motion.aside>

      {/* ── Main Content ───────────────────────────────────── */}
      <main className="flex-1 min-h-screen overflow-x-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="h-full"
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
