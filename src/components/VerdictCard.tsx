"use client";

// ═══════════════════════════════════════════════════════════════
// VerdictCard — Color-coded fraud risk assessment display
// ═══════════════════════════════════════════════════════════════

import { motion } from "framer-motion";
import type { FraudClassification } from "@/lib/types";

interface VerdictCardProps {
  classification: FraudClassification;
  reportId: string;
  onReportToNCRB?: (reportId: string) => void;
  reported?: boolean;
}

const riskConfig = {
  HIGH: {
    bg: "from-red-500/20 to-red-900/20",
    border: "border-red-500/40",
    badge: "bg-red-500/20 text-red-400",
    glow: "glow-red",
    icon: "🚨",
    label: "High Risk",
    barColor: "bg-red-500",
  },
  MEDIUM: {
    bg: "from-amber-500/20 to-amber-900/20",
    border: "border-amber-500/40",
    badge: "bg-amber-500/20 text-amber-400",
    glow: "glow-amber",
    icon: "⚠️",
    label: "Medium Risk",
    barColor: "bg-amber-500",
  },
  LOW: {
    bg: "from-green-500/20 to-green-900/20",
    border: "border-green-500/40",
    badge: "bg-green-500/20 text-green-400",
    glow: "glow-green",
    icon: "✅",
    label: "Low Risk",
    barColor: "bg-green-500",
  },
};

export default function VerdictCard({
  classification,
  reportId,
  onReportToNCRB,
  reported = false,
}: VerdictCardProps) {
  const config = riskConfig[classification.risk_level];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className={`rounded-2xl border ${config.border} bg-gradient-to-br ${config.bg} p-5 ${config.glow} max-w-md`}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="text-2xl">{config.icon}</span>
          <span className={`px-3 py-1 rounded-full text-sm font-semibold ${config.badge}`}>
            {config.label}
          </span>
        </div>
        {classification.scam_type && (
          <span className="px-2 py-1 rounded-lg text-xs font-medium bg-white/5 text-dark-100 border border-white/10">
            {classification.scam_type}
          </span>
        )}
      </div>

      {/* Risk Score Bar */}
      <div className="mb-4">
        <div className="flex justify-between text-sm mb-1">
          <span className="text-dark-200">Risk Score</span>
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="font-bold text-white"
          >
            {classification.risk_score}/100
          </motion.span>
        </div>
        <div className="w-full h-2 rounded-full bg-dark-600 overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${classification.risk_score}%` }}
            transition={{ duration: 1, ease: "easeOut", delay: 0.3 }}
            className={`h-full rounded-full ${config.barColor}`}
          />
        </div>
      </div>

      {/* Explanation */}
      <p className="text-sm text-dark-100 leading-relaxed mb-4">
        {classification.explanation}
      </p>

      {/* Matched Patterns */}
      {classification.matched_patterns.length > 0 && (
        <div className="mb-4">
          <p className="text-xs text-dark-300 uppercase tracking-wider mb-2">
            Detected Patterns
          </p>
          <div className="flex flex-wrap gap-1.5">
            {classification.matched_patterns.map((pattern, i) => (
              <span
                key={i}
                className="px-2 py-0.5 text-xs rounded-md bg-white/5 text-dark-200 border border-white/5"
              >
                {pattern}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Recommended Actions */}
      {classification.recommended_action.length > 0 && (
        <div className="mb-4">
          <p className="text-xs text-dark-300 uppercase tracking-wider mb-2">
            Recommended Actions
          </p>
          <ul className="space-y-1.5">
            {classification.recommended_action.map((action, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-dark-100">
                <span className="text-brand-primary mt-0.5 text-xs">▸</span>
                {action}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Report to NCRB Button */}
      {classification.should_report && (
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => onReportToNCRB?.(reportId)}
          disabled={reported}
          className={`w-full mt-2 py-2.5 rounded-xl text-sm font-semibold transition-all ${
            reported
              ? "bg-green-500/20 text-green-400 cursor-default"
              : "bg-red-500/20 text-red-400 hover:bg-red-500/30 border border-red-500/30 cursor-pointer"
          }`}
        >
          {reported ? "✓ Reported to NCRB" : "🛡️ Report to NCRB (cybercrime.gov.in)"}
        </motion.button>
      )}

      {/* Confidence */}
      <div className="mt-3 text-right">
        <span className="text-xs text-dark-400">
          Confidence: {classification.confidence}%
        </span>
      </div>
    </motion.div>
  );
}
