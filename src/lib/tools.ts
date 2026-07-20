// ═══════════════════════════════════════════════════════════════
// SentinelAI — Copilot Tool Definitions
// Real Prisma queries backing each tool
// ═══════════════════════════════════════════════════════════════

import { prisma } from "./prisma";
import { copilotGenerate } from "./llm";

// ─── Tool: search_reports ───────────────────────────────────

export async function searchReports(args: {
  keyword?: string;
  city?: string;
  dateRange?: { start?: string; end?: string };
}) {
  const where: Record<string, unknown> = {};

  if (args.keyword) {
    where.OR = [
      { rawInput: { contains: args.keyword } },
      { scamType: { contains: args.keyword } },
      { explanation: { contains: args.keyword } },
    ];
  }

  if (args.city) {
    where.location = { city: { equals: args.city } };
  }

  if (args.dateRange) {
    const dateFilter: Record<string, unknown> = {};
    if (args.dateRange.start) dateFilter.gte = new Date(args.dateRange.start);
    if (args.dateRange.end) dateFilter.lte = new Date(args.dateRange.end);
    if (Object.keys(dateFilter).length > 0) {
      where.createdAt = dateFilter;
    }
  }

  const reports = await prisma.report.findMany({
    where: where as never,
    include: { location: true, entities: true },
    orderBy: { createdAt: "desc" },
    take: 20,
  });

  return reports.map((r) => ({
    id: r.id,
    createdAt: r.createdAt.toISOString(),
    inputType: r.inputType,
    riskLevel: r.riskLevel,
    riskScore: r.riskScore,
    scamType: r.scamType,
    rawInput: r.rawInput.substring(0, 150) + (r.rawInput.length > 150 ? "..." : ""),
    city: r.location?.city || "Unknown",
    reportedToNCRB: r.reportedToNCRB,
    entityCount: r.entities.length,
  }));
}

// ─── Tool: get_entity_network ───────────────────────────────

export async function getEntityNetwork(args: { entityValue: string }) {
  const entity = await prisma.entity.findFirst({
    where: { value: { contains: args.entityValue } },
    include: {
      edgesFrom: { include: { to: true } },
      edgesTo: { include: { from: true } },
    },
  });

  if (!entity) {
    return { found: false, message: `No entity found matching "${args.entityValue}"` };
  }

  const connectedEntities = new Map<string, { id: string; type: string; value: string; flagged: boolean }>();
  connectedEntities.set(entity.id, {
    id: entity.id,
    type: entity.type,
    value: entity.value,
    flagged: entity.flagged,
  });

  const edges: Array<{ from: string; to: string; relation: string }> = [];

  for (const edge of entity.edgesFrom) {
    connectedEntities.set(edge.to.id, {
      id: edge.to.id,
      type: edge.to.type,
      value: edge.to.value,
      flagged: edge.to.flagged,
    });
    edges.push({ from: entity.value, to: edge.to.value, relation: edge.relation });
  }

  for (const edge of entity.edgesTo) {
    connectedEntities.set(edge.from.id, {
      id: edge.from.id,
      type: edge.from.type,
      value: edge.from.value,
      flagged: edge.from.flagged,
    });
    edges.push({ from: edge.from.value, to: entity.value, relation: edge.relation });
  }

  return {
    found: true,
    centralEntity: { type: entity.type, value: entity.value, flagged: entity.flagged },
    connectedEntities: Array.from(connectedEntities.values()),
    edges,
    totalConnections: edges.length,
  };
}

// ─── Tool: get_city_stats ───────────────────────────────────

export async function getCityStats(args: { city: string }) {
  const geoPoints = await prisma.geoPoint.findMany({
    where: { city: { equals: args.city } },
    include: { report: true },
  });

  if (geoPoints.length === 0) {
    return { found: false, message: `No data found for city "${args.city}"` };
  }

  // Group by crime type
  const byType: Record<string, number> = {};
  let highRisk = 0;
  let mediumRisk = 0;
  let lowRisk = 0;

  for (const gp of geoPoints) {
    byType[gp.crimeType] = (byType[gp.crimeType] || 0) + 1;
    if (gp.report.riskLevel === "HIGH") highRisk++;
    else if (gp.report.riskLevel === "MEDIUM") mediumRisk++;
    else lowRisk++;
  }

  return {
    found: true,
    city: args.city,
    totalReports: geoPoints.length,
    byScamType: Object.entries(byType).map(([type, count]) => ({ type, count })),
    riskDistribution: { high: highRisk, medium: mediumRisk, low: lowRisk },
  };
}

// ─── Tool: generate_case_summary ────────────────────────────

export async function generateCaseSummary(args: { reportIds: string[] }) {
  const reports = await prisma.report.findMany({
    where: { id: { in: args.reportIds } },
    include: { location: true, entities: true },
    orderBy: { createdAt: "desc" },
  });

  if (reports.length === 0) {
    return { success: false, message: "No reports found for the given IDs" };
  }

  // ── Risk breakdown ──────────────────────────────────────
  const high = reports.filter((r) => r.riskLevel === "HIGH").length;
  const medium = reports.filter((r) => r.riskLevel === "MEDIUM").length;
  const low = reports.filter((r) => r.riskLevel === "LOW").length;
  const avgScore = Math.round(reports.reduce((s, r) => s + r.riskScore, 0) / reports.length);

  // ── Scam type distribution ─────────────────────────────
  const scamCounts: Record<string, number> = {};
  for (const r of reports) {
    const t = r.scamType || "Unknown";
    scamCounts[t] = (scamCounts[t] || 0) + 1;
  }
  const topScamType = Object.entries(scamCounts).sort((a, b) => b[1] - a[1])[0];

  // ── City distribution ──────────────────────────────────
  const cityCounts: Record<string, number> = {};
  for (const r of reports) {
    const c = r.location?.city || "Unknown";
    cityCounts[c] = (cityCounts[c] || 0) + 1;
  }
  const topCity = Object.entries(cityCounts).sort((a, b) => b[1] - a[1])[0];

  // ── Shared entities across reports ─────────────────────
  const entityCounts: Record<string, { type: string; value: string; count: number; flagged: boolean }> = {};
  for (const r of reports) {
    for (const e of r.entities) {
      const key = `${e.type}:${e.value}`;
      if (!entityCounts[key]) {
        entityCounts[key] = { type: e.type, value: e.value, count: 0, flagged: e.flagged };
      }
      entityCounts[key].count++;
    }
  }
  const sharedEntities = Object.values(entityCounts)
    .filter((e) => e.count > 1)
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  // ── Date range ─────────────────────────────────────────
  const dates = reports.map((r) => r.createdAt.getTime()).sort();
  const earliest = new Date(dates[0]).toLocaleDateString("en-IN");
  const latest = new Date(dates[dates.length - 1]).toLocaleDateString("en-IN");

  // ── Timeline (last 5 incidents) ────────────────────────
  const timeline = reports.slice(0, 5).map((r) => ({
    date: r.createdAt.toLocaleDateString("en-IN"),
    city: r.location?.city || "Unknown",
    risk: r.riskLevel,
    score: r.riskScore,
    scam: r.scamType || "Unknown",
    snippet: r.rawInput.substring(0, 100) + (r.rawInput.length > 100 ? "..." : ""),
  }));

  // ── NCRB status ────────────────────────────────────────
  const reportedCount = reports.filter((r) => r.reportedToNCRB).length;

  return {
    success: true,
    caseId: `SENTINEL-${Date.now().toString(36).toUpperCase()}`,
    generatedAt: new Date().toISOString(),
    reportCount: reports.length,
    dateRange: { earliest, latest },
    riskBreakdown: { high, medium, low, averageScore: avgScore },
    dominantScamType: topScamType ? { type: topScamType[0], count: topScamType[1] } : null,
    topAffectedCity: topCity ? { city: topCity[0], count: topCity[1] } : null,
    scamTypeDistribution: Object.entries(scamCounts).map(([type, count]) => ({ type, count })),
    cityDistribution: Object.entries(cityCounts).map(([city, count]) => ({ city, count })),
    sharedEntities,
    timeline,
    ncrbStatus: { reported: reportedCount, pending: reports.length - reportedCount },
    recommendation:
      high >= 3
        ? "ESCALATE — Multiple HIGH-risk incidents detected. Recommend immediate investigation and cross-referencing with NCRB national database."
        : high >= 1
        ? "MONITOR — HIGH-risk incidents present. File NCRB report and trace shared entities."
        : "REVIEW — Low-to-medium risk cluster. Standard monitoring recommended.",
  };
}

// ─── Tool Router ────────────────────────────────────────────

export interface ToolDefinition {
  name: string;
  description: string;
  parameters: Record<string, { type: string; description: string; required?: boolean }>;
}

export const TOOL_DEFINITIONS: ToolDefinition[] = [
  {
    name: "search_reports",
    description: "Search fraud reports by keyword, city, or date range",
    parameters: {
      keyword: { type: "string", description: "Search keyword to find in report text, scam type, or explanation" },
      city: { type: "string", description: "Filter by city name (e.g., 'Mumbai', 'Delhi')" },
      dateRange: { type: "object", description: "Date range with optional 'start' and 'end' ISO date strings" },
    },
  },
  {
    name: "get_entity_network",
    description: "Look up an entity (phone, UPI ID, bank account, etc.) and find all connected entities in the fraud network",
    parameters: {
      entityValue: { type: "string", description: "The entity value to search for (e.g., phone number, UPI ID)", required: true },
    },
  },
  {
    name: "get_city_stats",
    description: "Get aggregate fraud statistics for a specific city including scam type distribution",
    parameters: {
      city: { type: "string", description: "City name to get statistics for", required: true },
    },
  },
  {
    name: "generate_case_summary",
    description: "Generate an AI-powered case summary for a set of report IDs",
    parameters: {
      reportIds: { type: "array", description: "Array of report ID strings to summarize", required: true },
    },
  },
];

export async function executeTool(
  name: string,
  args: Record<string, unknown>
): Promise<unknown> {
  switch (name) {
    case "search_reports":
      return searchReports(args as Parameters<typeof searchReports>[0]);
    case "get_entity_network":
      return getEntityNetwork(args as Parameters<typeof getEntityNetwork>[0]);
    case "get_city_stats":
      return getCityStats(args as Parameters<typeof getCityStats>[0]);
    case "generate_case_summary":
      return generateCaseSummary(args as Parameters<typeof generateCaseSummary>[0]);
    default:
      return { error: `Unknown tool: ${name}` };
  }
}
