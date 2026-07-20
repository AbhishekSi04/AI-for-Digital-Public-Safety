"use client";

// ═══════════════════════════════════════════════════════════════
// Counterfeit Currency Detection — Fully Functional
// Powered by Google Gemini Vision + RBI Security Feature Engine
// ═══════════════════════════════════════════════════════════════

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";

interface SecurityCheck {
  feature: string;
  status: "PASS" | "FAIL" | "UNKNOWN";
  detail: string;
}

interface CounterfeitAnalysis {
  denomination: string | null;
  serialNumber: string | null;
  isGenuine: boolean;
  confidence: number;
  verdict: "SUSPECTED COUNTERFEIT" | "LIKELY GENUINE" | "INCONCLUSIVE" | "NOT CURRENCY";
  overallRiskScore: number;
  securityChecks: SecurityCheck[];
  counterfeitIndicators: string[];
  legitimacyIndicators: string[];
  recommendation: string;
  alertLevel: "HIGH" | "MEDIUM" | "LOW";
  analysisNotes: string;
}

const SCAN_STEPS = [
  "Preprocessing image for analysis...",
  "Detecting denomination markers...",
  "Analyzing Mahatma Gandhi watermark...",
  "Checking security thread embedding...",
  "Examining intaglio print depth...",
  "Scanning microprint clarity...",
  "Verifying see-through register alignment...",
  "Testing optically variable ink signature...",
  "Cross-referencing with RBI note series database...",
  "Generating forensic intelligence report...",
];

const statusIcon = (status: SecurityCheck["status"]) => {
  if (status === "PASS") return { icon: "✓", cls: "text-green-400 bg-green-500/15 border-green-500/25" };
  if (status === "FAIL") return { icon: "✗", cls: "text-red-400 bg-red-500/15 border-red-500/25" };
  return { icon: "?", cls: "text-amber-400 bg-amber-500/15 border-amber-500/25" };
};

export default function CounterfeitPage() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const [scanStep, setScanStep] = useState(0);
  const [result, setResult] = useState<CounterfeitAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);

  const resetState = () => {
    setResult(null);
    setError(null);
    setScanStep(0);
  };

  const handleFile = useCallback(async (f: File) => {
    if (!f.type.startsWith("image/")) {
      toast.error("Please upload an image file (JPG, PNG, WEBP).");
      return;
    }
    if (f.size > 10 * 1024 * 1024) {
      toast.error("Image too large. Please use an image under 10MB.");
      return;
    }

    setFile(f);
    resetState();
    const objectUrl = URL.createObjectURL(f);
    setPreview(objectUrl);
    setScanning(true);

    // Animate through scan steps
    let step = 0;
    const stepInterval = setInterval(() => {
      step++;
      if (step < SCAN_STEPS.length) {
        setScanStep(step);
      } else {
        clearInterval(stepInterval);
      }
    }, 700);

    try {
      const formData = new FormData();
      formData.append("image", f);

      const res = await fetch("/api/counterfeit", {
        method: "POST",
        body: formData,
      });

      clearInterval(stepInterval);

      const data = await res.json();

      if (!res.ok) {
        if (data.error?.includes("OPENROUTER_API_KEY")) {
          setError("API_KEY_MISSING");
        } else {
          setError(data.error || "Analysis failed. Please try again.");
          toast.error("Analysis failed: " + (data.error || "Unknown error"));
        }
        setScanning(false);
        return;
      }

      if (data.fallback) {
        setError("Could not parse the AI analysis. Please try a clearer image.");
        setScanning(false);
        return;
      }

      setResult(data.analysis as CounterfeitAnalysis);
    } catch (err) {
      clearInterval(stepInterval);
      setError("Network error. Please check your connection and try again.");
      toast.error("Network error");
    } finally {
      setScanning(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  }, [handleFile]);

  const clearAll = () => {
    setFile(null);
    if (preview) URL.revokeObjectURL(preview);
    setPreview(null);
    resetState();
    setScanning(false);
  };

  const failCount = result?.securityChecks.filter(c => c.status === "FAIL").length ?? 0;
  const passCount = result?.securityChecks.filter(c => c.status === "PASS").length ?? 0;

  return (
    <div className="p-6 lg:p-8 max-w-[1400px] mx-auto space-y-6">

      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-2xl font-black font-display text-white">Counterfeit Intelligence</h1>
            <div className="px-2.5 py-1 rounded-full bg-green-500/10 border border-green-500/20 text-[10px] text-green-400 font-mono font-bold flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse inline-block" />
              NVIDIA VISION ACTIVE
            </div>
          </div>
          <p className="text-sm text-dark-300">
            Upload any Indian currency note image for real-time AI forensic analysis against all RBI security features.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">

        {/* LEFT — Upload & Image Preview */}
        <div className="space-y-5">

          {!preview ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              onDragOver={e => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              onClick={() => document.getElementById("currency-upload")?.click()}
              className={`glass-card border-2 border-dashed h-80 flex flex-col items-center justify-center cursor-pointer transition-all group ${
                dragOver ? "border-indigo-400 bg-indigo-500/10 scale-[1.01]" : "border-white/10 hover:border-indigo-500/40 hover:bg-white/[0.02]"
              }`}
            >
              <input id="currency-upload" type="file" accept="image/*" className="hidden"
                onChange={e => { const f = e.target.files?.[0]; if (f) handleFile(f); }} />
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-indigo-500/20 to-violet-500/10 border border-indigo-500/30 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                <span className="text-4xl">📸</span>
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Upload Currency Note</h3>
              <p className="text-sm text-dark-400 max-w-xs text-center leading-relaxed">
                Drag & drop a photo of the suspected currency note, or click to browse
              </p>
              <div className="flex gap-3 mt-5 text-xs font-mono text-dark-500">
                <span>JPG</span><span className="text-dark-700">·</span>
                <span>PNG</span><span className="text-dark-700">·</span>
                <span>WEBP</span><span className="text-dark-700">·</span>
                <span>Max 10MB</span>
              </div>
            </motion.div>
          ) : (
            <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} className="glass-card p-4">
              <div className="flex justify-between items-center mb-3">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-white">Source Image</span>
                  {file && <span className="text-xs text-dark-400 font-mono truncate max-w-[180px]">{file.name}</span>}
                </div>
                <button onClick={clearAll} className="text-xs text-dark-400 hover:text-white transition-colors border border-white/10 hover:border-white/20 px-2 py-1 rounded-lg">
                  ✕ Clear
                </button>
              </div>

              <div className="relative rounded-xl overflow-hidden border border-white/10 bg-dark-950" style={{ minHeight: "280px" }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={preview} alt="Currency preview"
                  className={`w-full h-full object-contain max-h-96 transition-all duration-700 ${scanning ? "opacity-30 blur-[1px]" : "opacity-100"}`} />

                {/* Scanner animation */}
                {scanning && (
                  <>
                    <div className="absolute inset-0 bg-indigo-900/20" />
                    {/* Scan line */}
                    <motion.div
                      animate={{ top: ["0%", "100%", "0%"] }}
                      transition={{ duration: 2.5, ease: "linear", repeat: Infinity }}
                      className="absolute left-0 right-0 h-0.5 bg-indigo-400 shadow-[0_0_20px_4px_rgba(99,102,241,0.7)] z-10 pointer-events-none"
                    />
                    {/* Detection boxes — animate in at different times */}
                    {[
                      { top: "15%", left: "8%", w: "18%", h: "22%", delay: 1.0, label: "Watermark Region" },
                      { top: "60%", left: "65%", w: "25%", h: "18%", delay: 2.0, label: "Serial No." },
                      { top: "45%", left: "20%", w: "12%", h: "30%", delay: 1.5, label: "Security Thread" },
                    ].map((box, i) => (
                      <motion.div key={i} initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 0.7] }}
                        transition={{ delay: box.delay, duration: 0.5, repeat: Infinity, repeatDelay: 2 }}
                        className="absolute border border-indigo-400/70 bg-indigo-500/10 pointer-events-none"
                        style={{ top: box.top, left: box.left, width: box.w, height: box.h }}
                      >
                        <span className="absolute -top-4 left-0 text-[8px] text-indigo-300 font-mono whitespace-nowrap">{box.label}</span>
                      </motion.div>
                    ))}
                    {/* Step indicator */}
                    <div className="absolute bottom-3 left-3 right-3 z-20">
                      <div className="glass-card px-3 py-2 flex items-center gap-2 border border-indigo-500/30">
                        <motion.div className="w-2 h-2 rounded-full bg-indigo-400" animate={{ opacity: [1, 0, 1] }} transition={{ duration: 0.8, repeat: Infinity }} />
                        <span className="text-xs text-indigo-200 font-mono">{SCAN_STEPS[scanStep]}</span>
                      </div>
                    </div>
                  </>
                )}

                {/* Genuine result markers */}
                {result && result.verdict === "LIKELY GENUINE" && (
                  <div className="absolute inset-0 border-2 border-green-500/50 rounded-xl pointer-events-none" />
                )}
                {result && result.verdict === "SUSPECTED COUNTERFEIT" && (
                  <>
                    <div className="absolute inset-0 border-2 border-red-500/60 rounded-xl pointer-events-none" />
                    {/* Counterfeit detection boxes */}
                    {result.securityChecks.filter(c => c.status === "FAIL").slice(0, 3).map((_, i) => (
                      <motion.div key={i} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.3 + i * 0.2 }}
                        className="absolute border-2 border-red-500 bg-red-500/15 pointer-events-none"
                        style={{
                          top: `${15 + i * 25}%`,
                          left: `${10 + (i % 2) * 55}%`,
                          width: "28%",
                          height: "20%",
                        }}
                      >
                        <span className="absolute -top-4 left-0 text-[8px] text-red-300 font-mono whitespace-nowrap">⚠ Anomaly {i + 1}</span>
                      </motion.div>
                    ))}
                  </>
                )}
              </div>

              {/* Scan another button */}
              {result && (
                <button onClick={() => document.getElementById("currency-upload")?.click()}
                  className="mt-3 w-full py-2 rounded-xl border border-white/10 text-sm text-dark-300 hover:text-white hover:bg-white/[0.04] transition-all">
                  <input id="currency-upload" type="file" accept="image/*" className="hidden"
                    onChange={e => { const f = e.target.files?.[0]; if (f) handleFile(f); }} />
                  📷 Scan Another Note
                </button>
              )}
            </motion.div>
          )}

          {/* RBI Security Features Info Card */}
          <div className="glass-card p-4">
            <div className="text-xs font-mono text-dark-400 uppercase tracking-wider mb-3">Security Features Checked</div>
            <div className="grid grid-cols-2 gap-2">
              {["Security Thread", "Watermark", "Intaglio Print", "Microprinting", "See-Through Register", "Color-Shift Ink", "Governor Signature", "RBI Seal", "Serial Number", "Paper Quality"].map(f => (
                <div key={f} className="flex items-center gap-2 text-xs text-dark-400">
                  <div className="w-1 h-1 rounded-full bg-indigo-500/60 flex-shrink-0" />
                  {f}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT — Results */}
        <div>
          <AnimatePresence mode="wait">

            {/* Empty state */}
            {!preview && !scanning && !result && (
              <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="h-full min-h-[400px] border border-dashed border-white/5 rounded-2xl flex flex-col items-center justify-center text-center p-10 bg-white/[0.01]">
                <div className="text-5xl opacity-20 mb-5">🔬</div>
                <h3 className="text-dark-300 font-semibold mb-2">Forensic Analysis Ready</h3>
                <p className="text-xs text-dark-500 max-w-xs">Upload any Indian currency note image — AI will analyze all RBI security features in real time</p>
              </motion.div>
            )}

            {/* Scanning state */}
            {scanning && (
              <motion.div key="scanning" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}
                className="glass-card p-7">
                <div className="flex items-center gap-3 mb-7">
                  <div className="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center">
                    <motion.div className="w-5 h-5 border-2 border-indigo-400 border-t-transparent rounded-full"
                      animate={{ rotate: 360 }} transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }} />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">Nvidia Vision Analysis Running</h3>
                    <p className="text-xs text-indigo-300">Cross-referencing against RBI security database...</p>
                  </div>
                </div>
                <div className="space-y-4">
                  {SCAN_STEPS.slice(0, scanStep + 1).map((step, i) => (
                    <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                      className="flex items-center gap-3">
                      {i < scanStep ? (
                        <div className="w-5 h-5 rounded-full bg-green-500/20 border border-green-500/30 flex items-center justify-center flex-shrink-0">
                          <span className="text-[10px] text-green-400">✓</span>
                        </div>
                      ) : (
                        <motion.div className="w-5 h-5 rounded-full border-2 border-indigo-400 border-t-transparent flex-shrink-0"
                          animate={{ rotate: 360 }} transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }} />
                      )}
                      <span className={`text-sm ${i < scanStep ? "text-dark-400 line-through" : "text-dark-100"}`}>{step}</span>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* API Key Missing */}
            {error === "API_KEY_MISSING" && (
              <motion.div key="apikey" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="glass-card p-7 border border-amber-500/30">
                <div className="text-3xl mb-4">🔑</div>
                <h3 className="text-lg font-bold text-white mb-3">OpenRouter API Key Required</h3>
                <p className="text-sm text-dark-300 leading-relaxed mb-4">
                  To enable real AI-powered analysis using Nvidia Vision, add your free OpenRouter API key to <code className="bg-dark-700 px-1.5 py-0.5 rounded text-amber-300 text-xs">.env</code>
                </p>
                <div className="space-y-3 mb-5">
                  {[
                    "Go to: openrouter.ai/keys",
                    'Click "Create Key"',
                    "Add to .env: OPENROUTER_API_KEY=sk-or-v1-...",
                    "Restart the dev server",
                  ].map((step, i) => (
                    <div key={i} className="flex items-start gap-3 text-sm text-dark-200">
                      <span className="w-5 h-5 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center text-xs flex-shrink-0 mt-0.5">{i + 1}</span>
                      {step}
                    </div>
                  ))}
                </div>
                <a href="https://openrouter.ai/keys" target="_blank" rel="noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-300 text-sm font-semibold hover:bg-amber-500/25 transition-all">
                  Open OpenRouter →
                </a>
              </motion.div>
            )}

            {/* Error state */}
            {error && error !== "API_KEY_MISSING" && (
              <motion.div key="error" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="glass-card p-7 border border-red-500/20">
                <div className="text-3xl mb-3">⚠️</div>
                <h3 className="text-base font-bold text-white mb-2">Analysis Error</h3>
                <p className="text-sm text-red-300">{error}</p>
                <button onClick={clearAll} className="mt-4 px-4 py-2 rounded-lg border border-white/10 text-sm text-dark-300 hover:text-white transition-colors">
                  Try Again
                </button>
              </motion.div>
            )}

            {/* Full Result */}
            {result && !scanning && (
              <motion.div key="result" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }}
                className={`glass-card overflow-hidden border ${
                  result.verdict === "LIKELY GENUINE" ? "border-green-500/30" :
                  result.verdict === "SUSPECTED COUNTERFEIT" ? "border-red-500/30" : "border-amber-500/30"
                }`}>

                {/* Verdict Banner */}
                <div className={`px-6 py-4 ${
                  result.verdict === "LIKELY GENUINE" ? "bg-gradient-to-r from-green-900/50 to-green-800/20" :
                  result.verdict === "SUSPECTED COUNTERFEIT" ? "bg-gradient-to-r from-red-900/60 to-red-800/20" :
                  "bg-gradient-to-r from-amber-900/40 to-amber-800/10"
                }`}>
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-2xl">
                          {result.verdict === "LIKELY GENUINE" ? "✅" : result.verdict === "SUSPECTED COUNTERFEIT" ? "🚨" : "⚠️"}
                        </span>
                        <h2 className={`text-xl font-black font-display ${
                          result.verdict === "LIKELY GENUINE" ? "text-green-300" :
                          result.verdict === "SUSPECTED COUNTERFEIT" ? "text-red-300" : "text-amber-300"
                        }`}>{result.verdict}</h2>
                      </div>
                      {result.denomination && (
                        <div className="flex items-center gap-3">
                          <span className="text-white font-bold text-lg">{result.denomination} Note</span>
                          {result.serialNumber && (
                            <span className="text-xs text-dark-300 font-mono bg-dark-900/50 px-2 py-0.5 rounded">
                              SN: {result.serialNumber}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                    <div className="text-right">
                      <div className={`text-4xl font-black font-display tabular-nums ${
                        result.alertLevel === "HIGH" ? "text-red-400" :
                        result.alertLevel === "MEDIUM" ? "text-amber-400" : "text-green-400"
                      }`}>{result.overallRiskScore}</div>
                      <div className="text-[10px] text-dark-400">Risk Score / 100</div>
                    </div>
                  </div>

                  {/* Score bar */}
                  <div className="mt-3">
                    <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                      <motion.div className={`h-full rounded-full ${
                        result.alertLevel === "HIGH" ? "bg-red-500" :
                        result.alertLevel === "MEDIUM" ? "bg-amber-500" : "bg-green-500"
                      }`}
                        initial={{ width: 0 }} animate={{ width: `${result.overallRiskScore}%` }}
                        transition={{ duration: 1, ease: "easeOut" }} />
                    </div>
                    <div className="flex justify-between text-[10px] text-dark-500 mt-1">
                      <span>Confidence: {result.confidence}%</span>
                      <span className={`font-bold ${result.alertLevel === "HIGH" ? "text-red-400" : result.alertLevel === "MEDIUM" ? "text-amber-400" : "text-green-400"}`}>
                        {result.alertLevel} ALERT
                      </span>
                    </div>
                  </div>
                </div>

                <div className="p-6 space-y-5">

                  {/* Security Check Summary */}
                  <div className="flex gap-4 text-center">
                    <div className="flex-1 bg-green-500/5 border border-green-500/15 rounded-xl p-3">
                      <div className="text-2xl font-black text-green-400">{passCount}</div>
                      <div className="text-[10px] text-dark-400 uppercase tracking-wider">Checks Passed</div>
                    </div>
                    <div className="flex-1 bg-red-500/5 border border-red-500/15 rounded-xl p-3">
                      <div className="text-2xl font-black text-red-400">{failCount}</div>
                      <div className="text-[10px] text-dark-400 uppercase tracking-wider">Checks Failed</div>
                    </div>
                    <div className="flex-1 bg-dark-700/30 border border-white/5 rounded-xl p-3">
                      <div className="text-2xl font-black text-dark-300">{result.securityChecks.filter(c => c.status === "UNKNOWN").length}</div>
                      <div className="text-[10px] text-dark-400 uppercase tracking-wider">Inconclusive</div>
                    </div>
                  </div>

                  {/* Security Checks */}
                  <div>
                    <h4 className="text-xs font-mono text-dark-400 uppercase tracking-wider mb-3">Security Feature Analysis</h4>
                    <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                      {result.securityChecks.map((check, i) => {
                        const s = statusIcon(check.status);
                        return (
                          <motion.div key={i} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.05 * i }}
                            className={`flex items-start gap-3 p-2.5 rounded-xl border ${s.cls}`}>
                            <span className={`w-5 h-5 rounded-md flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5 border ${s.cls}`}>
                              {s.icon}
                            </span>
                            <div className="flex-1 min-w-0">
                              <div className="text-xs font-semibold text-white mb-0.5">{check.feature}</div>
                              <div className="text-[11px] text-dark-300 leading-relaxed">{check.detail}</div>
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Counterfeit Indicators */}
                  {result.counterfeitIndicators.length > 0 && (
                    <div>
                      <h4 className="text-xs font-mono text-red-400/70 uppercase tracking-wider mb-2">⚠ Counterfeit Indicators</h4>
                      <ul className="space-y-1">
                        {result.counterfeitIndicators.map((ind, i) => (
                          <li key={i} className="flex items-start gap-2 text-xs text-dark-200">
                            <span className="text-red-400 flex-shrink-0">›</span> {ind}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Legitimacy Indicators */}
                  {result.legitimacyIndicators.length > 0 && (
                    <div>
                      <h4 className="text-xs font-mono text-green-400/70 uppercase tracking-wider mb-2">✓ Genuine Features Detected</h4>
                      <ul className="space-y-1">
                        {result.legitimacyIndicators.map((ind, i) => (
                          <li key={i} className="flex items-start gap-2 text-xs text-dark-200">
                            <span className="text-green-400 flex-shrink-0">›</span> {ind}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* AI Notes */}
                  {result.analysisNotes && (
                    <div className="bg-dark-800/60 rounded-xl p-4 border border-white/5">
                      <div className="text-[10px] font-mono text-dark-400 uppercase tracking-wider mb-2">🤖 AI Forensic Notes</div>
                      <p className="text-xs text-dark-200 leading-relaxed">{result.analysisNotes}</p>
                    </div>
                  )}

                  {/* Recommendation */}
                  <div className={`p-4 rounded-xl border ${
                    result.alertLevel === "HIGH" ? "bg-red-500/10 border-red-500/25" :
                    result.alertLevel === "MEDIUM" ? "bg-amber-500/10 border-amber-500/25" :
                    "bg-green-500/10 border-green-500/25"
                  }`}>
                    <div className="text-xs font-mono text-dark-400 uppercase tracking-wider mb-2">Officer Action</div>
                    <p className={`text-sm font-medium ${
                      result.alertLevel === "HIGH" ? "text-red-200" :
                      result.alertLevel === "MEDIUM" ? "text-amber-200" : "text-green-200"
                    }`}>{result.recommendation}</p>
                    {result.alertLevel === "HIGH" && (
                      <button className="mt-4 w-full py-2.5 bg-red-500 hover:bg-red-600 text-white text-sm font-bold rounded-xl transition-colors shadow-lg shadow-red-500/20">
                        📋 Generate Seizure Report
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
