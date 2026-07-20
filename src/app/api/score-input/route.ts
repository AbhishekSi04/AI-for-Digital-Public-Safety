// ═══════════════════════════════════════════════════════════════
// POST /api/score-input — Citizen Fraud Shield Scoring
// Classifies user input and persists as a Report
// ═══════════════════════════════════════════════════════════════

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { classifyFraudRisk } from "@/lib/llm";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { inputType, rawInput } = body;

    if (!rawInput || typeof rawInput !== "string") {
      return NextResponse.json(
        { error: "rawInput is required" },
        { status: 400 }
      );
    }

    // Classify with LLM (or fallback)
    const classification = await classifyFraudRisk(rawInput);

    // Persist as Report row
    const report = await prisma.report.create({
      data: {
        inputType: inputType || "message",
        rawInput,
        riskLevel: classification.risk_level,
        riskScore: classification.risk_score,
        scamType: classification.scam_type,
        matchedPatterns: classification.matched_patterns,
        explanation: classification.explanation,
        recommendedAction: Array.isArray(classification.recommended_action)
          ? classification.recommended_action.join("\n")
          : classification.recommended_action,
        reportedToNCRB: false,
      },
    });

    return NextResponse.json({
      reportId: report.id,
      classification,
    });
  } catch (error) {
    console.error("Score input error:", error);
    return NextResponse.json(
      { error: "Failed to process input" },
      { status: 500 }
    );
  }
}
