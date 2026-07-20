"use client";

// ═══════════════════════════════════════════════════════════════
// Citizen Fraud Shield — Premium Chat UI
// ═══════════════════════════════════════════════════════════════

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import type { FraudClassification } from "@/lib/types";
import Link from "next/link";

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: string;
  classification?: FraudClassification;
  reportId?: string;
  reported?: boolean;
}

// ─── VerdictCard ──────────────────────────────────────────────
function VerdictCard({
  classification, reportId, onReport, reported,
}: {
  classification: FraudClassification;
  reportId: string;
  onReport: (id: string) => void;
  reported: boolean;
}) {
  const isHigh = classification.risk_level === "HIGH";
  const isMed = classification.risk_level === "MEDIUM";

  const colorClass = isHigh ? "verdict-high" : isMed ? "verdict-medium" : "verdict-low";
  const scoreColor = isHigh ? "#ef4444" : isMed ? "#f59e0b" : "#22c55e";
  const badgeClass = isHigh
    ? "bg-red-500/20 text-red-300 border-red-500/30"
    : isMed
    ? "bg-amber-500/20 text-amber-300 border-amber-500/30"
    : "bg-green-500/20 text-green-300 border-green-500/30";

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96, y: 8 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className={`mt-3 rounded-2xl p-4 ${colorClass} ${isHigh ? "risk-pulse" : ""}`}
    >
      {/* Header row */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2.5">
          <span className="text-xl">{isHigh ? "🚨" : isMed ? "⚠️" : "✅"}</span>
          <div>
            <div className={`text-sm font-bold ${isHigh ? "text-red-300" : isMed ? "text-amber-300" : "text-green-300"}`}>
              {classification.risk_level === "HIGH" ? "High Risk" : classification.risk_level === "MEDIUM" ? "Medium Risk" : "Low Risk"}
            </div>
            {classification.scam_type && (
              <div className={`text-xs px-2 py-0.5 rounded-full border mt-0.5 inline-block ${badgeClass}`}>
                {classification.scam_type}
              </div>
            )}
          </div>
        </div>
        <div className="text-right">
          <div className="text-2xl font-black font-display tabular-nums" style={{ color: scoreColor }}>
            {classification.risk_score}
          </div>
          <div className="text-[10px] text-dark-400">/ 100</div>
        </div>
      </div>

      {/* Score bar */}
      <div className="mb-3">
        <div className="flex justify-between text-[10px] text-dark-400 mb-1">
          <span>Risk Score</span>
          <span>{classification.risk_score}/100</span>
        </div>
        <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
          <motion.div
            className="h-full rounded-full"
            style={{ backgroundColor: scoreColor }}
            initial={{ width: 0 }}
            animate={{ width: `${classification.risk_score}%` }}
            transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
          />
        </div>
      </div>

      {/* Patterns */}
      {classification.matched_patterns.length > 0 && (
        <div className="mb-3">
          <div className="text-[10px] uppercase text-dark-400 font-mono tracking-wider mb-1.5">Detected Patterns</div>
          <div className="flex flex-wrap gap-1.5">
            {classification.matched_patterns.slice(0, 4).map((p, i) => (
              <span key={i} className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-dark-200 font-mono">
                {p}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="mb-3">
        <div className="text-[10px] uppercase text-dark-400 font-mono tracking-wider mb-1.5">Recommended Actions</div>
        <ul className="space-y-1">
          {classification.recommended_action.slice(0, 4).map((a, i) => (
            <li key={i} className="text-xs text-dark-200 flex items-start gap-1.5">
              <span className="text-indigo-400 mt-0.5 flex-shrink-0">›</span>
              {a}
            </li>
          ))}
        </ul>
      </div>

      {/* NCRB Report Button */}
      {classification.should_report && (
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => onReport(reportId)}
          disabled={reported}
          className={`w-full mt-2 py-2.5 rounded-xl text-sm font-bold transition-all ${
            reported
              ? "bg-green-500/20 text-green-400 border border-green-500/30 cursor-not-allowed"
              : "bg-gradient-to-r from-red-600 to-rose-600 text-white hover:from-red-500 hover:to-rose-500 shadow-lg shadow-red-500/25"
          }`}
        >
          {reported ? "✓ Reported to NCRB" : "🛡️ Report to NCRB (cybercrime.gov.in)"}
        </motion.button>
      )}

      <div className="text-[10px] text-dark-500 text-right mt-2">Confidence: {classification.confidence}%</div>
    </motion.div>
  );
}

// ─── Suggested Examples ───────────────────────────────────────
const EXAMPLES = [
  {
    icon: "🚨",
    label: "Digital Arrest Scam",
    text: "Someone from CBI called saying I have an arrest warrant for money laundering. They want me to stay on video call and transfer ₹2 lakh to a 'safe account' immediately.",
  },
  {
    icon: "💳",
    label: "UPI Refund Fraud",
    text: "Got a UPI collect request from 'refund.process@axl' for ₹15,000 claiming Amazon refund for a wrong order I never placed.",
  },
  {
    icon: "✅",
    label: "Legitimate Transaction",
    text: "My friend Priya sent me a Google Pay request for ₹750 to split our dinner bill at a restaurant.",
  },
];

// ─── Main Page ────────────────────────────────────────────────
export default function CitizenPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      text: "Welcome to SentinelAI Fraud Shield! 🛡️ Paste any suspicious message, describe a call, or share a payment request — I'll analyze it for fraud indicators and give you an instant verdict.",
      isUser: false,
      timestamp: new Date().toLocaleTimeString(),
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMsg: Message = {
      id: `u-${Date.now()}`,
      text: input.trim(),
      isUser: true,
      timestamp: new Date().toLocaleTimeString(),
    };

    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);

    try {
      const res = await fetch("/api/score-input", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ inputType: "message", rawInput: userMsg.text }),
      });
      const data = await res.json();

      setMessages(prev => [...prev, {
        id: `r-${Date.now()}`,
        text: data.classification?.explanation || "Analysis complete.",
        isUser: false,
        timestamp: new Date().toLocaleTimeString(),
        classification: data.classification,
        reportId: data.reportId,
        reported: false,
      }]);
    } catch {
      setMessages(prev => [...prev, {
        id: `err-${Date.now()}`,
        text: "Sorry, I couldn't analyze that right now. Please try again.",
        isUser: false,
        timestamp: new Date().toLocaleTimeString(),
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReportToNCRB = async (reportId: string) => {
    try {
      const res = await fetch("/api/reports", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reportId, reportedToNCRB: true }),
      });
      if (res.ok) {
        setMessages(prev => prev.map(m => m.reportId === reportId ? { ...m, reported: true } : m));
        toast.success("Report submitted to NCRB", {
          description: "Your case has been filed at the National Cyber Crime Reporting Portal.",
        });
      }
    } catch {
      toast.error("Failed to submit report. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-dark-900 bg-grid-fine flex flex-col">

      {/* Background orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="orb orb-primary w-[500px] h-[500px] top-[-100px] right-[-100px] opacity-60" />
        <div className="orb orb-secondary w-[400px] h-[400px] bottom-[100px] left-[-50px] opacity-40" />
      </div>

      {/* ── Header ─────────────────────────────────────── */}
      <header className="relative border-b border-white/[0.06] bg-dark-800/60 backdrop-blur-2xl sticky top-0 z-10">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-indigo-500/30 to-transparent" />
        <div className="max-w-3xl mx-auto px-4 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="text-dark-400 hover:text-white transition-colors text-sm px-2 py-1 rounded-lg hover:bg-white/5">
              ← Back
            </Link>
            <div className="w-px h-5 bg-white/10" />
            <div className="relative">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/25">
                <span className="text-lg">🛡️</span>
              </div>
            </div>
            <div>
              <h1 className="text-base font-bold text-white font-display leading-none">Fraud Shield</h1>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                <span className="text-[11px] text-green-400 font-medium">AI-Powered Protection Active</span>
              </div>
            </div>
          </div>
          <Link
            href="/officer"
            className="text-xs text-dark-300 hover:text-indigo-400 transition-colors px-3 py-1.5 rounded-lg border border-white/10 hover:border-indigo-500/30"
          >
            Officer Portal →
          </Link>
        </div>
      </header>

      {/* ── Messages ────────────────────────────────────── */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-6 max-w-3xl mx-auto w-full relative">

        <AnimatePresence mode="popLayout">
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
              className={`mb-5 flex ${msg.isUser ? "justify-end" : "justify-start"}`}
            >
              {/* System avatar */}
              {!msg.isUser && (
                <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-sm mr-2.5 flex-shrink-0 shadow-md shadow-indigo-500/20 mt-1">
                  🛡️
                </div>
              )}

              <div className={`max-w-[82%] ${msg.isUser ? "items-end" : "items-start"} flex flex-col`}>
                <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                  msg.isUser ? "chat-bubble-user text-white" : "chat-bubble-system text-dark-100"
                }`}>
                  {msg.text}
                </div>
                {msg.timestamp && (
                  <span className="text-[10px] text-dark-500 mt-1 px-1">{msg.timestamp}</span>
                )}
                {msg.classification && msg.reportId && (
                  <div className="w-full mt-1">
                    <VerdictCard
                      classification={msg.classification}
                      reportId={msg.reportId}
                      onReport={handleReportToNCRB}
                      reported={msg.reported ?? false}
                    />
                  </div>
                )}
              </div>

              {/* User avatar */}
              {msg.isUser && (
                <div className="w-9 h-9 rounded-2xl bg-dark-600 border border-white/10 flex items-center justify-center text-sm ml-2.5 flex-shrink-0 mt-1">
                  👤
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Loading */}
        {isLoading && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-start gap-2.5 mb-5">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-sm flex-shrink-0 shadow-md shadow-indigo-500/20">
              🛡️
            </div>
            <div className="chat-bubble-system px-5 py-3.5 flex items-center gap-3">
              <div className="flex gap-1.5">
                {[0, 150, 300].map(delay => (
                  <motion.span
                    key={delay}
                    className="w-2 h-2 rounded-full bg-indigo-400"
                    animate={{ y: [-4, 0, -4], opacity: [0.5, 1, 0.5] }}
                    transition={{ duration: 0.8, delay: delay / 1000, repeat: Infinity }}
                  />
                ))}
              </div>
              <span className="text-xs text-dark-300">Analyzing for fraud indicators...</span>
            </div>
          </motion.div>
        )}

        {/* Suggested examples */}
        {messages.length <= 1 && !isLoading && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mt-6"
          >
            <p className="text-xs text-dark-400 text-center mb-4 font-medium">Try one of these examples:</p>
            <div className="space-y-2.5">
              {EXAMPLES.map((ex, i) => (
                <motion.button
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + i * 0.1 }}
                  onClick={() => setInput(ex.text)}
                  className="w-full text-left p-3.5 rounded-2xl text-sm text-dark-200 bg-dark-700/40 border border-white/[0.06] hover:border-indigo-500/25 hover:bg-dark-700/60 transition-all group"
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span>{ex.icon}</span>
                    <span className="text-xs text-dark-400 font-mono">{ex.label}</span>
                  </div>
                  <span className="text-dark-300 group-hover:text-dark-100 transition-colors leading-relaxed">
                    &ldquo;{ex.text}&rdquo;
                  </span>
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}
      </div>

      {/* ── Input Area ──────────────────────────────────── */}
      <div className="relative border-t border-white/[0.06] bg-dark-800/60 backdrop-blur-2xl">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-indigo-500/20 to-transparent" />
        <form onSubmit={handleSubmit} className="max-w-3xl mx-auto px-4 py-4">
          <div className="flex gap-3 items-end">
            <div className="flex-1 relative">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSubmit(e); } }}
                placeholder="Paste a suspicious message or describe a call..."
                rows={input.split("\n").length > 2 ? 3 : 1}
                className="w-full bg-dark-700/60 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white placeholder-dark-400 focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/20 transition-all resize-none leading-relaxed"
                disabled={isLoading}
                style={{ minHeight: "48px", maxHeight: "120px" }}
              />
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              type="submit"
              disabled={isLoading || !input.trim()}
              className="px-6 py-3 rounded-2xl text-sm font-bold text-white disabled:opacity-40 disabled:cursor-not-allowed transition-all flex-shrink-0 btn-primary"
            >
              Analyze
            </motion.button>
          </div>
          <p className="text-[10px] text-dark-500 mt-2 text-center">
            🔒 Analyzed securely · Data never shared · NCRB integrated
          </p>
        </form>
      </div>
    </div>
  );
}
