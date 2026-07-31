import { mcpArchitecture } from "./mcp";
import { ragArchitecture } from "./rag";
import { textToSqlArchitecture } from "./text-to-sql";
import { hybridArchitecture } from "./hybrid";
import type {
  ArchitectureDefinition,
  ArchitectureId,
  ExampleQuestion,
} from "./types";

export const architectures: Record<ArchitectureId, ArchitectureDefinition> = {
  mcp: mcpArchitecture,
  rag: ragArchitecture,
  "text-to-sql": textToSqlArchitecture,
  hybrid: hybridArchitecture,
};

export const architectureList: ArchitectureDefinition[] = [
  mcpArchitecture,
  ragArchitecture,
  textToSqlArchitecture,
  hybridArchitecture,
];

export function getArchitecture(id: ArchitectureId): ArchitectureDefinition {
  return architectures[id];
}

export const exampleQuestions: ExampleQuestion[] = [
  {
    id: "q1",
    text: "How many labourers are present today?",
    architecture: "mcp",
    hybridBranch: "mcp",
    keywords: ["labour", "labor", "present", "attendance", "today", "how many"],
  },
  {
    id: "q2",
    text: "Which vendors have pending invoices?",
    architecture: "mcp",
    hybridBranch: "mcp",
    keywords: ["vendor", "pending", "invoice", "payable"],
  },
  {
    id: "q3",
    text: "Show today's attendance.",
    architecture: "mcp",
    hybridBranch: "mcp",
    keywords: ["attendance", "today", "show", "present"],
  },
  {
    id: "q4",
    text: "Find our safety policy.",
    architecture: "rag",
    hybridBranch: "rag",
    keywords: ["policy", "safety", "find", "document", "sop", "manual"],
  },
  {
    id: "q5",
    text: "Compare this month's expenses.",
    architecture: "text-to-sql",
    hybridBranch: "sql",
    keywords: ["compare", "month", "expense", "analytics", "trend", "vs"],
  },
];

export * from "./types";
