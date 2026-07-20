// ═══════════════════════════════════════════════════════════════
// GET /api/kpi — Dashboard KPI aggregates
// All numbers are real Prisma queries, not hardcoded
// ═══════════════════════════════════════════════════════════════

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    // Real aggregate queries
    const [
      totalReports,
      highRiskToday,
      flaggedEntities,
      totalEntities,
      totalEdges,
      recentReports,
    ] = await Promise.all([
      prisma.report.count(),
      prisma.report.count({
        where: {
          riskLevel: "HIGH",
          createdAt: { gte: todayStart },
        },
      }),
      prisma.entity.count({ where: { flagged: true } }),
      prisma.entity.count(),
      prisma.entityEdge.count(),
      prisma.report.findMany({
        take: 10,
        orderBy: { createdAt: "desc" },
        include: { location: true },
      }),
    ]);

    // Compute cluster count by finding connected components
    // Simplified: count distinct groups of entities connected by edges
    const edges = await prisma.entityEdge.findMany({
      select: { fromId: true, toId: true },
    });
    
    const parent = new Map<string, string>();
    const entities = await prisma.entity.findMany({ select: { id: true } });
    
    for (const e of entities) {
      parent.set(e.id, e.id);
    }
    
    function find(x: string): string {
      while (parent.get(x) !== x) {
        parent.set(x, parent.get(parent.get(x)!)!);
        x = parent.get(x)!;
      }
      return x;
    }
    
    function union(a: string, b: string) {
      const ra = find(a);
      const rb = find(b);
      if (ra !== rb) parent.set(ra, rb);
    }
    
    for (const edge of edges) {
      if (parent.has(edge.fromId) && parent.has(edge.toId)) {
        union(edge.fromId, edge.toId);
      }
    }
    
    const roots = new Set<string>();
    for (const e of entities) {
      roots.add(find(e.id));
    }
    const activeClusters = roots.size;

    // Reports by scam type
    const allReports = await prisma.report.findMany({
      select: { scamType: true },
    });
    
    const scamTypeCounts: Record<string, number> = {};
    for (const r of allReports) {
      const type = r.scamType || "Unknown";
      scamTypeCounts[type] = (scamTypeCounts[type] || 0) + 1;
    }
    
    const reportsByScamType = Object.entries(scamTypeCounts)
      .map(([scamType, count]) => ({ scamType, count }))
      .sort((a, b) => b.count - a.count);

    // Real risk breakdown for pie chart
    const [highCount, mediumCount, lowCount] = await Promise.all([
      prisma.report.count({ where: { riskLevel: "HIGH" } }),
      prisma.report.count({ where: { riskLevel: "MEDIUM" } }),
      prisma.report.count({ where: { riskLevel: "LOW" } }),
    ]);

    return NextResponse.json({
      totalReports,
      highRiskToday,
      activeClusters,
      flaggedEntities,
      totalEntities,
      totalEdges,
      reportsByScamType,
      riskBreakdown: [
        { name: "High Risk", value: highCount, color: "#ef4444" },
        { name: "Medium Risk", value: mediumCount, color: "#f59e0b" },
        { name: "Low Risk", value: lowCount, color: "#22c55e" },
      ],
      recentReports: recentReports.map((r) => ({
        id: r.id,
        createdAt: r.createdAt.toISOString(),
        inputType: r.inputType,
        riskLevel: r.riskLevel,
        riskScore: r.riskScore,
        scamType: r.scamType,
        rawInput: r.rawInput.substring(0, 100),
        reportedToNCRB: r.reportedToNCRB,
        city: r.location?.city || "Unknown",
      })),
    });
  } catch (error) {
    console.error("KPI error:", error);
    return NextResponse.json(
      { error: "Failed to fetch KPI data" },
      { status: 500 }
    );
  }
}
