// ═══════════════════════════════════════════════════════════════
// POST /api/monitor/classify — Re-classify transcript in real-time
// ═══════════════════════════════════════════════════════════════

import { NextRequest, NextResponse } from "next/server";
import { classifyFraudRisk } from "@/lib/llm";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { transcript } = body;

    if (!transcript || typeof transcript !== "string") {
      return NextResponse.json(
        { error: "transcript is required" },
        { status: 400 }
      );
    }

    const classification = await classifyFraudRisk(transcript);

    return NextResponse.json({ classification });
  } catch (error) {
    console.error("Monitor classify error:", error);
    return NextResponse.json(
      { error: "Failed to classify transcript" },
      { status: 500 }
    );
  }
}
