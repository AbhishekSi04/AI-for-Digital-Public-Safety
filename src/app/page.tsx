"use client";

// ═══════════════════════════════════════════════════════════════
// SentinelAI — Landing Page (World-class design)
// ═══════════════════════════════════════════════════════════════

import { motion, useScroll, useTransform } from "framer-motion";
import Link from "next/link";
import { useEffect, useState, useRef } from "react";

// ─── Animated Counter ────────────────────────────────────────
function AnimatedCounter({
  target,
  prefix = "",
  suffix = "",
  decimals = 0,
  duration = 2000,
}: {
  target: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  duration?: number;
}) {
  const [value, setValue] = useState(0);
  const [started, setStarted] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting && !started) setStarted(true); },
      { threshold: 0.3 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [started]);

  useEffect(() => {
    if (!started) return;
    const steps = 60;
    const interval = duration / steps;
    const increment = target / steps;
    let current = 0;
    const timer = setInterval(() => {
      current += increment;
      if (current >= target) { setValue(target); clearInterval(timer); }
      else setValue(current);
    }, interval);
    return () => clearInterval(timer);
  }, [started, target, duration]);

  return (
    <div ref={ref} className="tabular-nums">
      {prefix}{decimals > 0 ? value.toFixed(decimals) : Math.floor(value).toLocaleString()}{suffix}
    </div>
  );
}

// ─── Particle Field ───────────────────────────────────────────
function ParticleField() {
  const particles = Array.from({ length: 30 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 2 + 0.5,
    delay: Math.random() * 5,
    duration: 8 + Math.random() * 8,
    opacity: 0.1 + Math.random() * 0.3,
  }));

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute rounded-full bg-brand-primary"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: p.size,
            height: p.size,
            opacity: p.opacity,
          }}
          animate={{
            y: [-15, 15, -15],
            x: [-8, 8, -8],
            opacity: [p.opacity, p.opacity * 2, p.opacity],
          }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
}

// ─── Threat Ticker ────────────────────────────────────────────
const TICKER_ITEMS = [
  "🚨 Digital Arrest Scam Detected — Mumbai • Risk Score 98",
  "⚠️ Suspicious UPI Request Flagged — Delhi • Risk Score 74",
  "🔴 Impersonation Scam Blocked — Bengaluru • Risk Score 91",
  "📡 Fraud Ring Cluster Identified — 7 entities connected",
  "✅ Report Filed with NCRB — Hyderabad Cyber Cell",
  "🚨 Fake CBI Officer Call Detected — Chennai • Risk Score 96",
  "⚠️ Phishing Link Identified — Kolkata • Risk Score 67",
];

function ThreatTicker() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setIndex((i) => (i + 1) % TICKER_ITEMS.length), 3000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="overflow-hidden h-7 flex items-center">
      <motion.div
        key={index}
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: -20, opacity: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="text-xs text-dark-200 font-mono whitespace-nowrap"
      >
        {TICKER_ITEMS[index]}
      </motion.div>
    </div>
  );
}

// ─── Stats ────────────────────────────────────────────────────
const STATS = [
  { value: 1140000, suffix: "+", prefix: "", label: "Cybercrime complaints in 2023", icon: "📊", color: "text-brand-primary" },
  { value: 1776, suffix: " Cr", prefix: "₹", label: "Stolen in digital arrest scams (2024)", icon: "💸", color: "text-risk-high", decimals: 0 },
  { value: 60, suffix: "%", prefix: "", label: "Year-on-year rise in cybercrime", icon: "📈", color: "text-amber-400" },
  { value: 50, suffix: "+", prefix: "", label: "Scam patterns in SentinelAI's engine", icon: "🤖", color: "text-green-400" },
];

// ─── How It Works ─────────────────────────────────────────────
const HOW_IT_WORKS = [
  {
    step: "01",
    icon: "💬",
    title: "Citizen Reports Suspicious Contact",
    desc: "Paste a message, describe a call, or share a payment request in the Fraud Shield chat — no personal details required.",
    color: "from-indigo-500/20 to-violet-500/10",
    border: "border-indigo-500/20",
  },
  {
    step: "02",
    icon: "🧠",
    title: "AI Multi-Pattern Analysis",
    desc: "Our engine scans for 50+ fraud signatures — digital arrest tactics, fake UPI refunds, phishing scripts — and scores risk 0–100.",
    color: "from-violet-500/20 to-fuchsia-500/10",
    border: "border-violet-500/20",
  },
  {
    step: "03",
    icon: "🛡️",
    title: "Guided Protection + Intelligence",
    desc: "Citizen gets actionable steps. One click files the report with NCRB. Law enforcement sees the case in their intelligence command center immediately.",
    color: "from-cyan-500/20 to-blue-500/10",
    border: "border-cyan-500/20",
  },
];

// ─── Feature Cards ────────────────────────────────────────────
const FEATURES = [
  {
    icon: "🛡️",
    title: "Fraud Shield",
    desc: "Real-time conversational fraud detection for 1.4 billion citizens",
    tag: "LIVE",
    href: "/citizen",
    color: "from-green-500/10 to-emerald-500/5",
    border: "border-green-500/20",
    tagColor: "text-green-400 bg-green-500/10 border-green-500/20",
  },
  {
    icon: "🔗",
    title: "Fraud Graph",
    desc: "Interactive entity-relationship network revealing organized crime rings",
    tag: "LIVE",
    href: "/officer/graph",
    color: "from-indigo-500/10 to-violet-500/5",
    border: "border-indigo-500/20",
    tagColor: "text-indigo-400 bg-indigo-500/10 border-indigo-500/20",
  },
  {
    icon: "🤖",
    title: "AI Copilot",
    desc: "Natural-language investigator assistant with real tool-calling against live database",
    tag: "LIVE",
    href: "/officer/copilot",
    color: "from-amber-500/10 to-orange-500/5",
    border: "border-amber-500/20",
    tagColor: "text-amber-400 bg-amber-500/10 border-amber-500/20",
  },
  {
    icon: "📡",
    title: "Session Monitor",
    desc: "Live call transcript streaming with real-time fraud risk recalculation",
    tag: "LIVE",
    href: "/officer/monitor",
    color: "from-red-500/10 to-rose-500/5",
    border: "border-red-500/20",
    tagColor: "text-red-400 bg-red-500/10 border-red-500/20",
  },
  {
    icon: "💵",
    title: "Counterfeit Detection",
    desc: "Computer vision analysis for FICN identification at bank branches",
    tag: "LIVE",
    href: "/officer/counterfeit",
    color: "from-slate-500/10 to-slate-500/5",
    border: "border-slate-500/20",
    tagColor: "text-slate-400 bg-slate-500/10 border-slate-500/20",
  },
  {
    icon: "🗺️",
    title: "Crime Heatmap",
    desc: "Geospatial intelligence layer over India's cybercrime complaint data",
    tag: "LIVE",
    href: "/officer/map",
    color: "from-slate-500/10 to-slate-500/5",
    border: "border-slate-500/20",
    tagColor: "text-slate-400 bg-slate-500/10 border-slate-500/20",
  },
];

// ─── Main Page ────────────────────────────────────────────────
export default function LandingPage() {
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroOpacity = useTransform(scrollYProgress, [0, 1], [1, 0]);
  const heroY = useTransform(scrollYProgress, [0, 1], [0, 60]);

  return (
    <div className="min-h-screen bg-dark-900 bg-grid overflow-x-hidden">

      {/* ── Nav ───────────────────────────────────────────── */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-white/5 bg-dark-900/70 backdrop-blur-2xl">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center glow-indigo">
                <span className="font-black text-white text-sm font-display">S</span>
              </div>
              <div className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-green-400 border-2 border-dark-900">
                <div className="w-full h-full rounded-full bg-green-400 live-ping" />
              </div>
            </div>
            <div>
              <span className="font-black text-white font-display text-lg">SentinelAI</span>
              <div className="text-[10px] text-dark-300 font-mono tracking-widest -mt-0.5">DIGITAL FRAUD INTELLIGENCE</div>
            </div>
          </div>

          {/* Ticker */}
          <div className="hidden lg:flex items-center gap-2 px-4 py-1.5 rounded-full bg-dark-800 border border-white/5 max-w-md">
            <span className="text-[10px] text-red-400 font-mono font-bold flex-shrink-0">LIVE</span>
            <span className="text-dark-400 text-xs">│</span>
            <ThreatTicker />
          </div>

          {/* Nav links */}
          <div className="flex items-center gap-3">
            <Link href="/citizen"
              className="text-sm text-dark-300 hover:text-white transition-colors px-3 py-1.5 rounded-lg hover:bg-white/5">
              Citizen Portal
            </Link>
            <Link href="/officer"
              className="text-sm px-4 py-2 rounded-xl font-medium text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 transition-all shadow-lg shadow-indigo-500/20">
              Officer Portal →
            </Link>
          </div>
        </div>
      </nav>

      {/* ── Hero ──────────────────────────────────────────── */}
      <section ref={heroRef} className="relative pt-32 pb-20 px-6 overflow-hidden min-h-screen flex items-center">

        {/* Background effects */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="orb orb-primary w-[700px] h-[700px] top-[-200px] left-[10%]" />
          <div className="orb orb-secondary w-[500px] h-[500px] top-[100px] right-[5%]" />
          <div className="orb orb-accent w-[400px] h-[400px] bottom-0 left-[40%]" />
        </div>
        <ParticleField />

        <motion.div
          style={{ opacity: heroOpacity, y: heroY }}
          className="relative max-w-5xl mx-auto text-center w-full"
        >
          {/* Status badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2.5 px-5 py-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 text-sm text-indigo-300 mb-10 backdrop-blur-sm"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-400" />
            </span>
            AI for Digital Public Safety
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="text-5xl lg:text-7xl font-black font-display text-white leading-[1.05] mb-6"
          >
            India&apos;s First
            <br />
            <span className="gradient-text">AI-Powered</span>
            <br />
            <span className="text-white/90">Fraud Intelligence</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.25 }}
            className="text-xl text-dark-200 max-w-2xl mx-auto leading-relaxed mb-12"
          >
            Think <span className="text-white font-medium">Palantir&apos;s investigative graph</span>, {" "}
            <span className="text-white font-medium">Google Maps&apos; geospatial clarity</span>, and{" "}
            <span className="text-white font-medium">ChatGPT&apos;s conversational intelligence</span>{" "}
            — purpose-built for India&apos;s digital arrest and organised fraud crisis.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.4 }}
            className="flex flex-col sm:flex-row gap-5 justify-center mb-16"
          >
            {/* Citizen CTA */}
            <Link href="/citizen">
              <motion.div
                whileHover={{ scale: 1.03, y: -2 }}
                whileTap={{ scale: 0.97 }}
                className="group relative glass-card glass-card-hover px-8 py-6 cursor-pointer min-w-72 border border-green-500/20 hover:border-green-400/40 overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-green-500/5 to-emerald-500/0 group-hover:from-green-500/10 transition-all" />
                <div className="relative">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-12 h-12 rounded-2xl bg-green-500/15 flex items-center justify-center text-2xl border border-green-500/20">
                      👤
                    </div>
                    <div className="text-left">
                      <div className="text-xs text-green-400 font-mono font-bold mb-0.5">CITIZENS</div>
                      <h3 className="text-lg font-bold text-white font-display">I&apos;m a Citizen</h3>
                    </div>
                  </div>
                  <p className="text-sm text-dark-300 text-left mb-4">Check if a call, message or payment request is a scam — instant AI verdict, zero sign-up.</p>
                  <div className="flex items-center gap-2 text-sm text-green-400 font-medium">
                    Open Fraud Shield
                    <motion.span animate={{ x: [0, 4, 0] }} transition={{ repeat: Infinity, duration: 1.5 }}>→</motion.span>
                  </div>
                </div>
              </motion.div>
            </Link>

            {/* Officer CTA */}
            <Link href="/officer">
              <motion.div
                whileHover={{ scale: 1.03, y: -2 }}
                whileTap={{ scale: 0.97 }}
                className="group relative glass-card glass-card-hover px-8 py-6 cursor-pointer min-w-72 border border-indigo-500/20 hover:border-indigo-400/40 overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-violet-500/0 group-hover:from-indigo-500/10 transition-all" />
                <div className="relative">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-12 h-12 rounded-2xl bg-indigo-500/15 flex items-center justify-center text-2xl border border-indigo-500/20">
                      👮
                    </div>
                    <div className="text-left">
                      <div className="text-xs text-indigo-400 font-mono font-bold mb-0.5">LAW ENFORCEMENT</div>
                      <h3 className="text-lg font-bold text-white font-display">I&apos;m an Officer</h3>
                    </div>
                  </div>
                  <p className="text-sm text-dark-300 text-left mb-4">Access the intelligence command center, fraud network graph, AI copilot and live session monitor.</p>
                  <div className="flex items-center gap-2 text-sm text-indigo-400 font-medium">
                    Open Command Center
                    <motion.span animate={{ x: [0, 4, 0] }} transition={{ repeat: Infinity, duration: 1.5 }}>→</motion.span>
                  </div>
                </div>
              </motion.div>
            </Link>
          </motion.div>

          {/* Trust line */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
            className="flex items-center justify-center gap-6 text-xs text-dark-400"
          >
            {["No signup required", "Data never stored without consent", "NCRB integrated"].map((item, i) => (
              <div key={i} className="flex items-center gap-1.5">
                <span className="text-green-500">✓</span>
                {item}
              </div>
            ))}
          </motion.div>
        </motion.div>
      </section>

      {/* ── Stats Strip ───────────────────────────────────── */}
      <section className="border-y border-white/5 bg-dark-800/30 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-6 py-14 grid grid-cols-2 lg:grid-cols-4 gap-10">
          {STATS.map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="text-center"
            >
              <div className="text-3xl mb-3">{stat.icon}</div>
              <div className={`text-3xl lg:text-4xl font-black font-display mb-2 ${stat.color}`}>
                <AnimatedCounter
                  target={stat.value}
                  prefix={stat.prefix}
                  suffix={stat.suffix}
                  decimals={stat.decimals ?? 0}
                />
              </div>
              <p className="text-xs text-dark-300 leading-relaxed">{stat.label}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── How It Works ──────────────────────────────────── */}
      <section className="px-6 py-24 max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-indigo-500/20 bg-indigo-500/5 text-xs text-indigo-400 font-mono mb-5">
            HOW IT WORKS
          </div>
          <h2 className="text-4xl lg:text-5xl font-black font-display text-white mb-4">
            From Suspicion to{" "}
            <span className="gradient-text">Verified Intelligence</span>
          </h2>
          <p className="text-dark-300 max-w-xl mx-auto">Three steps — under 3 seconds</p>
        </motion.div>

        <div className="relative grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Connector line */}
          <div className="hidden lg:block absolute top-16 left-[calc(33.33%-20px)] right-[calc(33.33%-20px)] h-px bg-gradient-to-r from-transparent via-indigo-500/30 to-transparent" />

          {HOW_IT_WORKS.map((step, i) => (
            <motion.div
              key={step.step}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15 }}
              className={`relative glass-card p-7 bg-gradient-to-br ${step.color} ${step.border}`}
            >
              {/* Step number */}
              <div className="absolute -top-3 left-6 px-3 py-1 rounded-full bg-dark-800 border border-white/10 text-xs font-mono text-indigo-400 font-bold">
                {step.step}
              </div>
              <div className="text-4xl mb-4 mt-2">{step.icon}</div>
              <h3 className="text-lg font-bold text-white font-display mb-3">{step.title}</h3>
              <p className="text-sm text-dark-200 leading-relaxed">{step.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── Feature Grid ──────────────────────────────────── */}
      <section className="px-6 pb-24 max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-14"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-amber-500/20 bg-amber-500/5 text-xs text-amber-400 font-mono mb-5">
            PLATFORM MODULES
          </div>
          <h2 className="text-4xl font-black font-display text-white">
            Tools Against <span className="gradient-text">Fraud And Digital Arrest Scams</span>
          </h2>
        </motion.div>

        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          {FEATURES.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.07 }}
            >
              <Link href={f.href}>
                <motion.div
                  whileHover={{ scale: 1.02, y: -3 }}
                  whileTap={{ scale: 0.98 }}
                  className={`glass-card glass-card-hover p-5 h-full cursor-pointer bg-gradient-to-br ${f.color} ${f.border} border group`}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="text-3xl">{f.icon}</div>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold border ${f.tagColor}`}>
                      {f.tag}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-white font-display mb-2">{f.title}</h3>
                  <p className="text-xs text-dark-300 leading-relaxed">{f.desc}</p>
                  <div className="mt-4 text-xs text-dark-400 group-hover:text-dark-200 flex items-center gap-1 transition-colors">
                    Explore <motion.span animate={{ x: [0, 3, 0] }} transition={{ repeat: Infinity, duration: 1.5 }}>→</motion.span>
                  </div>
                </motion.div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── Footer ────────────────────────────────────────── */}
      <footer className="border-t border-white/5 bg-dark-800/30">
        <div className="max-w-6xl mx-auto px-6 py-10 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center">
              <span className="font-black text-white text-xs font-display">S</span>
            </div>
            <div>
              <div className="text-sm font-bold text-white font-display py-1">SentinelAI</div>
              <div className="text-xs text-dark-400">AI for Digital Public Safety</div>
            </div>
          </div>
          <p className="text-xs text-dark-400 text-center">
            Predict. Prevent. Protect. — Addressing India&apos;s Digital Fraud Crisis
          </p>
          <div className="flex items-center gap-4 text-xs text-dark-400">
            <Link href="/citizen" className="hover:text-white transition-colors">Citizen Portal</Link>
            <Link href="/officer" className="hover:text-white transition-colors">Officer Portal</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
