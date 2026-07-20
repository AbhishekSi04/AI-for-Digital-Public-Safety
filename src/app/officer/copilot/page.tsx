"use client";

// ═══════════════════════════════════════════════════════════════
// Officer AI Copilot — Chat with tool-calling + Markdown render
// + Quick-action chips (e.g., auto-generate case summary)
// ═══════════════════════════════════════════════════════════════

import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { CopilotMessage, ToolCall } from "@/lib/types";

const SUGGESTED_QUERIES = [
  "Show reports from Mumbai this week",
  "Find everything connected to UPI ID fakeofficer@ybl",
  "What are the top scam types in Delhi?",
  "Search for digital arrest scam reports",
  "Get city statistics for Bengaluru",
];

// ─── Inline Markdown Renderer ────────────────────────────────

function MarkdownContent({ text }: { text: string }) {
  const lines = text.split("\n");

  const renderInline = (line: string, key: number) => {
    const parts: React.ReactNode[] = [];
    const regex = /(\*\*[^*]+\*\*|`[^`]+`)/g;
    let lastIndex = 0;
    let match;

    while ((match = regex.exec(line)) !== null) {
      if (match.index > lastIndex) parts.push(line.slice(lastIndex, match.index));

      const raw = match[0];
      if (raw.startsWith("**") && raw.endsWith("**")) {
        parts.push(
          <strong key={`b-${key}-${match.index}`} className="text-white font-semibold">
            {raw.slice(2, -2)}
          </strong>
        );
      } else if (raw.startsWith("`") && raw.endsWith("`")) {
        parts.push(
          <code key={`c-${key}-${match.index}`} className="bg-dark-600 text-brand-primary px-1.5 py-0.5 rounded text-xs font-mono">
            {raw.slice(1, -1)}
          </code>
        );
      }
      lastIndex = match.index + raw.length;
    }
    if (lastIndex < line.length) parts.push(line.slice(lastIndex));
    return parts.length > 0 ? parts : [line];
  };

  const elements: React.ReactNode[] = [];
  let listItems: React.ReactNode[] = [];

  const flushList = () => {
    if (listItems.length > 0) {
      elements.push(
        <ul key={`ul-${elements.length}`} className="space-y-1 my-1">
          {listItems}
        </ul>
      );
      listItems = [];
    }
  };

  lines.forEach((line, i) => {
    const trimmed = line.trim();
    if (trimmed === "") { flushList(); return; }

    const bulletMatch = trimmed.match(/^[•\-\*]\s+(.+)/);
    if (bulletMatch) {
      listItems.push(
        <li key={`li-${i}`} className="flex items-start gap-2 text-sm">
          <span className="text-brand-primary mt-0.5 text-xs flex-shrink-0">▸</span>
          <span className="text-dark-100">{renderInline(bulletMatch[1], i)}</span>
        </li>
      );
      return;
    }

    const numberedMatch = trimmed.match(/^(\d+)\.\s+(.+)/);
    if (numberedMatch) {
      listItems.push(
        <li key={`li-${i}`} className="flex items-start gap-2 text-sm">
          <span className="text-brand-primary mt-0.5 text-xs flex-shrink-0 font-mono font-bold">{numberedMatch[1]}.</span>
          <span className="text-dark-100">{renderInline(numberedMatch[2], i)}</span>
        </li>
      );
      return;
    }

    flushList();
    elements.push(
      <p key={`p-${i}`} className="text-sm leading-relaxed text-dark-100">
        {renderInline(trimmed, i)}
      </p>
    );
  });

  flushList();
  return <div className="space-y-2">{elements}</div>;
}

// ─── Quick Action Chips ──────────────────────────────────────
// Derived from tool call results — e.g. show "Summarize X reports"
// button when search_reports returned data.

interface QuickAction {
  label: string;
  icon: string;
  query: string; // The display text shown in the chat bubble
  directToolCall?: { name: string; args: Record<string, unknown> }; // The actual hidden payload sent to API
}

function deriveQuickActions(toolCalls: ToolCall[]): QuickAction[] {
  const actions: QuickAction[] = [];

  for (const tc of toolCalls) {
    if (tc.name === "search_reports") {
      const result = tc.result as Array<{ id: string; riskLevel: string }> | null;
      if (Array.isArray(result) && result.length > 0) {
        const ids = result.map((r) => r.id);
        const highCount = result.filter((r) => r.riskLevel === "HIGH").length;

        actions.push({
          icon: "📝",
          label: `Generate case summary for these ${result.length} report${result.length !== 1 ? "s" : ""}`,
          query: `Generate case summary for the ${result.length} reports we just found.`,
          directToolCall: { name: "generate_case_summary", args: { reportIds: ids } }
        });

        if (highCount > 0) {
          actions.push({
            icon: "🚨",
            label: `Show only HIGH-risk reports (${highCount})`,
            query: `Search for high risk reports${tc.args?.city ? ` in ${tc.args.city}` : ""}`,
          });
        }

        // If city was queried, offer stats
        if (tc.args?.city) {
          actions.push({
            icon: "📊",
            label: `Get full stats for ${tc.args.city}`,
            query: `Get city statistics for ${tc.args.city}`,
          });
        }
      }
    }

    if (tc.name === "get_city_stats") {
      const city = (tc.args?.city as string) || "this city";
      actions.push({
        icon: "🔍",
        label: `Search all reports from ${city}`,
        query: `Show reports from ${city}`,
      });
    }

    if (tc.name === "get_entity_network") {
      const result = tc.result as { found?: boolean; connectedEntities?: Array<{ value: string }> } | null;
      if (result?.found && result.connectedEntities && result.connectedEntities.length > 0) {
        actions.push({
          icon: "🔗",
          label: "Open Fraud Graph to visualise this network",
          query: "__open_graph__",
        });
      }
    }
  }

  return actions;
}

// ─── Main Copilot Page ───────────────────────────────────────

export default function CopilotPage() {
  const [messages, setMessages] = useState<CopilotMessage[]>([
    {
      role: "assistant",
      content:
        "I'm your AI investigator copilot. I can search reports, trace entity networks, pull city statistics, and generate case summaries. What would you like to investigate?",
      timestamp: new Date().toLocaleTimeString(),
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  const sendMessage = useCallback(async (text: string, directToolCall?: { name: string; args: Record<string, unknown> }) => {
    if (!text.trim() || loading) return;

    // Special case: open fraud graph
    if (text === "__open_graph__") {
      window.open("/officer/graph", "_blank");
      return;
    }

    const userMsg: CopilotMessage = {
      role: "user",
      content: text,
      timestamp: new Date().toLocaleTimeString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);

    try {
      const res = await fetch("/api/copilot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, directToolCall }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.response || "I couldn't process that request.",
          toolCalls: data.toolCalls || [],
          timestamp: new Date().toLocaleTimeString(),
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Sorry, I encountered an error. Please try again.",
          timestamp: new Date().toLocaleTimeString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  }, [loading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
    setInput("");
  };

  return (
    <div className="h-screen flex flex-col">
      {/* Header */}
      <div className="border-b border-white/10 p-4 bg-dark-800/50 backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-primary to-brand-secondary flex items-center justify-center">
            <span className="text-xl">🤖</span>
          </div>
          <div>
            <h2 className="text-lg font-semibold text-white">AI Investigator Copilot</h2>
            <p className="text-xs text-dark-400">Powered by real database queries • 4 tools available</p>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6">
        <AnimatePresence mode="popLayout">
          {messages.map((msg, i) => {
            const quickActions = msg.toolCalls ? deriveQuickActions(msg.toolCalls) : [];
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div className={`max-w-[88%] ${msg.role === "user" ? "order-2" : "order-1"}`}>
                  <div className={`flex items-start gap-3 ${msg.role === "user" ? "flex-row-reverse" : ""}`}>
                    {/* Avatar */}
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm flex-shrink-0 ${
                      msg.role === "user" ? "bg-brand-primary/20 text-brand-primary" : "bg-amber-500/20 text-amber-400"
                    }`}>
                      {msg.role === "user" ? "👮" : "🤖"}
                    </div>

                    <div className="space-y-2 flex-1">
                      {/* Tool Call Cards */}
                      {msg.toolCalls && msg.toolCalls.length > 0 && (
                        <div className="space-y-2">
                          {msg.toolCalls.map((tc: ToolCall, j: number) => (
                            <ToolCallCard key={j} toolCall={tc} />
                          ))}
                        </div>
                      )}

                      {/* Message Bubble */}
                      <div className={`px-4 py-3 rounded-2xl ${
                        msg.role === "user"
                          ? "bg-brand-primary/20 text-white border border-brand-primary/20"
                          : "bg-dark-700/50 border border-white/5"
                      }`}>
                        {msg.role === "user"
                          ? <p className="text-sm leading-relaxed">{msg.content}</p>
                          : <MarkdownContent text={msg.content} />
                        }
                      </div>

                      {/* ── Quick Action Chips ─────────────────────── */}
                      {quickActions.length > 0 && (
                        <motion.div
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.2 }}
                          className="flex flex-wrap gap-2 pt-1"
                        >
                          {quickActions.map((action, qi) => (
                            <button
                              key={qi}
                              onClick={() => sendMessage(action.query, action.directToolCall)}
                              disabled={loading}
                              className="flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-xl
                                bg-brand-primary/10 text-brand-primary border border-brand-primary/20
                                hover:bg-brand-primary/20 hover:border-brand-primary/40
                                disabled:opacity-40 disabled:cursor-not-allowed
                                transition-all font-medium"
                            >
                              <span>{action.icon}</span>
                              <span>{action.label}</span>
                            </button>
                          ))}
                        </motion.div>
                      )}

                      {msg.timestamp && (
                        <p className={`text-xs text-dark-400 ${msg.role === "user" ? "text-right" : ""}`}>
                          {msg.timestamp}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {/* Loading */}
        {loading && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-3">
            <div className="w-8 h-8 rounded-lg bg-amber-500/20 flex items-center justify-center text-sm">🤖</div>
            <div className="px-4 py-3 rounded-2xl bg-dark-700/50 border border-white/5">
              <div className="flex items-center gap-3">
                <div className="flex gap-1">
                  <span className="w-2 h-2 bg-brand-primary rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                  <span className="w-2 h-2 bg-brand-primary rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                  <span className="w-2 h-2 bg-brand-primary rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                </div>
                <span className="text-sm text-dark-300">Querying database &amp; analyzing...</span>
              </div>
            </div>
          </motion.div>
        )}

        {/* Suggested queries */}
        {messages.length <= 1 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="mt-4">
            <p className="text-xs text-dark-400 mb-3">Suggested queries:</p>
            <div className="flex flex-wrap gap-2">
              {SUGGESTED_QUERIES.map((q, i) => (
                <button key={i} onClick={() => setInput(q)}
                  className="px-3 py-2 rounded-xl text-xs text-dark-200 bg-dark-700/50 border border-white/5 hover:border-brand-primary/30 hover:bg-dark-700 transition-all">
                  {q}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </div>

      {/* Input */}
      <div className="border-t border-white/10 p-4 bg-dark-800/50 backdrop-blur-xl">
        <form onSubmit={handleSubmit} className="flex gap-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask me to search reports, trace entities, get city stats..."
            className="flex-1 bg-dark-700 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-dark-400 focus:outline-none focus:border-brand-primary/50 transition-all"
            disabled={loading}
          />
          <motion.button
            whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
            type="submit" disabled={loading || !input.trim()}
            className="px-6 py-3 bg-gradient-to-r from-brand-primary to-brand-secondary rounded-xl text-sm font-semibold text-white disabled:opacity-40 transition-all"
          >
            Send
          </motion.button>
        </form>
      </div>
    </div>
  );
}

// ─── Tool Call Card ──────────────────────────────────────────

function ToolCallCard({ toolCall }: { toolCall: ToolCall }) {
  const [expanded, setExpanded] = useState(false);

  const toolIcons: Record<string, string> = {
    search_reports: "🔍",
    get_entity_network: "🔗",
    get_city_stats: "📊",
    generate_case_summary: "📝",
  };
  const toolLabels: Record<string, string> = {
    search_reports: "Search Reports",
    get_entity_network: "Trace Entity Network",
    get_city_stats: "City Statistics",
    generate_case_summary: "Generate Case Summary",
  };

  const argSummary = Object.entries(toolCall.args)
    .map(([k, v]) => `${k}: ${JSON.stringify(v).substring(0, 40)}`)
    .join(", ");

  return (
    <div className="rounded-xl bg-dark-600/40 border border-white/5 overflow-hidden">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center gap-2 px-3 py-2.5 text-xs hover:bg-dark-600/60 transition-colors"
      >
        <span className="text-base">{toolIcons[toolCall.name] || "🔧"}</span>
        <span className="font-semibold text-brand-primary">{toolLabels[toolCall.name] || toolCall.name}</span>
        <span className="text-dark-400 truncate flex-1 text-left">— {argSummary}</span>
        <span className="text-dark-400 ml-auto flex-shrink-0">{expanded ? "▲" : "▼"}</span>
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="px-3 pb-3 border-t border-white/5 pt-2 space-y-2">
              <div>
                <p className="text-xs text-dark-400 mb-1 font-medium">Arguments</p>
                <pre className="text-xs text-dark-200 bg-dark-700 p-2 rounded-lg overflow-x-auto">
                  {JSON.stringify(toolCall.args, null, 2)}
                </pre>
              </div>
              <div>
                <p className="text-xs text-dark-400 mb-1 font-medium">Database Result</p>
                <pre className="text-xs text-dark-200 bg-dark-700 p-2 rounded-lg overflow-x-auto max-h-48">
                  {JSON.stringify(toolCall.result, null, 2)}
                </pre>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
