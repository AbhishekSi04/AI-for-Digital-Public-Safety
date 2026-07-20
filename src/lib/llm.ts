// ═══════════════════════════════════════════════════════════════
// SentinelAI — Local Intelligence Engine
// 100% offline • No API key • No rate limits • No quotas
// Weighted multi-pattern NLP + intelligent template generation
// ═══════════════════════════════════════════════════════════════

import type { FraudClassification } from "./types";

// ─── Scam Pattern Registry ───────────────────────────────────
// Each category has: keywords (exact), phrases (multi-word),
// weight (severity multiplier), and scam_type label.

interface ScamCategory {
  keywords: string[];
  phrases: string[];
  weight: number;
  type: string | null;
  indicators: string[];
}

const SCAM_REGISTRY: Record<string, ScamCategory> = {
  digital_arrest: {
    keywords: [
      "cbi", "ed", "enforcement", "customs", "ncb", "nia", "ib", "raw",
      "magistrate", "judge", "court", "cci", "sebi", "trai", "doj",
      "inspector", "superintendent", "commissioner", "officer",
      "fir", "chargesheet", "warrant", "summons", "arrest", "detained",
      "interrogation", "custody", "jail", "prison", "narcotics",
      "hawala", "laundering", "trafficking", "terrorist", "nexus",
    ],
    phrases: [
      "digital arrest", "video arrest", "stay on camera", "don't disconnect",
      "national security", "case registered against you", "money laundering",
      "your aadhaar linked", "your account flagged", "drug consignment",
      "illegal parcel", "arrest warrant issued", "case number",
      "don't tell anyone", "keep this confidential", "cbi officer",
      "ed officer", "customs officer", "cybercrime branch",
      "supreme court order", "high court notice", "ministry of home",
      "transfer to safe account", "verify your account with rbi",
    ],
    weight: 3.5,
    type: "Digital Arrest Scam",
    indicators: [
      "Impersonation of a government agency (CBI/ED/Customs/RBI)",
      "Threat of immediate arrest or legal consequences",
      "Request to stay on a video call ('digital arrest')",
      "Demand for money to 'clear your name'",
      "Instruction to not inform family or friends",
    ],
  },

  upi_payment_fraud: {
    keywords: [
      "upi", "gpay", "google pay", "phonepe", "paytm", "bhim", "razorpay",
      "neft", "rtgs", "imps", "qr", "vpa", "collect request",
      "transaction", "transfer", "deposit", "refund", "cashback",
      "wallet", "recharge", "topup",
    ],
    phrases: [
      "send money to", "transfer amount", "scan qr", "accept payment request",
      "wrong transfer made", "refund initiated", "cashback pending",
      "upi id is", "click on collect", "approve the payment",
      "small amount to verify", "test transaction",
      "reverse the payment", "send ₹1 to confirm", "paid by mistake",
    ],
    weight: 2.5,
    type: "UPI/Payment Fraud",
    indicators: [
      "Request to approve an unsolicited UPI collect request",
      "Claim of accidental transfer requiring 'refund'",
      "Small 'verification' payment to unlock a larger refund",
      "Fake cashback or reward redemption via UPI",
    ],
  },

  phishing_credential: {
    keywords: [
      "otp", "password", "pin", "cvv", "cvc", "expiry",
      "account number", "ifsc", "aadhaar", "pan number",
      "credit card", "debit card", "netbanking", "login",
      "username", "security code", "card number",
    ],
    phrases: [
      "share your otp", "verify using otp", "kyc update required",
      "account will be blocked", "update pan card", "link aadhaar",
      "temporary suspension", "re-verify your details",
      "click the link to verify", "download our app",
      "your account will be deactivated", "limited access",
      "confirm your identity", "bank account verification",
    ],
    weight: 2.5,
    type: "Phishing / Credential Theft",
    indicators: [
      "Request for OTP, PIN, or password over call/message",
      "Urgency around KYC update or account verification",
      "Link to a suspicious or unofficial website",
      "Threat of account suspension without immediate action",
    ],
  },

  impersonation: {
    keywords: [
      "airtel", "jio", "vodafone", "bsnl", "sbi", "hdfc", "icici",
      "axis", "amazon", "flipkart", "swiggy", "zomato", "ola", "uber",
      "electricity", "gas", "lic", "irctc", "passport", "ration",
      "pm", "modi", "pradhan mantri", "government",
    ],
    phrases: [
      "customer care calling", "bank manager speaking", "telecom department",
      "your connection will be disconnected", "sim upgrade required",
      "order placed on your account", "unauthorized login detected",
      "refund from amazon", "flipkart customer service",
      "electricity bill overdue", "disconnect your connection",
      "pm kisan scheme", "government scheme approved",
      "insurance maturity", "lic bonus",
    ],
    weight: 2.0,
    type: "Impersonation Scam",
    indicators: [
      "Caller claiming to be from a well-known company or government body",
      "Notification of unauthorized activity on your account",
      "Unsolicited offer of refund, bonus, or government scheme",
    ],
  },

  lottery_prize: {
    keywords: [
      "lottery", "prize", "winner", "lucky draw", "sweepstake",
      "contest", "reward", "gift", "voucher", "coupon",
    ],
    phrases: [
      "you have won", "congratulations you are selected", "claim your prize",
      "processing fee to claim", "taxes before release",
      "lottery amount of ₹", "lucky winner",
      "your number was selected", "processing charges",
    ],
    weight: 2.0,
    type: "Lottery / Prize Scam",
    indicators: [
      "Unsolicited notification of winning a lottery or prize",
      "Request for upfront fee or taxes to claim the prize",
    ],
  },

  loan_fraud: {
    keywords: [
      "loan", "credit", "emi", "interest", "lender", "nbfc",
      "processing fee", "insurance premium", "collateral",
    ],
    phrases: [
      "pre-approved loan", "instant loan approved", "no documents required",
      "pay processing fee first", "loan amount will be credited",
      "guaranteed loan approval", "loan at 0% interest",
      "advance deposit for loan",
    ],
    weight: 2.0,
    type: "Loan Fraud",
    indicators: [
      "Guarantee of loan approval without documents or credit check",
      "Upfront fee required to release the loan amount",
    ],
  },

  urgency_pressure: {
    keywords: [
      "urgent", "immediately", "right now", "hurry", "deadline",
      "last chance", "expires", "quickly", "emergency",
    ],
    phrases: [
      "within 2 hours", "in the next 30 minutes", "time is running out",
      "officers are on the way", "will be arrested", "final warning",
      "last opportunity", "cannot wait", "act now",
    ],
    weight: 1.5,
    type: null,
    indicators: ["Extreme time pressure to prevent you from thinking clearly or consulting others"],
  },

  secrecy_isolation: {
    keywords: [],
    phrases: [
      "don't tell your family", "keep this secret", "do not inform anyone",
      "don't contact your lawyer", "this is confidential matter",
      "national security concern", "gag order", "media cannot know",
    ],
    weight: 2.0,
    type: null,
    indicators: ["Instruction to keep the interaction secret from family, lawyers, or bank"],
  },
};

// ─── Legitimate Pattern Detector ────────────────────────────
// If input strongly matches known-safe patterns, override risk.

const SAFE_PATTERNS = [
  "splitting the bill", "restaurant bill", "paying for dinner",
  "share cab fare", "grocery shopping", "friend owes me",
  "family member sent", "reimbursement", "colleague",
  "classmate", "neighbour", "known contact",
  "i sent to my own account", "self transfer",
];

// ─── Core Classifier ─────────────────────────────────────────

export async function classifyFraudRisk(input: string): Promise<FraudClassification> {
  return localClassify(input);
}

function localClassify(input: string): FraudClassification {
  const lower = input.toLowerCase();
  const words = lower.split(/\s+/);

  // Check safe patterns first
  const isSafe = SAFE_PATTERNS.some((p) => lower.includes(p));

  interface CategoryScore {
    score: number;
    matches: string[];
    type: string | null;
    indicators: string[];
  }

  const categoryScores: Record<string, CategoryScore> = {};

  for (const [catKey, cat] of Object.entries(SCAM_REGISTRY)) {
    let score = 0;
    const matches: string[] = [];

    // Keyword hits (single words, weighted by rarity)
    for (const kw of cat.keywords) {
      if (lower.includes(kw)) {
        const hit = `${kw}`;
        matches.push(hit);
        score += cat.weight * 6;
      }
    }

    // Phrase hits (worth more than single keywords)
    for (const phrase of cat.phrases) {
      if (lower.includes(phrase)) {
        matches.push(`"${phrase}"`);
        score += cat.weight * 14;
      }
    }

    // Boost if multiple keywords from same category co-occur
    if (matches.length >= 3) score *= 1.25;
    if (matches.length >= 5) score *= 1.15;

    if (matches.length > 0) {
      categoryScores[catKey] = {
        score: Math.round(score),
        matches,
        type: cat.type,
        indicators: cat.indicators,
      };
    }
  }

  // Aggregate scores
  const totalRaw = Object.values(categoryScores).reduce((s, c) => s + c.score, 0);
  const riskScore = isSafe ? Math.min(15, totalRaw) : Math.min(100, Math.round(totalRaw));

  // Find dominant scam type
  let dominantType: string | null = null;
  let dominantIndicators: string[] = [];
  let maxScore = 0;

  for (const [, cat] of Object.entries(categoryScores)) {
    if (cat.type && cat.score > maxScore) {
      dominantType = cat.type;
      dominantIndicators = cat.indicators;
      maxScore = cat.score;
    }
  }

  // Collect matched pattern descriptions
  const matchedPatterns: string[] = [];
  for (const [catKey, cat] of Object.entries(categoryScores)) {
    const topMatches = cat.matches.slice(0, 3).join(", ");
    matchedPatterns.push(`${catKey.replace(/_/g, " ")}: ${topMatches}`);
  }

  // Determine risk level
  const riskLevel: FraudClassification["risk_level"] =
    riskScore >= 65 ? "HIGH" : riskScore >= 30 ? "MEDIUM" : "LOW";

  // Confidence based on number of pattern hits
  const totalHits = Object.values(categoryScores).reduce((s, c) => s + c.matches.length, 0);
  const confidence = Math.min(97, 50 + totalHits * 5);

  const explanation = buildExplanation(riskLevel, dominantType, dominantIndicators, input, isSafe);
  const actions = buildActions(riskLevel, dominantType);

  return {
    risk_level: riskLevel,
    risk_score: riskScore,
    scam_type: dominantType,
    matched_patterns: matchedPatterns,
    confidence,
    explanation,
    recommended_action: actions,
    should_report: riskLevel === "HIGH",
  };
}

// ─── Dynamic Explanation Builder ────────────────────────────

function buildExplanation(
  level: "HIGH" | "MEDIUM" | "LOW",
  scamType: string | null,
  indicators: string[],
  input: string,
  isSafe: boolean
): string {
  if (isSafe) {
    return "This looks like a routine, legitimate transaction between people you know. No fraud indicators were detected. Always double-check the recipient before any payment, but this appears safe.";
  }

  if (level === "HIGH") {
    const typePhrase = scamType ? `a classic **${scamType}**` : "a coordinated fraud attempt";
    const indicatorPhrase =
      indicators.length > 0
        ? ` Key red flags include: ${indicators.slice(0, 2).join("; ")}.`
        : "";
    return (
      `⚠️ This is ${typePhrase}.${indicatorPhrase} ` +
      "Scammers use these tactics to create panic and bypass your better judgment. " +
      "No legitimate government authority or bank will ever demand instant money transfers or ask you to stay on a video call. Please stop engaging and report this immediately."
    );
  }

  if (level === "MEDIUM") {
    return (
      `This message has ${scamType ? `patterns consistent with ${scamType}` : "some suspicious elements"} that warrant caution. ` +
      "While it may not be an active scam, legitimate organisations never ask for OTPs, passwords, or upfront fees over a call or message. " +
      "Verify the sender's identity through an official number before taking any action."
    );
  }

  // LOW
  return (
    "No major fraud indicators were detected in this message. " +
    "It appears relatively safe, though you should always stay vigilant — never share OTPs, PINs, or card details with anyone, and verify unexpected requests through official channels."
  );
}

// ─── Context-Aware Action Builder ────────────────────────────

function buildActions(level: "HIGH" | "MEDIUM" | "LOW", scamType: string | null): string[] {
  const base: Record<string, string[]> = {
    HIGH: [
      "Do NOT send any money or share any personal or banking details",
      "Hang up / stop responding immediately",
      "Report to the National Cyber Crime Helpline: 1930 (24×7)",
      "File an online complaint at cybercrime.gov.in",
      "Inform your bank if you may have already shared card or account details",
      "Screenshot all messages and save the caller ID as evidence",
    ],
    MEDIUM: [
      "Do not share your OTP, password, PIN, or card details",
      "Call the company or agency back on their official number to verify",
      "Do not click on any link sent via SMS or WhatsApp by this contact",
      "Report suspicious activity to 1930 if you feel pressured",
    ],
    LOW: [
      "Stay alert and verify the sender's identity before acting",
      "Never share personal financial information with unsolicited contacts",
      "Use official helplines to confirm any government-related claims",
    ],
  };

  const extra: string[] = [];
  if (scamType === "Digital Arrest Scam") {
    extra.push(
      "Remember: No CBI/ED/Police officer can legally arrest you via video call — this is ALWAYS a scam",
      "Immediately inform a trusted family member or friend"
    );
  } else if (scamType === "UPI/Payment Fraud") {
    extra.push(
      "A refund is always credited by the bank automatically — no 'verification payment' is ever needed",
      "Block the UPI ID on your payment app immediately"
    );
  } else if (scamType === "Phishing / Credential Theft") {
    extra.push(
      "If you shared an OTP or password, change it immediately and contact your bank"
    );
  }

  return [...(extra.length > 0 ? extra : []), ...base[level]];
}

// ─── Cluster Summary (Local) ─────────────────────────────────

export async function summarizeCluster(
  entities: Array<{ type: string; value: string; flagged: boolean }>,
  edges: Array<{ from: string; to: string; relation: string }>
): Promise<string> {
  return localClusterSummary(entities, edges);
}

function localClusterSummary(
  entities: Array<{ type: string; value: string; flagged: boolean }>,
  edges: Array<{ from: string; to: string; relation: string }>
): string {
  if (entities.length === 0) return "No entities selected.";

  const flaggedCount = entities.filter((e) => e.flagged).length;
  const typeGroups: Record<string, string[]> = {};
  for (const e of entities) {
    if (!typeGroups[e.type]) typeGroups[e.type] = [];
    typeGroups[e.type].push(e.value);
  }

  // Find most connected node
  const connectivity: Record<string, number> = {};
  for (const edge of edges) {
    connectivity[edge.from] = (connectivity[edge.from] || 0) + 1;
    connectivity[edge.to] = (connectivity[edge.to] || 0) + 1;
  }
  const central = Object.entries(connectivity).sort((a, b) => b[1] - a[1])[0];
  const centralEntity = central ? entities.find((e) => e.value === central[0]) : null;

  const typeDescriptions = Object.entries(typeGroups)
    .map(([type, vals]) => `${vals.length} ${type}${vals.length > 1 ? "s" : ""}`)
    .join(", ");

  const relTypes = [...new Set(edges.map((e) => e.relation))].join(", ");

  const riskStatement =
    flaggedCount > 0
      ? `${flaggedCount} of these entities are already flagged in the system, indicating prior intelligence about this network.`
      : "None of the entities in this cluster are currently flagged, though the connection pattern warrants investigation.";

  const centralStatement = centralEntity
    ? `The entity "${centralEntity.value}" (${centralEntity.type}) is the most connected node with ${central![1]} direct links, suggesting it may be a coordination hub for this ring.`
    : "";

  return (
    `This cluster contains ${entities.length} entities (${typeDescriptions}) ` +
    `connected through ${edges.length} relationship${edges.length !== 1 ? "s" : ""} of type: ${relTypes || "unknown"}. ` +
    `${riskStatement} ${centralStatement} ` +
    `The multi-entity, cross-type structure is consistent with an organised fraud operation using layered infrastructure to evade detection.`
  );
}

// ─── Copilot Synthesis (Local) ───────────────────────────────

export async function copilotGenerate(
  userMessage: string,
  toolResults?: string
): Promise<string> {
  return localCopilotSynthesize(userMessage, toolResults);
}

function localCopilotSynthesize(userMessage: string, toolResults?: string): string {
  if (!toolResults) {
    return (
      "I can help you investigate fraud patterns. Try asking me to:\n" +
      "• **Search reports** — e.g., 'Show Mumbai reports from this week'\n" +
      "• **Trace an entity** — e.g., 'Find everything connected to UPI ID scammer@ybl'\n" +
      "• **City statistics** — e.g., 'What are top scam types in Delhi?'\n" +
      "• **Case summary** — e.g., 'Summarize reports for case ID abc123'"
    );
  }

  // Parse tool results to build a smart response
  let parsed: unknown = null;
  try {
    // Extract JSON from the tool result string
    const jsonMatch = toolResults.match(/Result: (\{[\s\S]*?\}|\[[\s\S]*?\])/);
    if (jsonMatch) parsed = JSON.parse(jsonMatch[1]);
  } catch {
    // use raw text
  }

  const lower = userMessage.toLowerCase();

  // generate_case_summary synthesis (must be first!)
  if (toolResults.includes("generate_case_summary") || lower.includes("generate_case_summary") || lower.includes("case summary")) {
    return synthesizeCaseSummary(toolResults);
  }

  // search_reports synthesis
  if (toolResults.includes("search_reports") || lower.includes("report") || lower.includes("search")) {
    return synthesizeReportSearch(toolResults, userMessage);
  }

  // get_entity_network synthesis
  if (toolResults.includes("get_entity_network") || lower.includes("connected") || lower.includes("network")) {
    return synthesizeEntityNetwork(toolResults, userMessage);
  }

  // get_city_stats synthesis
  if (toolResults.includes("get_city_stats") || lower.includes("stat") || lower.includes("city")) {
    return synthesizeCityStats(toolResults, userMessage);
  }

  // Generic synthesis with structured data
  if (parsed && typeof parsed === "object") {
    return `**Query Results**\n\nBased on the database query for "${userMessage}":\n\n\`\`\`\n${JSON.stringify(parsed, null, 2).substring(0, 800)}\n\`\`\`\n\nReview the raw results above. Use the Fraud Graph for visual analysis or narrow your search with more specific parameters.`;
  }

  return `**Intelligence Report**\n\nQuery: "${userMessage}"\n\n${toolResults.substring(0, 600)}\n\n_Analysis complete. Cross-reference findings with the Fraud Graph for visual network mapping._`;
}

function synthesizeReportSearch(toolResults: string, query: string): string {
  // Count reports mentioned in tool results
  const countMatch = toolResults.match(/"id":/g);
  const count = countMatch ? countMatch.length : 0;

  const highCount = (toolResults.match(/"HIGH"/g) || []).length;
  const medCount = (toolResults.match(/"MEDIUM"/g) || []).length;

  if (count === 0) {
    return `**No reports found** matching your query: "${query}".\n\nTry broadening your search — use different keywords, remove city filters, or extend the date range.`;
  }

  const riskBreakdown =
    highCount > 0 || medCount > 0
      ? `\n\n🔴 **${highCount} HIGH** | 🟡 **${medCount} MEDIUM** | 🟢 **${count - highCount - medCount} LOW** risk reports`
      : "";

  return (
    `**Found ${count} report${count !== 1 ? "s" : ""}** matching your query.${riskBreakdown}\n\n` +
    `The results are sorted by date (newest first). ` +
    (highCount > 0
      ? `**${highCount} HIGH-risk report${highCount > 1 ? "s" : ""} require immediate attention** — consider cross-referencing these in the Fraud Graph to identify shared entities. `
      : "") +
    `Use the \`generate_case_summary\` tool to produce a formal case summary, or open the Fraud Graph to visualise entity connections across these reports.`
  );
}

function synthesizeEntityNetwork(toolResults: string, query: string): string {
  if (toolResults.includes('"found": false') || toolResults.includes("No entity found")) {
    return `**No entity found** matching your query.\n\nThe value you searched for doesn't exist in the current database. Try:\n• A partial match (e.g., last 4 digits of a phone number)\n• The UPI handle without the domain suffix\n• Checking the Fraud Graph visually`;
  }

  const entityCount = (toolResults.match(/"id":/g) || []).length;
  const edgeCount = (toolResults.match(/"relation":/g) || []).length;
  const flaggedCount = (toolResults.match(/"flagged": true/g) || []).length;

  return (
    `**Entity Network Found**\n\n` +
    `The queried entity is connected to **${entityCount} other entities** via **${edgeCount} relationship${edgeCount !== 1 ? "s" : ""}**. ` +
    (flaggedCount > 0
      ? `⚠️ **${flaggedCount} connected entity/entities are already flagged** — this is a known-suspicious network. Escalate for immediate investigation. `
      : "") +
    `\n\nRecommended next steps:\n` +
    `• Open the **Fraud Graph** and click this entity to visualise the full network\n` +
    `• Run \`search_reports\` with the entity value to find all linked case reports\n` +
    `• Use \`generate_case_summary\` with matching report IDs for a formal case file`
  );
}

function synthesizeCityStats(toolResults: string, query: string): string {
  if (toolResults.includes('"found": false') || toolResults.includes("No data found")) {
    return `**No data found** for that city in the current database.\n\nAvailable cities in the database include: Mumbai, Delhi, Bengaluru, Chennai, Hyderabad, Kolkata, Pune, Jaipur, Lucknow, Ahmedabad. Check spelling or try a different city.`;
  }

  const totalMatch = toolResults.match(/"totalReports":\s*(\d+)/);
  const total = totalMatch ? parseInt(totalMatch[1]) : 0;
  const highMatch = toolResults.match(/"high":\s*(\d+)/);
  const high = highMatch ? parseInt(highMatch[1]) : 0;

  const cities = ["mumbai", "delhi", "bengaluru", "chennai", "hyderabad", "kolkata", "pune", "jaipur", "lucknow", "ahmedabad"];
  const city = cities.find((c) => query.toLowerCase().includes(c));
  const cityName = city ? city.charAt(0).toUpperCase() + city.slice(1) : "this city";

  return (
    `**${cityName} Fraud Intelligence Report**\n\n` +
    `📊 **${total} total report${total !== 1 ? "s" : ""}** from ${cityName}` +
    (high > 0 ? ` — **${high} are HIGH risk** (${Math.round((high / total) * 100)}% of cases).\n\n` : ".\n\n") +
    `The scam type breakdown is visible in the tool result panel above.\n\n` +
    `${high >= 3 ? `⚠️ **Alert: ${cityName} is showing elevated HIGH-risk activity.** Consider deploying additional investigative resources and issuing a city-level advisory.\n\n` : ""}` +
    `**Next steps:**\n• Open the Fraud Graph to visualise entity connections from ${cityName}\n• Click **Search all reports from ${cityName}** below to review individual cases`
  );
}

function synthesizeCaseSummary(toolResults: string): string {
  let data: Record<string, unknown> | null = null;
  try {
    // Find the start of the JSON result object after "Result: "
    const resultIdx = toolResults.lastIndexOf('Result: ');
    if (resultIdx !== -1) {
      const jsonStart = toolResults.indexOf('{', resultIdx);
      if (jsonStart !== -1) {
        // Find the matching closing brace
        let depth = 0;
        let jsonEnd = -1;
        for (let i = jsonStart; i < toolResults.length; i++) {
          if (toolResults[i] === '{') depth++;
          else if (toolResults[i] === '}') {
            depth--;
            if (depth === 0) { jsonEnd = i; break; }
          }
        }
        if (jsonEnd !== -1) {
          data = JSON.parse(toolResults.slice(jsonStart, jsonEnd + 1));
        }
      }
    }
  } catch { /* fallback below */ }

  if (!data || data.success === false) {
    return "**No reports found** for those IDs. The reports may have been deleted or the IDs are incorrect.";
  }

  const d = data as {
    caseId: string; reportCount: number;
    dateRange: { earliest: string; latest: string };
    riskBreakdown: { high: number; medium: number; low: number; averageScore: number };
    dominantScamType: { type: string; count: number } | null;
    topAffectedCity: { city: string; count: number } | null;
    sharedEntities: Array<{ type: string; value: string; count: number; flagged: boolean }>;
    timeline: Array<{ date: string; city: string; risk: string; score: number; scam: string }>;
    ncrbStatus: { reported: number; pending: number };
    recommendation: string;
  };

  const riskEmoji = d.riskBreakdown.high >= 3 ? "🔴" : d.riskBreakdown.high >= 1 ? "🟠" : "🟡";

  let out = `${riskEmoji} **Intelligence Case Summary**\n\n`;
  out += `**Case ID:** \`${d.caseId}\`\n`;
  out += `**Period:** ${d.dateRange.earliest} — ${d.dateRange.latest} · **${d.reportCount} reports analysed**\n\n`;

  out += `**Risk Breakdown:**\n`;
  out += `• 🔴 HIGH: ${d.riskBreakdown.high}  ·  🟡 MEDIUM: ${d.riskBreakdown.medium}  ·  🟢 LOW: ${d.riskBreakdown.low}\n`;
  out += `• Average Risk Score: **${d.riskBreakdown.averageScore} / 100**\n\n`;

  if (d.dominantScamType) {
    out += `**Primary Threat Vector:** ${d.dominantScamType.type} (${d.dominantScamType.count} of ${d.reportCount} reports)\n\n`;
  }
  if (d.topAffectedCity) {
    out += `**Most Affected Location:** ${d.topAffectedCity.city} (${d.topAffectedCity.count} incidents)\n\n`;
  }

  if (d.sharedEntities.length > 0) {
    out += `**⚠️ Entities Appearing in Multiple Reports:**\n`;
    for (const e of d.sharedEntities) {
      out += `• ${e.type}: \`${e.value}\` — found in **${e.count} reports**${e.flagged ? " 🚩 FLAGGED" : ""}\n`;
    }
    out += "\n";
  } else {
    out += `**Entities:** No entities shared across multiple reports — may indicate independent incidents.\n\n`;
  }

  out += `**Incident Timeline (most recent):**\n`;
  for (const t of d.timeline.slice(0, 4)) {
    const badge = t.risk === "HIGH" ? "🔴" : t.risk === "MEDIUM" ? "🟡" : "🟢";
    out += `• ${badge} ${t.date}  ·  ${t.city}  ·  Score ${t.score}/100  ·  ${t.scam}\n`;
  }
  out += "\n";

  out += `**NCRB Status:** ${d.ncrbStatus.reported} reports filed  ·  ${d.ncrbStatus.pending} pending submission\n\n`;
  out += `**Analyst Recommendation:** ${d.recommendation}`;

  return out;
}
