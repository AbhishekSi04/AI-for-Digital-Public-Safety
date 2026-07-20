// ═══════════════════════════════════════════════════════════════
// POST /api/copilot — Officer AI Copilot with tool-calling
// Supports both natural-language messages AND pre-structured
// directToolCall payloads (used by quick-action chips)
// ═══════════════════════════════════════════════════════════════

import { NextRequest, NextResponse } from "next/server";
import { copilotGenerate } from "@/lib/llm";
import { executeTool } from "@/lib/tools";

// ─── Intent Detection (NL → tool calls) ─────────────────────

function detectToolCalls(message: string): Array<{ name: string; args: Record<string, unknown> }> {
  const lower = message.toLowerCase();
  const calls: Array<{ name: string; args: Record<string, unknown> }> = [];

  const CITIES = ["mumbai", "delhi", "bengaluru", "chennai", "hyderabad", "kolkata", "pune", "jaipur", "lucknow", "ahmedabad"];
  const mentionedCity = CITIES.find((c) => lower.includes(c));

  // ── generate_case_summary (check FIRST — most specific) ──
  // Matches the quick-action chip format: generate_case_summary for report IDs: ["id1","id2"]
  // OR natural language: "generate case summary", "summarize", etc.
  if (
    lower.includes("generate_case_summary") ||
    lower.includes("case summary") ||
    lower.includes("summarize") ||
    lower.includes("generate summary")
  ) {
    // Try to extract an array of IDs from the message (handles both JSON array and bare list)
    const arrMatch = message.match(/\[([^\]]+)\]/);
    if (arrMatch) {
      try {
        const ids = JSON.parse(`[${arrMatch[1]}]`);
        if (Array.isArray(ids) && ids.length > 0) {
          calls.push({ name: "generate_case_summary", args: { reportIds: ids } });
          return calls; // return early — intent is clear, do NOT fall through to search_reports
        }
      } catch { /* fall through */ }
    }
    // Natural language case summary without explicit IDs — run search first, then user can summarize
    calls.push({ name: "search_reports", args: {} });
    return calls;
  }

  // ── get_entity_network ────────────────────────────────────
  const entityPatterns = [
    /(?:connected to|network of|linked to|associated with|find everything connected to)\s+["']?([+\w@.\-\/]+)["']?/i,
    /(?:upi\s*(?:id)?|phone|number|account)\s*[:=]?\s*["']?([+\w@.\-\/]+)["']?/i,
    /["']([+\d\-@.\w]+(?:@\w+)?)["']/,
  ];
  for (const pattern of entityPatterns) {
    const match = message.match(pattern);
    if (match && (lower.includes("connected") || lower.includes("network") || lower.includes("linked") || lower.includes("entity") || lower.includes("find everything"))) {
      calls.push({ name: "get_entity_network", args: { entityValue: match[1] } });
      break;
    }
  }

  // ── get_city_stats ────────────────────────────────────────
  if (mentionedCity && (lower.includes("stat") || lower.includes("top scam") || lower.includes("how many") || lower.includes("scam type"))) {
    calls.push({ name: "get_city_stats", args: { city: cap(mentionedCity) } });
  }

  // ── search_reports ────────────────────────────────────────
  if (lower.includes("report") || lower.includes("search") || lower.includes("find") || lower.includes("show")) {
    const args: Record<string, unknown> = {};
    if (mentionedCity) args.city = cap(mentionedCity);
    if (lower.includes("this week")) {
      args.dateRange = { start: new Date(Date.now() - 7 * 86400000).toISOString().split("T")[0] };
    } else if (lower.includes("today")) {
      args.dateRange = { start: new Date().toISOString().split("T")[0] };
    } else if (lower.includes("this month")) {
      args.dateRange = { start: new Date(Date.now() - 30 * 86400000).toISOString().split("T")[0] };
    }
    // keyword extraction
    const kwPatterns = [
      /(?:about|for|related to|involving)\s+["']?([^"',.]{3,40})["']?/i,
      /(?:search|find|look for)\s+["']?([^"',.]{3,40})["']?/i,
    ];
    for (const p of kwPatterns) {
      const m = message.match(p);
      if (m && !m[1].toLowerCase().includes("report")) { args.keyword = m[1].trim(); break; }
    }
    calls.push({ name: "search_reports", args });
  }

  // ── Fallback: city stats + search ────────────────────────
  if (calls.length === 0 && mentionedCity) {
    calls.push({ name: "get_city_stats", args: { city: cap(mentionedCity) } });
    calls.push({ name: "search_reports", args: { city: cap(mentionedCity) } });
  }

  // ── Last resort: keyword search ───────────────────────────
  if (calls.length === 0) {
    calls.push({ name: "search_reports", args: { keyword: message.substring(0, 80) } });
  }

  return calls;
}

function cap(s: string) { return s.charAt(0).toUpperCase() + s.slice(1); }

// ─── Route Handler ───────────────────────────────────────────

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { message, directToolCall } = body;

    if (!message || typeof message !== "string") {
      return NextResponse.json({ error: "message is required" }, { status: 400 });
    }

    let toolCallsToRun: Array<{ name: string; args: Record<string, unknown> }>;

    // ── Pre-structured chip action: skip NL parsing ───────
    if (directToolCall && directToolCall.name && directToolCall.args) {
      toolCallsToRun = [{ name: directToolCall.name, args: directToolCall.args }];
    } else {
      toolCallsToRun = detectToolCalls(message);
    }

    // Execute tools
    const toolResults: Array<{ name: string; args: Record<string, unknown>; result: unknown }> = [];
    for (const call of toolCallsToRun) {
      const result = await executeTool(call.name, call.args);
      toolResults.push({ name: call.name, args: call.args, result });
    }

    const toolResultsStr = toolResults
      .map((tr) => `Tool: ${tr.name}\nArgs: ${JSON.stringify(tr.args)}\nResult: ${JSON.stringify(tr.result, null, 2)}`)
      .join("\n\n---\n\n");

    const synthesis = await copilotGenerate(message, toolResultsStr);

    return NextResponse.json({
      response: synthesis,
      toolCalls: toolResults.map((tr) => ({ name: tr.name, args: tr.args, result: tr.result })),
    });
  } catch (error) {
    console.error("Copilot error:", error);
    return NextResponse.json({ error: "Failed to process copilot request" }, { status: 500 });
  }
}
