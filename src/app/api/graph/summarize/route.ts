// ═══════════════════════════════════════════════════════════════
// POST /api/graph/summarize — LLM-powered cluster summary
// ═══════════════════════════════════════════════════════════════

import { NextRequest, NextResponse } from "next/server";
import { summarizeCluster } from "@/lib/llm";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { entities, edges } = body;

    if (!entities || !Array.isArray(entities)) {
      return NextResponse.json(
        { error: "entities array is required" },
        { status: 400 }
      );
    }

    const summary = await summarizeCluster(entities, edges || []);

    return NextResponse.json({ summary });
  } catch (error) {
    console.error("Cluster summary error:", error);
    return NextResponse.json(
      { error: "Failed to generate summary" },
      { status: 500 }
    );
  }
}
