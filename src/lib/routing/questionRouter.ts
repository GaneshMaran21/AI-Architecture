import type { ArchitectureId, ExampleQuestion, HybridBranch } from "@/lib/architectures";

export interface RouteResult {
  architecture: ArchitectureId;
  hybridBranch: HybridBranch;
  confidence: number;
  matchedQuestionId?: string;
  reason: string;
}

/**
 * Lightweight keyword router that maps natural-language demo questions
 * to the correct architecture / hybrid branch for storytelling animations.
 */
export function routeQuestion(raw: string, exampleQuestions: ExampleQuestion[]): RouteResult {
  const q = raw.trim().toLowerCase();
  if (!q) {
    return {
      architecture: "hybrid",
      hybridBranch: "all",
      confidence: 0,
      reason: "Empty question — showing full hybrid fan-out.",
    };
  }

  let best = exampleQuestions[0];
  let bestScore = 0;

  for (const ex of exampleQuestions) {
    let score = 0;
    for (const kw of ex.keywords) {
      if (q.includes(kw.toLowerCase())) score += 1;
    }
    if (q === ex.text.toLowerCase()) score += 5;
    if (score > bestScore) {
      bestScore = score;
      best = ex;
    }
  }

  if (bestScore === 0) {
    // Heuristic fallbacks
    if (/policy|sop|document|manual|handbook/.test(q)) {
      return {
        architecture: "rag",
        hybridBranch: "rag",
        confidence: 0.7,
        reason: "Knowledge / policy language detected → RAG.",
      };
    }
    if (/compare|trend|expense|analytics|sum|average|month|quarter/.test(q)) {
      return {
        architecture: "text-to-sql",
        hybridBranch: "sql",
        confidence: 0.7,
        reason: "Analytical language detected → Text-to-SQL.",
      };
    }
    if (/attendance|vendor|invoice|inventory|labour|labor|hr|present/.test(q)) {
      return {
        architecture: "mcp",
        hybridBranch: "mcp",
        confidence: 0.7,
        reason: "Operational ERP language detected → MCP tools.",
      };
    }
    return {
      architecture: "hybrid",
      hybridBranch: "all",
      confidence: 0.4,
      reason: "Ambiguous question — animating all hybrid branches.",
    };
  }

  return {
    architecture: best.architecture,
    hybridBranch: best.hybridBranch,
    confidence: Math.min(0.98, 0.55 + bestScore * 0.12),
    matchedQuestionId: best.id,
    reason: `Matched “${best.text}” → ${best.hybridBranch.toUpperCase()} branch.`,
  };
}

/** Build an animated node path for a given architecture + optional hybrid branch. */
export function buildFlowPath(
  architectureId: ArchitectureId,
  hybridBranch: HybridBranch = "all",
): string[] {
  if (architectureId === "hybrid") {
    const shared = ["user", "copilot", "bedrock", "intent"];
    if (hybridBranch === "mcp") {
      return [...shared, "branch-mcp", "aggregator", "dashboard"];
    }
    if (hybridBranch === "rag") {
      return [...shared, "branch-rag", "aggregator", "dashboard"];
    }
    if (hybridBranch === "sql") {
      return [...shared, "branch-sql", "aggregator", "dashboard"];
    }
    return [
      ...shared,
      "branch-mcp",
      "branch-rag",
      "branch-sql",
      "aggregator",
      "dashboard",
    ];
  }

  if (architectureId === "mcp") {
    const tool =
      /vendor|invoice/.test(hybridBranch) ? "tool-vendor" : "tool-attendance";
    // Prefer attendance for default MCP demos; vendor when finance-ish
    return [
      "user",
      "copilot",
      "bedrock",
      "intent",
      "mcp",
      tool,
      "nestjs",
      "databases",
      "builder",
      "dashboard",
    ];
  }

  if (architectureId === "rag") {
    return ["user", "bedrock", "embedding", "vector", "context", "llm", "answer"];
  }

  return ["user", "llm", "schema", "sql-gen", "database", "results", "summary"];
}

/** Resolve MCP tool node from question text. */
export function resolveMcpTool(question: string): string {
  const q = question.toLowerCase();
  if (/vendor|invoice|payable/.test(q)) return "tool-vendor";
  if (/finance|expense/.test(q)) return "tool-finance";
  if (/inventory|stock|sku/.test(q)) return "tool-inventory";
  if (/project|milestone|budget/.test(q)) return "tool-project";
  if (/\bhr\b|employee|leave|headcount/.test(q)) return "tool-hr";
  return "tool-attendance";
}
