"use client";

// ═══════════════════════════════════════════════════════════════
// KPIStrip — Dashboard KPI cards with animated counters
// ═══════════════════════════════════════════════════════════════

import { motion } from "framer-motion";
import { useEffect, useState } from "react";

interface KPICard {
  label: string;
  value: number;
  icon: string;
  color: string;
  suffix?: string;
}

interface KPIStripProps {
  cards: KPICard[];
}

function AnimatedCounter({ target, duration = 1.5 }: { target: number; duration?: number }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const steps = 60;
    const increment = target / steps;
    let current = 0;
    const timer = setInterval(() => {
      current += increment;
      if (current >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(Math.floor(current));
      }
    }, (duration * 1000) / steps);

    return () => clearInterval(timer);
  }, [target, duration]);

  return <span>{count.toLocaleString()}</span>;
}

export default function KPIStrip({ cards }: KPIStripProps) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card, i) => (
        <motion.div
          key={card.label}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.1, duration: 0.5 }}
          className="glass-card glass-card-hover p-5 cursor-default"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-2xl">{card.icon}</span>
            <div
              className={`w-2 h-2 rounded-full ${card.color}`}
              style={{ boxShadow: `0 0 8px currentColor` }}
            />
          </div>
          <div className="text-3xl font-bold text-white mb-1">
            <AnimatedCounter target={card.value} />
            {card.suffix && <span className="text-lg text-dark-300 ml-1">{card.suffix}</span>}
          </div>
          <p className="text-sm text-dark-300">{card.label}</p>
        </motion.div>
      ))}
    </div>
  );
}
