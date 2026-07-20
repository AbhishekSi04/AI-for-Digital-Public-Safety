"use client";

// ═══════════════════════════════════════════════════════════════
// Officer Dashboard — Premium Command Center (real Prisma data)
// ═══════════════════════════════════════════════════════════════

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from "recharts";
import Link from "next/link";

const CHART_COLORS = ["#6366f1", "#8b5cf6", "#f59e0b", "#ef4444", "#22c55e", "#06b6d4", "#f43f5e"];

interface KPIData {
  totalReports: number;
  highRiskToday: number;
  activeClusters: number;
  flaggedEntities: number;
  totalEntities: number;
  totalEdges: number;
  reportsByScamType: Array<{ scamType: string; count: number }>;
  riskBreakdown: Array<{ name: string; value: number; color: string }>;
  recentReports: Array<{
    id: string;
    createdAt: string;
    inputType: string;
    riskLevel: string;
    riskScore: number;
    scamType: string | null;
    reportedToNCRB: boolean;
    city: string;
  }>;
}

function KPICard({
  label, value, icon, color, bg, delay, sub,
}: {
  label: string;
  value: number | string;
  icon: string;
  color: string;
  bg: string;
  delay: number;
  sub?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, ease: "easeOut" }}
      className="kpi-card p-5 group cursor-default"
    >
      <div className="flex items-start justify-between mb-4">
        <div className={`w-11 h-11 rounded-xl ${bg} flex items-center justify-center text-xl shadow-sm flex-shrink-0`}>
          {icon}
        </div>
        <div className={`text-xs font-mono font-bold px-2 py-0.5 rounded-full ${color} opacity-70 bg-white/5`}>
          LIVE
        </div>
      </div>
      <div className={`text-3xl font-black font-display ${color} mb-1 tabular-nums`}>
        {typeof value === "number" ? value.toLocaleString() : value}
      </div>
      <div className="text-xs text-dark-300 font-medium">{label}</div>
      {sub && <div className="text-[10px] text-dark-400 mt-0.5">{sub}</div>}
    </motion.div>
  );
}

const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number; name?: string }>; label?: string }) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass-card px-4 py-3 border border-white/10">
        <p className="text-xs text-dark-300 mb-1">{label}</p>
        <p className="text-white font-bold">{payload[0].value} reports</p>
      </div>
    );
  }
  return null;
};

export default function OfficerDashboard() {
  const [kpi, setKpi] = useState<KPIData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadKPI = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    try {
      const res = await fetch("/api/kpi");
      const data = await res.json();
      setKpi(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadKPI();
    const interval = setInterval(() => loadKPI(true), 30000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="p-8 space-y-6">
        <div className="h-8 w-48 rounded-xl shimmer mb-2" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1,2,3,4].map(i => <div key={i} className="kpi-card p-5 h-32 shimmer" />)}
        </div>
        <div className="grid grid-cols-2 gap-6">
          <div className="glass-card h-72 shimmer" />
          <div className="glass-card h-72 shimmer" />
        </div>
      </div>
    );
  }

  if (!kpi) return <div className="p-8 text-dark-400">Failed to load intelligence data.</div>;

  return (
    <div className="p-6 lg:p-8 space-y-7 max-w-[1400px]">

      {/* ── Header ──────────────────────────────────────── */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-2xl font-black font-display text-white">Command Center</h1>
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-red-500/10 border border-red-500/20">
              <span className="relative flex h-1.5 w-1.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-red-400" />
              </span>
              <span className="text-[10px] text-red-400 font-mono font-bold">LIVE</span>
            </div>
          </div>
          <p className="text-sm text-dark-300">Real-time fraud intelligence — all data from live database queries</p>
        </div>
        <button
          onClick={() => loadKPI(true)}
          disabled={refreshing}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm text-dark-300 hover:text-white border border-white/10 hover:border-indigo-500/30 hover:bg-indigo-500/5 transition-all disabled:opacity-40"
        >
          <motion.span animate={refreshing ? { rotate: 360 } : { rotate: 0 }} transition={{ repeat: refreshing ? Infinity : 0, duration: 0.8, ease: "linear" }}>
            ↻
          </motion.span>
          Refresh
        </button>
      </div>

      {/* ── KPI Strip ───────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          label="Total Reports" value={kpi.totalReports}
          icon="📋" color="text-indigo-400" bg="bg-indigo-500/10"
          delay={0.05} sub={`${kpi.totalEntities} entities tracked`}
        />
        <KPICard
          label="HIGH Risk Today" value={kpi.highRiskToday}
          icon="🚨" color="text-red-400" bg="bg-red-500/10"
          delay={0.1} sub="Requires immediate attention"
        />
        <KPICard
          label="Active Clusters" value={kpi.activeClusters}
          icon="🔗" color="text-amber-400" bg="bg-amber-500/10"
          delay={0.15} sub={`${kpi.totalEdges} entity connections`}
        />
        <KPICard
          label="Flagged Entities" value={kpi.flaggedEntities}
          icon="⚠️" color="text-purple-400" bg="bg-purple-500/10"
          delay={0.2} sub="Known suspicious actors"
        />
      </div>

      {/* ── Quick Actions ────────────────────────────────── */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { href: "/officer/graph", label: "Open Fraud Graph", icon: "🔗", desc: "Visualise entity networks", color: "border-indigo-500/20 hover:border-indigo-400/40 hover:bg-indigo-500/5" },
          { href: "/officer/copilot", label: "AI Copilot", icon: "🤖", desc: "Query with natural language", color: "border-amber-500/20 hover:border-amber-400/40 hover:bg-amber-500/5" },
          { href: "/officer/monitor", label: "Session Monitor", icon: "📡", desc: "Live call analysis", color: "border-red-500/20 hover:border-red-400/40 hover:bg-red-500/5" },
        ].map((action, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 + i * 0.05 }}>
            <Link href={action.href}>
              <div className={`glass-card p-4 flex items-center gap-3 cursor-pointer border ${action.color} transition-all group`}>
                <span className="text-2xl">{action.icon}</span>
                <div>
                  <div className="text-sm font-semibold text-white group-hover:text-indigo-200 transition-colors">{action.label}</div>
                  <div className="text-xs text-dark-400">{action.desc}</div>
                </div>
                <motion.span className="ml-auto text-dark-400 group-hover:text-white transition-colors"
                  animate={{ x: [0, 3, 0] }} transition={{ repeat: Infinity, duration: 1.5 }}>→</motion.span>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>

      {/* ── Charts ──────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Bar chart */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass-card p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-sm font-bold text-white">Reports by Scam Type</h3>
              <p className="text-xs text-dark-400 mt-0.5">Distribution across fraud categories</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={kpi.reportsByScamType} barSize={28}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
              <XAxis dataKey="scamType" tick={{ fill: "#6b6b8f", fontSize: 10 }} angle={-15} textAnchor="end" height={50} tickLine={false} />
              <YAxis tick={{ fill: "#6b6b8f", fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                {kpi.reportsByScamType.map((_, i) => (
                  <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} fillOpacity={0.9} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Donut chart — REAL data */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }} className="glass-card p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-sm font-bold text-white">Risk Level Distribution</h3>
              <p className="text-xs text-dark-400 mt-0.5">Live from database · real counts</p>
            </div>
          </div>
          <div className="flex items-center gap-6">
            <div className="flex-1">
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={kpi.riskBreakdown}
                    cx="50%" cy="50%"
                    innerRadius={55} outerRadius={85}
                    paddingAngle={3} dataKey="value"
                    strokeWidth={0}
                  >
                    {kpi.riskBreakdown.map((entry, i) => (
                      <Cell key={i} fill={entry.color} fillOpacity={0.85} />
                    ))}
                  </Pie>
                  <Tooltip content={({ active, payload }) => {
                    if (active && payload?.[0]) {
                      return (
                        <div className="glass-card px-3 py-2 border border-white/10 text-sm">
                          <span className="text-white font-bold">{payload[0].value}</span>
                          <span className="text-dark-300 ml-1">{payload[0].name}</span>
                        </div>
                      );
                    }
                    return null;
                  }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-3 flex-shrink-0">
              {kpi.riskBreakdown.map((item) => (
                <div key={item.name} className="flex items-center gap-3">
                  <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: item.color }} />
                  <div>
                    <div className="text-xs text-dark-200 font-medium">{item.name}</div>
                    <div className="text-lg font-black font-display" style={{ color: item.color }}>{item.value}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>

      {/* ── Recent Reports Table ─────────────────────────── */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }} className="glass-card overflow-hidden">
        <div className="px-6 py-4 border-b border-white/[0.06] flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-white">Recent Reports</h3>
            <p className="text-xs text-dark-400">Latest citizen fraud submissions</p>
          </div>
          <Link href="/officer/copilot" className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors">
            Query with AI →
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/[0.05]">
                {["Date", "Type", "Risk", "Score", "Scam Type", "City", "NCRB"].map(h => (
                  <th key={h} className="text-left py-3 px-4 text-[11px] text-dark-400 font-medium uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.03]">
              {kpi.recentReports.map((r, i) => (
                <motion.tr
                  key={r.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + i * 0.03 }}
                  className="table-row-hover group"
                >
                  <td className="py-3.5 px-4 text-dark-300 text-xs font-mono">
                    {new Date(r.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}
                  </td>
                  <td className="py-3.5 px-4 text-dark-200 capitalize text-xs">{r.inputType}</td>
                  <td className="py-3.5 px-4">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      r.riskLevel === "HIGH" ? "badge-high" : r.riskLevel === "MEDIUM" ? "badge-medium" : "badge-low"
                    }`}>
                      {r.riskLevel}
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2">
                      <div className="w-12 h-1.5 rounded-full bg-dark-600 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{
                            width: `${r.riskScore}%`,
                            backgroundColor: r.riskScore >= 70 ? "#ef4444" : r.riskScore >= 40 ? "#f59e0b" : "#22c55e",
                          }}
                        />
                      </div>
                      <span className="text-white font-mono text-xs font-bold">{r.riskScore}</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-dark-200 text-xs max-w-[140px] truncate">{r.scamType || "—"}</td>
                  <td className="py-3.5 px-4 text-dark-200 text-xs">{r.city}</td>
                  <td className="py-3.5 px-4">
                    {r.reportedToNCRB ? (
                      <span className="text-green-400 text-xs flex items-center gap-1">✓ Filed</span>
                    ) : (
                      <span className="text-dark-500 text-xs">Pending</span>
                    )}
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}
