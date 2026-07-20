// ═══════════════════════════════════════════════════════════════
// GET /api/graph — Entity + Edge data for force graph
// ═══════════════════════════════════════════════════════════════

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ENTITY_COLORS } from "@/lib/types";

export async function GET() {
  try {
    const entities = await prisma.entity.findMany();
    const edges = await prisma.entityEdge.findMany();

    const nodes = entities.map((e) => ({
      id: e.id,
      type: e.type,
      value: e.value,
      flagged: e.flagged,
      color: ENTITY_COLORS[e.type] || "#888",
      size: e.flagged ? 8 : 5,
    }));

    const links = edges.map((e) => ({
      source: e.fromId,
      target: e.toId,
      relation: e.relation,
    }));

    return NextResponse.json({ nodes, links });
  } catch (error) {
    console.error("Graph data error:", error);
    return NextResponse.json(
      { error: "Failed to fetch graph data" },
      { status: 500 }
    );
  }
}
