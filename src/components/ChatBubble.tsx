"use client";

// ═══════════════════════════════════════════════════════════════
// ChatBubble — Reusable chat message bubble
// ═══════════════════════════════════════════════════════════════

import { motion } from "framer-motion";

interface ChatBubbleProps {
  message: string;
  isUser: boolean;
  timestamp?: string;
  children?: React.ReactNode;
}

export default function ChatBubble({ message, isUser, timestamp, children }: ChatBubbleProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10, x: isUser ? 10 : -10 }}
      animate={{ opacity: 1, y: 0, x: 0 }}
      transition={{ duration: 0.3 }}
      className={`flex ${isUser ? "justify-end" : "justify-start"} mb-4`}
    >
      <div className={`max-w-[80%] ${isUser ? "order-2" : "order-1"}`}>
        {/* Avatar */}
        <div className={`flex items-end gap-2 ${isUser ? "flex-row-reverse" : "flex-row"}`}>
          <div
            className={`w-8 h-8 rounded-full flex items-center justify-center text-sm flex-shrink-0 ${
              isUser
                ? "bg-brand-primary/20 text-brand-primary"
                : "bg-amber-500/20 text-amber-400"
            }`}
          >
            {isUser ? "👤" : "🛡️"}
          </div>

          <div>
            <div
              className={`px-4 py-3 text-sm leading-relaxed ${
                isUser ? "chat-bubble-user text-white" : "chat-bubble-system text-dark-100"
              }`}
            >
              {message}
            </div>
            {timestamp && (
              <p className={`text-xs text-dark-400 mt-1 ${isUser ? "text-right" : "text-left"}`}>
                {timestamp}
              </p>
            )}
          </div>
        </div>

        {/* Children (e.g., VerdictCard) rendered below the bubble */}
        {children && (
          <div className={`mt-3 ${isUser ? "flex justify-end" : "flex justify-start"}`}>
            <div className="ml-10">{children}</div>
          </div>
        )}
      </div>
    </motion.div>
  );
}
