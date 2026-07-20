"use client";

// ═══════════════════════════════════════════════════════════════
// Fraud Intelligence Graph — Interactive force-directed graph
// ═══════════════════════════════════════════════════════════════

import { useEffect, useState, useCallback, useRef, useMemo } from "react";
import dynamic from "next/dynamic";
import { motion, AnimatePresence } from "framer-motion";
import type { GraphData, GraphNode, GraphLink } from "@/lib/types";
import { ENTITY_COLORS, ENTITY_LABELS } from "@/lib/types";

// Dynamic import to disable SSR for force graph
const ForceGraph2D = dynamic(() => import("react-force-graph-2d"), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-full">
      <div className="text-dark-400">Loading graph...</div>
    </div>
  ),
});

interface SelectedCluster {
  nodes: GraphNode[];
  links: GraphLink[];
}

export default function GraphPage() {
  const [graphData, setGraphData] = useState<GraphData | null>(null);
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);
  const [highlightNodes, setHighlightNodes] = useState(new Set<string>());
  const [highlightLinks, setHighlightLinks] = useState(new Set<string>());
  const [summary, setSummary] = useState<string>("");
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [selectedCluster, setSelectedCluster] = useState<SelectedCluster | null>(null);
  const graphRef = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });

  // Handle resizing of the graph container
  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setDimensions({
          width: entry.contentRect.width,
          height: entry.contentRect.height,
        });
      }
    });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  // Fetch graph data
  useEffect(() => {
    fetch("/api/graph")
      .then((r) => r.json())
      .then((data) => setGraphData(data))
      .catch(console.error);
  }, []);

  // Build adjacency map for traversal
  const adjacencyMap = useMemo(() => {
    if (!graphData) return new Map<string, Set<string>>();
    const map = new Map<string, Set<string>>();
    for (const link of graphData.links) {
      const sourceId = typeof link.source === "object" ? (link.source as GraphNode).id : link.source;
      const targetId = typeof link.target === "object" ? (link.target as GraphNode).id : link.target;
      if (!map.has(sourceId)) map.set(sourceId, new Set());
      if (!map.has(targetId)) map.set(targetId, new Set());
      map.get(sourceId)!.add(targetId);
      map.get(targetId)!.add(sourceId);
    }
    return map;
  }, [graphData]);

  // BFS to find connected subgraph
  const getConnectedSubgraph = useCallback(
    (nodeId: string): { nodeIds: Set<string>; linkIds: Set<string> } => {
      const visited = new Set<string>();
      const queue = [nodeId];
      visited.add(nodeId);

      while (queue.length > 0) {
        const current = queue.shift()!;
        const neighbors = adjacencyMap.get(current) || new Set();
        for (const neighbor of neighbors) {
          if (!visited.has(neighbor)) {
            visited.add(neighbor);
            queue.push(neighbor);
          }
        }
      }

      const linkIds = new Set<string>();
      if (graphData) {
        for (const link of graphData.links) {
          const sourceId = typeof link.source === "object" ? (link.source as GraphNode).id : link.source;
          const targetId = typeof link.target === "object" ? (link.target as GraphNode).id : link.target;
          if (visited.has(sourceId) && visited.has(targetId)) {
            linkIds.add(`${sourceId}-${targetId}`);
          }
        }
      }

      return { nodeIds: visited, linkIds };
    },
    [adjacencyMap, graphData]
  );

  // Handle node click
  const handleNodeClick = useCallback(
    (node: any) => {
      if (!graphData || !node.id) return;

      const clickedNode = graphData.nodes.find((n) => n.id === node.id);
      if (!clickedNode) return;

      setSelectedNode(clickedNode);
      const subgraph = getConnectedSubgraph(node.id);
      setHighlightNodes(subgraph.nodeIds);
      setHighlightLinks(subgraph.linkIds);

      // Build cluster data
      const clusterNodes = graphData.nodes.filter((n) => subgraph.nodeIds.has(n.id));
      const clusterLinks = graphData.links.filter((l) => {
        const sId = typeof l.source === "object" ? (l.source as GraphNode).id : l.source;
        const tId = typeof l.target === "object" ? (l.target as GraphNode).id : l.target;
        return subgraph.nodeIds.has(sId) && subgraph.nodeIds.has(tId);
      });

      setSelectedCluster({ nodes: clusterNodes, links: clusterLinks });
      setSummary("");

      // Fetch summary
      setSummaryLoading(true);
      fetch("/api/graph/summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          entities: clusterNodes.map((n) => ({
            type: n.type,
            value: n.value,
            flagged: n.flagged,
          })),
          edges: clusterLinks.map((l) => ({
            from: typeof l.source === "object" ? (l.source as GraphNode).value : l.source,
            to: typeof l.target === "object" ? (l.target as GraphNode).value : l.target,
            relation: l.relation,
          })),
        }),
      })
        .then((r) => r.json())
        .then((data) => setSummary(data.summary))
        .catch(() => setSummary("Failed to generate summary"))
        .finally(() => setSummaryLoading(false));
    },
    [graphData, getConnectedSubgraph]
  );

  // Export cluster as evidence
  const handleExport = useCallback(() => {
    if (!selectedCluster) return;
    const evidence = {
      exportedAt: new Date().toISOString(),
      platform: "SentinelAI",
      cluster: {
        entities: selectedCluster.nodes.map((n) => ({
          type: n.type,
          value: n.value,
          flagged: n.flagged,
        })),
        connections: selectedCluster.links.map((l) => ({
          from: typeof l.source === "object" ? (l.source as GraphNode).value : l.source,
          to: typeof l.target === "object" ? (l.target as GraphNode).value : l.target,
          relation: l.relation,
        })),
        summary,
      },
    };

    const blob = new Blob([JSON.stringify(evidence, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `sentinel-evidence-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [selectedCluster, summary]);

  // Clear selection
  const handleClearSelection = () => {
    setSelectedNode(null);
    setHighlightNodes(new Set());
    setHighlightLinks(new Set());
    setSelectedCluster(null);
    setSummary("");
  };

  // Stable graph data reference
  const stableGraphData = useMemo(() => {
    if (!graphData) return { nodes: [], links: [] };
    return {
      nodes: graphData.nodes.map((n) => ({ ...n })),
      links: graphData.links.map((l) => ({ ...l })),
    };
  }, [graphData]);

  return (
    <div className="h-screen flex relative overflow-hidden">
      {/* Graph Area */}
      <div className="flex-1 relative bg-dark-900 overflow-hidden" ref={containerRef}>
        {/* Controls */}
        <div className="absolute top-4 left-4 z-10 flex items-center gap-3">
          <h2 className="text-lg font-semibold text-white">Fraud Intelligence Graph</h2>
          {selectedNode && (
            <button
              onClick={handleClearSelection}
              className="px-3 py-1 text-xs rounded-lg bg-dark-600 text-dark-200 hover:text-white border border-white/10 transition-colors"
            >
              Clear Selection
            </button>
          )}
        </div>

        {/* Legend */}
        <div className="absolute bottom-4 left-4 z-10 glass-card p-3">
          <p className="text-xs text-dark-400 mb-2">Entity Types</p>
          <div className="grid grid-cols-2 gap-x-4 gap-y-1">
            {Object.entries(ENTITY_COLORS).map(([type, color]) => (
              <div key={type} className="flex items-center gap-2 text-xs text-dark-300">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: color }}
                />
                {ENTITY_LABELS[type] || type}
              </div>
            ))}
          </div>
        </div>

        {graphData && (
          <ForceGraph2D
            ref={graphRef}
            graphData={stableGraphData}
            nodeColor={(node: Record<string, unknown>) => {
              if (highlightNodes.size > 0 && !highlightNodes.has(node.id as string)) {
                return "rgba(100,100,100,0.2)";
              }
              return (node.color as string) || "#888";
            }}
            nodeRelSize={6}
            nodeVal={(node: Record<string, unknown>) => (node.flagged ? 3 : 1.5)}
            nodeLabel={(node: Record<string, unknown>) => `${ENTITY_LABELS[(node.type as string)] || node.type}: ${node.value}`}
            linkColor={(link: Record<string, unknown>) => {
              const sourceId = typeof link.source === "object" ? (link.source as GraphNode).id : link.source;
              const targetId = typeof link.target === "object" ? (link.target as GraphNode).id : link.target;
              if (highlightNodes.size > 0) {
                if (highlightLinks.has(`${sourceId}-${targetId}`) || highlightLinks.has(`${targetId}-${sourceId}`)) {
                  return "rgba(99, 102, 241, 0.6)";
                }
                return "rgba(100,100,100,0.1)";
              }
              return "rgba(255,255,255,0.15)";
            }}
            linkWidth={(link: Record<string, unknown>) => {
              const sourceId = typeof link.source === "object" ? (link.source as GraphNode).id : link.source;
              const targetId = typeof link.target === "object" ? (link.target as GraphNode).id : link.target;
              if (highlightLinks.has(`${sourceId}-${targetId}`) || highlightLinks.has(`${targetId}-${sourceId}`)) return 2;
              return 0.5;
            }}
            onNodeClick={handleNodeClick}
            backgroundColor="#0a0a0f"
            width={dimensions.width}
            height={dimensions.height}
          />
        )}
      </div>

      {/* Side Panel */}
      <AnimatePresence>
        {selectedNode && (
          <motion.div
            initial={{ x: "100%", opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: "100%", opacity: 0 }}
            transition={{ type: "spring", damping: 25 }}
            className="absolute lg:relative right-0 top-0 h-full z-20 w-full sm:w-[450px] lg:w-[500px] flex-shrink-0 border-l border-white/10 bg-dark-800/95 backdrop-blur-2xl overflow-y-auto shadow-2xl"
          >
            <div className="p-6 space-y-6">
              {/* Node Info */}
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <div
                    className="w-4 h-4 rounded-full"
                    style={{ backgroundColor: ENTITY_COLORS[selectedNode.type] || "#888" }}
                  />
                  <h3 className="text-lg font-semibold text-white">
                    {ENTITY_LABELS[selectedNode.type] || selectedNode.type}
                  </h3>
                </div>
                <p className="text-sm text-dark-100 font-mono bg-dark-700 px-3 py-2 rounded-lg break-all">
                  {selectedNode.value}
                </p>
                <div className="flex items-center gap-2 mt-3">
                  {selectedNode.flagged && (
                    <span className="px-2 py-0.5 text-xs rounded-full bg-red-500/20 text-red-400">
                      ⚠️ Flagged
                    </span>
                  )}
                  <span className="text-xs text-dark-400">
                    ID: {selectedNode.id.substring(0, 8)}...
                  </span>
                </div>
              </div>

              {/* Cluster Info */}
              {selectedCluster && (
                <div className="glass-card p-4">
                  <h4 className="text-sm font-semibold text-dark-200 mb-2">
                    Connected Cluster
                  </h4>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <p className="text-2xl font-bold text-white">
                        {selectedCluster.nodes.length}
                      </p>
                      <p className="text-xs text-dark-400">Entities</p>
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-white">
                        {selectedCluster.links.length}
                      </p>
                      <p className="text-xs text-dark-400">Connections</p>
                    </div>
                  </div>
                  <div className="mt-3 space-y-1">
                    {selectedCluster.nodes.slice(0, 8).map((n) => (
                      <div
                        key={n.id}
                        className="flex items-center gap-2 text-xs text-dark-300"
                      >
                        <div
                          className="w-2 h-2 rounded-full flex-shrink-0"
                          style={{ backgroundColor: ENTITY_COLORS[n.type] || "#888" }}
                        />
                        <span className="truncate">{n.value}</span>
                        {n.flagged && <span className="text-red-400">⚠️</span>}
                      </div>
                    ))}
                    {selectedCluster.nodes.length > 8 && (
                      <p className="text-xs text-dark-400">
                        +{selectedCluster.nodes.length - 8} more...
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* AI Summary */}
              <div>
                <h4 className="text-sm font-semibold text-dark-200 mb-2">
                  🤖 AI Intelligence Summary
                </h4>
                {summaryLoading ? (
                  <div className="glass-card p-4">
                    <div className="space-y-2">
                      <div className="h-3 bg-dark-600 rounded shimmer w-full" />
                      <div className="h-3 bg-dark-600 rounded shimmer w-3/4" />
                      <div className="h-3 bg-dark-600 rounded shimmer w-5/6" />
                    </div>
                  </div>
                ) : summary ? (
                  <div className="glass-card p-4">
                    <p className="text-sm text-dark-100 leading-relaxed">{summary}</p>
                  </div>
                ) : (
                  <p className="text-xs text-dark-400">Click a node to generate summary</p>
                )}
              </div>

              {/* Export Button */}
              {selectedCluster && (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleExport}
                  className="w-full py-3 rounded-xl bg-brand-primary/10 text-brand-primary border border-brand-primary/20 text-sm font-semibold hover:bg-brand-primary/20 transition-all"
                >
                  📦 Export as Evidence Package
                </motion.button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
