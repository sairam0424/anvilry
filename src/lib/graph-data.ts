/**
 * Knowledge-graph data for the hero WebGL scene.
 * Nodes = every flagship work system + every OSS repo (see `graphNodes` below for the count —
 * game-model.ts asserts a bijection with real content, so it moves with the content); edges = real lineage
 * (shared themes / build-on relationships from the workspace CLAUDE.md).
 * Positions are deterministic (no Math.random) so SSR/build stays stable.
 */
export type GraphNode = {
  id: string;
  label: string;
  kind: "work" | "agent" | "engine" | "tool";
  /** unit-ish position in a loose 3D cloud */
  pos: [number, number, number];
};

export type GraphEdge = [string, string];

export const graphNodes: GraphNode[] = [
  // Flagship work (center mass) — Ascendion systems
  { id: "ai-process-engine", label: "Process Engine", kind: "work", pos: [0, 0.4, 0] },
  { id: "aava", label: "AAVA Code", kind: "work", pos: [1.3, -0.2, 0.4] },
  {
    id: "wireframe-generator",
    label: "Wireframe Gen",
    kind: "work",
    pos: [0.6, -0.9, 0.5],
  },
  {
    id: "prompt-to-react",
    label: "Prompt→React",
    kind: "work",
    pos: [-0.5, 0.6, 0.7],
  },
  {
    id: "execution-engine",
    label: "Execution Engine",
    kind: "work",
    pos: [0.4, 1.1, -0.4],
  },
  // Agent frameworks & infra
  {
    id: "mindforge",
    label: "MindForge",
    kind: "agent",
    pos: [-1.6, 0.9, -0.3],
  },
  {
    id: "agent-forge",
    label: "Agent-Forge",
    kind: "agent",
    pos: [-2.1, -0.3, 0.5],
  },
  {
    id: "contextos",
    label: "ContextOS",
    kind: "agent",
    pos: [-1.2, -1.1, -0.4],
  },
  // Code intelligence & engines
  {
    id: "graph-forge",
    label: "Graph-Forge",
    kind: "engine",
    pos: [1.9, 1.0, -0.5],
  },
  { id: "ag-bash", label: "ag-bash", kind: "engine", pos: [2.4, 0.1, 0.6] },
  // Tooling & lab
  {
    id: "commandvault",
    label: "CommandVault",
    kind: "tool",
    pos: [-0.3, 1.5, 0.5],
  },
  // Production intelligence & publishing tools
  // Positions kept within frustum: camera z=7, fov=45 → visible half-height ≈ 2.9 / SCALE=1.6 ≈ 1.8 units
  { id: "tombstone", label: "Tombstone", kind: "tool", pos: [-1.7, -0.7, 0.9] },
  { id: "trelix", label: "trelix", kind: "engine", pos: [2.2, -0.6, -0.9] },
  { id: "inkforge", label: "Inkforge", kind: "tool", pos: [0.1, 1.7, 0.9] },
  // Platform, guardrails & observability: gateways, limiters and guards for agent traffic.
  // Positions are placed to stay inside the frustum and >= 0.45 apart in the view plane
  // (graph-data.test.ts enforces both).
  { id: "kelvran", label: "Kelvran", kind: "engine", pos: [-0.95, -0.2, 0.3] },
  { id: "toolwarrant", label: "toolwarrant", kind: "engine", pos: [-0.3, -0.85, 0.7] },
  { id: "ratecap", label: "RateCap", kind: "engine", pos: [1.1, 0.65, -0.5] },
  { id: "cost-guard-mcp", label: "Cost Guard MCP", kind: "engine", pos: [2.5, -1.45, -0.2] },
  { id: "tracehub-mcp", label: "tracehub-mcp", kind: "engine", pos: [2.4, 1.75, 0.2] },
  // Tooling and lab
  { id: "prompt-lift", label: "prompt-lift", kind: "tool", pos: [-2.4, 1.35, 0.6] },
  { id: "anvilry", label: "Anvilry", kind: "tool", pos: [1.25, 1.65, -0.7] },
  { id: "daily-dose", label: "Daily Dose", kind: "tool", pos: [-0.65, -1.75, -0.3] },
  { id: "nh-deck", label: "nh-deck", kind: "tool", pos: [1.0, -1.75, 0.1] },
  { id: "boldiary", label: "BolDiary", kind: "tool", pos: [-2.3, 0.4, 0.2] },
  { id: "kaan", label: "Kaan", kind: "tool", pos: [-2.25, -1.45, 0.3] },
];

export const graphEdges: GraphEdge[] = [
  // agent-infra lineage
  ["mindforge", "agent-forge"],
  ["agent-forge", "contextos"],
  ["mindforge", "contextos"],
  // engines
  ["graph-forge", "ag-bash"],
  // work systems pull from the agent/engine cluster
  ["ai-process-engine", "mindforge"],
  ["ai-process-engine", "graph-forge"],
  ["aava", "agent-forge"],
  ["aava", "ag-bash"],
  // GenAI front-end lineage (wireframe -> prompt-to-react),
  // and the prompt-driven execution engine ties into the agent-orchestration cluster
  ["wireframe-generator", "prompt-to-react"],
  ["prompt-to-react", "aava"],
  ["execution-engine", "ai-process-engine"],
  ["execution-engine", "mindforge"],
  // CommandVault indexes the commands, skills and agents the agent frameworks produce
  ["commandvault", "mindforge"],
  // Tombstone and Inkforge are in the same production-tooling cluster
  ["tombstone", "inkforge"], // Inkforge generated Tombstone's launch article (stated on the Inkforge card)
  ["trelix", "graph-forge"], // trelix is a code-intelligence engine (sibling of Graph-Forge)
  ["inkforge", "commandvault"], // Inkforge generates content that CommandVault indexes
  // Platform cluster: the gateway family and the MCP guards around agent traffic
  ["kelvran", "ratecap"], // both sit in front of LLM/API traffic (cache + budgets vs four-tier limiting)
  ["kelvran", "toolwarrant"], // toolwarrant enforces at an MCP gateway, Kelvran is the LLM gateway
  ["kelvran", "tracehub-mcp"], // Kelvran emits the OpenTelemetry spans tracehub-mcp queries
  ["toolwarrant", "cost-guard-mcp"], // MCP guardrails on the agent's tools and its data-warehouse spend
  ["cost-guard-mcp", "tracehub-mcp"], // the two mcpsmiths MCP servers
  // Tooling and lab
  ["prompt-lift", "mindforge"], // both extend Claude Code
  ["daily-dose", "nh-deck"], // two small solo tools from the same workspace (formerly Not-Humans-Lab siblings)
  ["anvilry", "inkforge"], // Inkforge mirrors generated articles into Anvilry's content
  ["boldiary", "kaan"], // two solo hackathon builds that work without the internet
];

export const kindColor: Record<GraphNode["kind"], string> = {
  work: "#38e1ff", // accent cyan — the hero systems
  agent: "#a78bfa", // violet — agent frameworks
  engine: "#4ade80", // green — engines
  tool: "#fbbf24", // amber — tooling
};

/**
 * Live-theme counterpart to `kindColor` above. This file is a plain `.ts` module
 * (no React), so it can't call `useThemeColors()` itself — `kindColor`'s hex
 * literals therefore stay a build-time/SSR-safe default that never reacts to a
 * dark/light theme flip. Components that render `kindColor`'s categorical mapping
 * and CAN call hooks should call `useThemeColors()` themselves and pass the result
 * here to get the theme-resolved equivalent instead of importing `kindColor`
 * directly (see hero-graph/scene.tsx, game/build-graph-scene.tsx, game/dossier-card.tsx).
 */
export function resolveKindColor(colors: {
  accent: string;
  violet: string;
  green: string;
  amber: string;
}): Record<GraphNode["kind"], string> {
  return {
    work: colors.accent,
    agent: colors.violet,
    engine: colors.green,
    tool: colors.amber,
  };
}
