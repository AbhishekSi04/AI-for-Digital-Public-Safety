// ═══════════════════════════════════════════════════════════════
// SentinelAI — Shared TypeScript Types
// ═══════════════════════════════════════════════════════════════

/** Risk levels for fraud assessment */
export type RiskLevel = "HIGH" | "MEDIUM" | "LOW";

/** Fraud classification result from LLM */
export interface FraudClassification {
  risk_level: RiskLevel;
  risk_score: number;
  scam_type: string | null;
  matched_patterns: string[];
  confidence: number;
  explanation: string;
  recommended_action: string[];
  should_report: boolean;
}

/** Score input request payload */
export interface ScoreInputRequest {
  inputType: string;
  rawInput: string;
}

/** Graph data for react-force-graph-2d */
export interface GraphNode {
  id: string;
  type: string;
  value: string;
  flagged: boolean;
  color?: string;
  size?: number;
}

export interface GraphLink {
  source: string;
  target: string;
  relation: string;
}

export interface GraphData {
  nodes: GraphNode[];
  links: GraphLink[];
}

/** KPI dashboard data */
export interface KPIData {
  totalReports: number;
  highRiskToday: number;
  activeClusters: number;
  flaggedEntities: number;
  reportsByScamType: { scamType: string; count: number }[];
  recentReports: ReportSummary[];
}

export interface ReportSummary {
  id: string;
  createdAt: string;
  inputType: string;
  riskLevel: RiskLevel;
  riskScore: number;
  scamType: string | null;
  rawInput: string;
  reportedToNCRB: boolean;
}

/** Copilot tool call */
export interface ToolCall {
  name: string;
  args: Record<string, unknown>;
  result: unknown;
}

/** Copilot message */
export interface CopilotMessage {
  role: "user" | "assistant" | "system";
  content: string;
  toolCalls?: ToolCall[];
  timestamp?: string;
}

/** Monitor session */
export interface MonitorSession {
  id: string;
  callerId: string;
  callerType: string;
  city: string;
  startTime: string;
  transcript: string[];
  currentRiskScore: number;
  currentRiskLevel: RiskLevel;
  isActive: boolean;
  alertFired: boolean;
}

/** Alert entry */
export interface AlertEntry {
  id: string;
  sessionId: string;
  timestamp: string;
  message: string;
  riskScore: number;
  riskLevel: RiskLevel;
}

/** Entity types and their colors */
export const ENTITY_COLORS: Record<string, string> = {
  phone: "#3b82f6",     // blue
  upi_id: "#22c55e",    // green
  bank_account: "#eab308", // gold
  device_id: "#a855f7",  // purple
  email: "#f97316",      // orange
  person: "#ef4444",     // red
};

/** Entity type labels */
export const ENTITY_LABELS: Record<string, string> = {
  phone: "Phone Number",
  upi_id: "UPI ID",
  bank_account: "Bank Account",
  device_id: "Device ID",
  email: "Email",
  person: "Person",
};
