// ═══════════════════════════════════════════════════════════════
// /api/reports — Report CRUD operations
// GET: List reports | PATCH: Update report (e.g., NCRB status)
// ═══════════════════════════════════════════════════════════════

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const limit = parseInt(searchParams.get("limit") || "20");
    const offset = parseInt(searchParams.get("offset") || "0");

    const reports = await prisma.report.findMany({
      take: limit,
      skip: offset,
      orderBy: { createdAt: "desc" },
      include: { location: true },
    });

    const total = await prisma.report.count();

    return NextResponse.json({ reports, total });
  } catch (error) {
    console.error("GET reports error:", error);
    return NextResponse.json(
      { error: "Failed to fetch reports" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { reportId, reportedToNCRB } = body;

    if (!reportId) {
      return NextResponse.json(
        { error: "reportId is required" },
        { status: 400 }
      );
    }

    const updated = await prisma.report.update({
      where: { id: reportId },
      data: { reportedToNCRB: reportedToNCRB ?? true },
    });

    return NextResponse.json({
      success: true,
      reportId: updated.id,
      reportedToNCRB: updated.reportedToNCRB,
    });
  } catch (error) {
    console.error("PATCH reports error:", error);
    return NextResponse.json(
      { error: "Failed to update report" },
      { status: 500 }
    );
  }
}
