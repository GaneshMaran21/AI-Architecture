/** Architecture node kinds used for styling and animation. */
export type NodeKind =
  | "user"
  | "copilot"
  | "llm"
  | "intent"
  | "mcp"
  | "tool"
  | "api"
  | "database"
  | "builder"
  | "dashboard"
  | "embedding"
  | "vector"
  | "context"
  | "schema"
  | "sql"
  | "results"
  | "summary"
  | "aggregator"
  | "branch";

/** Routing branch for hybrid architecture. */
export type HybridBranch = "mcp" | "rag" | "sql" | "all";

export type ArchitectureId = "mcp" | "rag" | "text-to-sql" | "hybrid";

export interface ArchitectureNode {
  id: string;
  label: string;
  subtitle?: string;
  kind: NodeKind;
  /** Grid column (1-based). */
  col: number;
  /** Grid row (1-based). */
  row: number;
  /** Optional branch affiliation for hybrid routing. */
  branch?: HybridBranch;
  purpose: string;
  responsibilities: string[];
  technologies: string[];
  advantages: string[];
  latency: string;
  examplePayload?: Record<string, unknown>;
}

export interface ArchitectureEdge {
  id: string;
  from: string;
  to: string;
  branch?: HybridBranch;
  label?: string;
}

export interface ArchitectureMeta {
  id: ArchitectureId;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  color: string;
  glowColor: string;
  accentClass: string;
  icon: string;
  complexity: 1 | 2 | 3 | 4 | 5;
  cost: 1 | 2 | 3 | 4 | 5;
  latency: 1 | 2 | 3 | 4 | 5;
  scalability: 1 | 2 | 3 | 4 | 5;
  maintenance: 1 | 2 | 3 | 4 | 5;
  security: 1 | 2 | 3 | 4 | 5;
  advantages: string[];
  disadvantages: string[];
  bestFor: string[];
}

export interface ArchitectureDefinition {
  meta: ArchitectureMeta;
  nodes: ArchitectureNode[];
  edges: ArchitectureEdge[];
  /** Ordered path for default flow animation. */
  defaultPath: string[];
}

export interface ExampleQuestion {
  id: string;
  text: string;
  /** Preferred architecture when browsing from home/selection. */
  architecture: ArchitectureId;
  /** Hybrid branch to highlight when in hybrid mode. */
  hybridBranch: HybridBranch;
  keywords: string[];
}
