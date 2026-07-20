"use client";

// ═══════════════════════════════════════════════════════════════
// Digital Arrest Scam Session Monitor
// Live transcript reveal + real-time risk scoring
// ═══════════════════════════════════════════════════════════════

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import type { MonitorSession, AlertEntry, RiskLevel } from "@/lib/types";

// ─── Mock Transcripts ────────────────────────────────────────

const MOCK_SESSIONS: Omit<MonitorSession, "currentRiskScore" | "currentRiskLevel" | "isActive" | "alertFired">[] = [
  {
    id: "session-001",
    callerId: "+91-98765-43210",
    callerType: "Unknown",
    city: "Mumbai",
    startTime: "2026-07-18 23:05:12",
    transcript: [
      "Hello, am I speaking with Mr. Ramesh Kumar?",
      "Yes, this is Officer Suresh from CBI Cyber Crime Unit, case number CCU-2026-8834.",
      "Sir, your Aadhaar card number ending in 4521 has been linked to a money laundering network in Delhi.",
      "We have issued a digital arrest warrant against you under Prevention of Money Laundering Act.",
      "You must not disconnect this call or inform anyone — this is a matter of national security.",
      "To clear your name, you need to transfer ₹3,50,000 to a safe RBI-verified account immediately.",
      "If you don't cooperate, our officers will arrive at your home within 30 minutes.",
      "I'm activating your video arrest now — please stay on camera and do not move.",
    ],
  },
  {
    id: "session-002",
    callerId: "+91-87654-32109",
    callerType: "Unknown",
    city: "Delhi",
    startTime: "2026-07-18 23:08:45",
    transcript: [
      "Is this Mrs. Sunita Sharma?",
      "This is Airtel customer care calling about your account.",
      "Your number is scheduled for deactivation due to Aadhaar KYC mismatch.",
      "To prevent deactivation, please share the OTP sent to your number.",
      "Ma'am, this is urgent — you have only 10 minutes or your number will be permanently disconnected.",
      "Please also confirm your bank account linked with this number.",
    ],
  },
  {
    id: "session-003",
    callerId: "+91-76543-21098",
    callerType: "Unknown",
    city: "Bengaluru",
    startTime: "2026-07-18 23:12:20",
    transcript: [
      "Hello, I'm calling from Amazon customer support.",
      "We noticed an unauthorized order of ₹45,000 was placed from your account.",
      "To cancel this order and get a refund, I'll need to verify your account.",
      "Could you please share your Amazon login OTP for account verification?",
    ],
  },
  {
    id: "session-004",
    callerId: "+91-99887-76655",
    callerType: "Unknown",
    city: "Hyderabad",
    startTime: "2026-07-18 23:15:33",
    transcript: [
      "Hi, is this Mr. Venkat?",
      "I'm calling from SBI home loans department.",
      "Congratulations! You've been pre-approved for a home loan of ₹50 lakhs.",
      "To process your application, there's a one-time processing fee of ₹5,999.",
      "Once paid, the loan amount will be credited within 24 hours — no documents needed.",
    ],
  },
  {
    id: "session-005",
    callerId: "+91-11223-34455",
    callerType: "Delivery",
    city: "Pune",
    startTime: "2026-07-18 23:18:10",
    transcript: [
      "Hello, this is Swiggy delivery partner Rajan.",
      "I'm at your building gate for your order.",
      "Your address shows Flat 3B — is that correct?",
      "I'll be there in 2 minutes, please come down.",
    ],
  },
  {
    id: "session-006",
    callerId: "+91-55443-32211",
    callerType: "Unknown",
    city: "Kolkata",
    startTime: "2026-07-18 23:20:55",
    transcript: [
      "Hello sir, I am calling from TRAI — Telecom Regulatory Authority of India.",
      "We have received a complaint that your mobile number is being used to send fake messages.",
      "Your number will be permanently blocked in 2 hours unless you verify your identity.",
      "Please share your Aadhaar number and the OTP we are sending to prevent blocking.",
      "Sir, this is a government directive — non-compliance will result in legal action.",
    ],
  },
];

// ─── Risk Bar Component ──────────────────────────────────────

function RiskBar({ score, level }: { score: number; level: RiskLevel }) {
  const color =
    level === "HIGH" ? "bg-red-500" : level === "MEDIUM" ? "bg-amber-500" : "bg-green-500";
  return (
    <div className="w-full h-1.5 bg-dark-600 rounded-full overflow-hidden">
      <motion.div
        animate={{ width: `${score}%` }}
        transition={{ duration: 0.5 }}
        className={`h-full rounded-full ${color}`}
      />
    </div>
  );
}

// ─── Session Card Component ──────────────────────────────────

function SessionCard({
  session,
  onAlert,
}: {
  session: MonitorSession;
  onAlert: (session: MonitorSession) => void;
}) {
  const [visibleLines, setVisibleLines] = useState(0);
  const [riskScore, setRiskScore] = useState(0);
  const [riskLevel, setRiskLevel] = useState<RiskLevel>("LOW");
  const [alertFired, setAlertFired] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const classifyTranscript = useCallback(async (lines: string[]) => {
    if (lines.length === 0) return;
    const transcript = lines.join("\n");
    try {
      const res = await fetch("/api/monitor/classify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transcript }),
      });
      const data = await res.json();
      if (data.classification) {
        setRiskScore(data.classification.risk_score);
        setRiskLevel(data.classification.risk_level);

        if (data.classification.risk_level === "HIGH" && !alertFired) {
          setAlertFired(true);
          onAlert({ ...session, currentRiskScore: data.classification.risk_score, currentRiskLevel: "HIGH", isActive: true, alertFired: true });
        }
      }
    } catch (e) {
      console.error("classify error", e);
    }
  }, [alertFired, session, onAlert]);

  useEffect(() => {
    if (!session.isActive) return;

    let lineIdx = 0;
    intervalRef.current = setInterval(() => {
      lineIdx++;
      setVisibleLines(lineIdx);

      const currentLines = session.transcript.slice(0, lineIdx);
      classifyTranscript(currentLines);

      if (lineIdx >= session.transcript.length) {
        clearInterval(intervalRef.current!);
      }
    }, 2500);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [session.isActive, session.transcript, classifyTranscript]);

  const riskColor =
    riskLevel === "HIGH" ? "border-red-500/40" : riskLevel === "MEDIUM" ? "border-amber-500/40" : "border-white/10";

  return (
    <motion.div
      layout
      className={`glass-card p-5 border ${riskColor} transition-colors duration-500`}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-mono text-dark-300">{session.callerId}</span>
            <span className="px-2 py-0.5 text-xs rounded-full bg-dark-600 text-dark-300">
              {session.city}
            </span>
            {session.isActive && (
              <span className="flex items-center gap-1 text-xs text-green-400">
                <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse inline-block" />
                LIVE
              </span>
            )}
          </div>
          <p className="text-xs text-dark-400">{session.startTime}</p>
        </div>

        {/* Risk Score */}
        <div className="text-right">
          <motion.div
            animate={{ scale: riskScore > 70 ? [1, 1.1, 1] : 1 }}
            transition={{ repeat: riskScore > 70 ? Infinity : 0, duration: 1 }}
            className={`text-2xl font-bold ${
              riskLevel === "HIGH" ? "text-red-400" : riskLevel === "MEDIUM" ? "text-amber-400" : "text-green-400"
            }`}
          >
            {riskScore}
          </motion.div>
          <span
            className={`text-xs font-semibold ${
              riskLevel === "HIGH" ? "text-red-400" : riskLevel === "MEDIUM" ? "text-amber-400" : "text-green-400"
            }`}
          >
            {riskLevel}
          </span>
        </div>
      </div>

      {/* Risk Bar */}
      <div className="mb-4">
        <RiskBar score={riskScore} level={riskLevel} />
      </div>

      {/* Transcript */}
      <div className="space-y-2 max-h-48 overflow-y-auto">
        <AnimatePresence>
          {session.transcript.slice(0, visibleLines).map((line, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex gap-2 text-sm"
            >
              <span className="text-dark-400 text-xs mt-0.5 flex-shrink-0">{i + 1}.</span>
              <p className="text-dark-200">{line}</p>
            </motion.div>
          ))}
        </AnimatePresence>

        {session.isActive && visibleLines < session.transcript.length && (
          <div className="flex items-center gap-2 text-xs text-dark-400 mt-2">
            <span className="w-1.5 h-1.5 rounded-full bg-dark-400 animate-pulse" />
            Receiving transcript...
          </div>
        )}
      </div>

      {alertFired && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mt-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-sm text-red-400 font-medium"
        >
          🚨 Digital Arrest Scam Pattern Detected — Auto-alert generated
        </motion.div>
      )}
    </motion.div>
  );
}

// ─── Main Monitor Page ───────────────────────────────────────

export default function MonitorPage() {
  const [activeSessions, setActiveSessions] = useState<MonitorSession[]>([]);
  const [alerts, setAlerts] = useState<AlertEntry[]>([]);
  const [started, setStarted] = useState(false);

  const handleStart = () => {
    setStarted(true);
    const sessions: MonitorSession[] = MOCK_SESSIONS.map((s) => ({
      ...s,
      currentRiskScore: 0,
      currentRiskLevel: "LOW",
      isActive: true,
      alertFired: false,
    }));
    setActiveSessions(sessions);
  };

  const handleAlert = useCallback((session: MonitorSession) => {
    const alertEntry: AlertEntry = {
      id: `alert-${Date.now()}`,
      sessionId: session.id,
      timestamp: new Date().toLocaleTimeString(),
      message: `Digital Arrest Scam Pattern Detected on session from ${session.city} (${session.callerId})`,
      riskScore: session.currentRiskScore,
      riskLevel: "HIGH",
    };

    setAlerts((prev) => [alertEntry, ...prev]);

    toast.error("🚨 Digital Arrest Scam Pattern Detected", {
      description: `Auto-alert generated for caller ${session.callerId} in ${session.city}`,
      duration: 6000,
    });
  }, []);

  return (
    <div className="p-6 lg:p-8 h-screen overflow-y-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white mb-1">Digital Arrest Scam Monitor</h1>
        <p className="text-sm text-dark-300">
          Live call transcript analysis — risk scores update in real time as transcript is revealed
        </p>
      </div>

      {!started ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center justify-center py-24 gap-6"
        >
          <div className="text-6xl">📡</div>
          <h2 className="text-xl font-semibold text-white">Session Monitor Ready</h2>
          <p className="text-dark-400 text-center max-w-md">
            Click Start to begin live monitoring of {MOCK_SESSIONS.length} call sessions. 
            Transcripts will be revealed line by line and re-classified in real time.
          </p>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleStart}
            className="px-8 py-3 bg-gradient-to-r from-brand-primary to-brand-secondary rounded-xl font-semibold text-white hover:shadow-lg hover:shadow-brand-primary/20 transition-all"
          >
            Start Live Monitoring
          </motion.button>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Sessions Grid */}
          <div className="xl:col-span-2 space-y-4">
            {activeSessions.map((session) => (
              <SessionCard key={session.id} session={session} onAlert={handleAlert} />
            ))}
          </div>

          {/* Alerts Log */}
          <div className="glass-card p-5">
            <h3 className="text-sm font-semibold text-dark-200 mb-4 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              Alert Log
            </h3>

            {alerts.length === 0 ? (
              <p className="text-xs text-dark-400 text-center py-8">
                No alerts yet. Monitoring active sessions...
              </p>
            ) : (
              <div className="space-y-3">
                <AnimatePresence>
                  {alerts.map((alert) => (
                    <motion.div
                      key={alert.id}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="p-3 rounded-xl bg-red-500/10 border border-red-500/20"
                    >
                      <div className="flex justify-between items-start mb-1">
                        <span className="text-xs text-red-400 font-semibold">HIGH RISK</span>
                        <span className="text-xs text-dark-400">{alert.timestamp}</span>
                      </div>
                      <p className="text-xs text-dark-200 leading-relaxed">{alert.message}</p>
                      <p className="text-xs text-dark-400 mt-1">Risk Score: {alert.riskScore}/100</p>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
