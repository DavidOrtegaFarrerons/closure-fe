import type { Attachment, ChecklistItem, Draft, McpLogEntry, Milestone, Path, Profile } from "../types";

const DAY = 86400000;
const now = () => Date.now();
const ago = (days: number, hours = 0) => new Date(now() - days * DAY - hours * 3600000).toISOString();

let uid = 1;
const id = (prefix: string) => `${prefix}_${(uid++).toString(36)}`;

function checklist(items: Array<[string, boolean]>): ChecklistItem[] {
  return items.map(([text, checked]) => ({ id: id("chk"), text, checked }));
}

function attachments(items: Array<[Attachment["type"], string, string]>): Attachment[] {
  return items.map(([type, name, url]) => ({ id: id("att"), type, name, url }));
}

function milestone(
  pathId: string,
  index: number,
  title: string,
  state: Milestone["state"],
  opts: Partial<Pick<Milestone, "checklist" | "attachments" | "notes" | "completedAt" | "verifiedAt">> = {}
): Milestone {
  return {
    id: id("ms"),
    pathId,
    index,
    title,
    notes: opts.notes ?? "",
    checklist: opts.checklist ?? [],
    attachments: opts.attachments ?? [],
    state,
    completedAt: opts.completedAt ?? (state !== "open" ? ago(index) : null),
    verifiedAt: opts.verifiedAt ?? (state === "verified" ? ago(index) : null),
  };
}

// --- Path: Ship the MCP server (open, active) ---
const mcpId = id("path");
const mcpMilestones: Milestone[] = [
  milestone(mcpId, 1, "Design the path/milestone schema", "verified"),
  milestone(mcpId, 2, "Set up the server scaffold", "checked"),
  milestone(mcpId, 3, "Implement path CRUD tools", "verified"),
  milestone(mcpId, 4, "Implement milestone CRUD tools", "checked"),
  milestone(mcpId, 5, "Write the tool schema for path capture", "open", {
    checklist: checklist([
      ["Draft JSON schema", true],
      ["Write request examples", false],
      ["Add input validation", false],
    ]),
    notes: "Keep the schema close to the MCP tool-call conventions so Claude can call it without translation.",
  }),
  milestone(mcpId, 6, "Add quiz verification tool", "open"),
  milestone(mcpId, 7, "Write MCP setup docs", "open"),
];
const mcpServerPath: Path = {
  id: mcpId,
  title: "Ship the MCP server",
  description: "Build the MCP endpoint that lets Claude capture paths and milestones directly into Closure.",
  origin: "manual",
  originAgent: null,
  originAt: null,
  status: "open",
  createdAt: ago(23),
  lastTouchedAt: ago(0, 2),
  sealedAt: null,
  abandonedAt: null,
  milestones: mcpMilestones,
};

// --- Path: Read Attention Is All You Need (open, AI-created) ---
const aiavId = id("path");
const aiavMilestones: Milestone[] = [
  milestone(aiavId, 1, "Read abstract and intro", "verified"),
  milestone(aiavId, 2, "Scaled dot-product attention", "checked"),
  milestone(aiavId, 3, "Multi-head attention", "verified"),
  milestone(aiavId, 4, "Positional encodings", "open", {
    checklist: checklist([
      ["Sketch sinusoid intuition", true],
      ["Compare with learned embeddings", false],
      ["Explain why frequencies are geometric", false],
    ]),
    attachments: attachments([
      ["file", "pe-notes.md", "attachment://pe-notes.md"],
      ["link", "jalammar.github.io/illustrated-transformer", "https://jalammar.github.io/illustrated-transformer/"],
    ]),
    notes:
      "The sinusoids let the model attend by *relative* offset — PE(pos+k) is a linear function of PE(pos).\n\nOpen question for the quiz: why do learned embeddings perform ~the same but sinusoids extrapolate to longer sequences?",
  }),
  milestone(aiavId, 5, "Training regime and results", "open"),
  milestone(aiavId, 6, "Reproduce figure 1 from scratch", "open"),
  milestone(aiavId, 7, "Write a one-page summary note", "open"),
];
const attentionPath: Path = {
  id: aiavId,
  title: "Read Attention Is All You Need",
  description: "Work through the transformer paper end to end, with a working reimplementation of figure 1.",
  origin: "mcp",
  originAgent: "Claude",
  originAt: ago(8),
  status: "open",
  createdAt: ago(8),
  lastTouchedAt: ago(1),
  sealedAt: null,
  abandonedAt: null,
  milestones: aiavMilestones,
};

// --- Path: Learn Rust ownership deeply (open, cooling) ---
const rustId = id("path");
const rustMilestones: Milestone[] = [
  milestone(rustId, 1, "Read the ownership chapter twice", "verified"),
  milestone(rustId, 2, "Write a linked list the hard way", "checked"),
  milestone(rustId, 3, "Understand lifetimes with real bugs", "checked"),
  ...Array.from({ length: 6 }, (_, i) => milestone(rustId, i + 4, `Exercise ${i + 4}`, "open")),
];
const rustPath: Path = {
  id: rustId,
  title: "Learn Rust ownership deeply",
  description: "Stop fighting the borrow checker by understanding why it exists.",
  origin: "manual",
  originAgent: null,
  originAt: null,
  status: "open",
  createdAt: ago(40),
  lastTouchedAt: ago(9),
  sealedAt: null,
  abandonedAt: null,
  milestones: rustMilestones,
};

// --- Path: Migrate blog to Astro (open, cold) ---
const astroId = id("path");
const astroMilestones: Milestone[] = [
  milestone(astroId, 1, "Scaffold Astro project", "checked"),
  ...Array.from({ length: 5 }, (_, i) => milestone(astroId, i + 2, `Migrate section ${i + 1}`, "open")),
];
const astroPath: Path = {
  id: astroId,
  title: "Migrate blog to Astro",
  description: "Move off the old static site generator before it stops building entirely.",
  origin: "manual",
  originAgent: null,
  originAt: null,
  status: "open",
  createdAt: ago(60),
  lastTouchedAt: ago(12),
  sealedAt: null,
  abandonedAt: null,
  milestones: astroMilestones,
};

// --- Path: Set up home lab backups (open, cold) ---
const backupId = id("path");
const backupMilestones: Milestone[] = [
  ...Array.from({ length: 5 }, (_, i) => milestone(backupId, i + 1, `Backup step ${i + 1}`, "verified")),
  ...Array.from({ length: 3 }, (_, i) => milestone(backupId, i + 6, `Backup step ${i + 6}`, "open")),
];
const backupPath: Path = {
  id: backupId,
  title: "Set up home lab backups",
  description: "3-2-1 backups for the home lab: local, NAS, and offsite.",
  origin: "manual",
  originAgent: null,
  originAt: null,
  status: "open",
  createdAt: ago(50),
  lastTouchedAt: ago(8),
  sealedAt: null,
  abandonedAt: null,
  milestones: backupMilestones,
};

function sealedPath(
  title: string,
  description: string,
  createdDaysAgo: number,
  sealedDaysAgo: number,
  total: number,
  verified: number
): Path {
  const pid = id("path");
  const ms = Array.from({ length: total }, (_, i) =>
    milestone(pid, i + 1, `${title} — step ${i + 1}`, i < verified ? "verified" : "checked")
  );
  return {
    id: pid,
    title,
    description,
    origin: "manual",
    originAgent: null,
    originAt: null,
    status: "sealed",
    createdAt: ago(createdDaysAgo),
    lastTouchedAt: ago(sealedDaysAgo),
    sealedAt: ago(sealedDaysAgo),
    abandonedAt: null,
    milestones: ms,
  };
}

const sealedPaths: Path[] = [
  sealedPath("Learn CRDTs properly", "Understand conflict-free replicated data types well enough to implement one.", 41, 18, 5, 3),
  sealedPath("Run a sub-90 10k", "Training block from a 105-minute base to a sub-90 finish.", 90, 37, 8, 2),
  sealedPath("Read The Mythical Man-Month", "The classic. Chapter by chapter with notes.", 70, 85, 6, 6),
  sealedPath("Ship the personal site redesign", "Rebuild the personal site around the new writing-first layout.", 60, 126, 4, 1),
  sealedPath("Write a static blog engine", "A tiny static site generator, just to understand the moving parts.", 80, 142, 6, 4),
];

function abandonedPath(title: string, description: string, abandonedDaysAgo: number): Path {
  const pid = id("path");
  return {
    id: pid,
    title,
    description,
    origin: "manual",
    originAgent: null,
    originAt: null,
    status: "abandoned",
    createdAt: ago(abandonedDaysAgo + 30),
    lastTouchedAt: ago(abandonedDaysAgo),
    sealedAt: null,
    abandonedAt: ago(abandonedDaysAgo),
    milestones: [
      milestone(pid, 1, `${title} — first step`, "checked"),
      milestone(pid, 2, `${title} — second step`, "open"),
    ],
  };
}

const abandonedPaths: Path[] = [
  abandonedPath("Daily Anki reviews", "Spaced repetition habit that didn't stick.", 146),
  abandonedPath("Learn Blender", "3D modeling for fun. Didn't survive contact with a deadline month.", 216),
];

export const seedPaths: Path[] = [
  mcpServerPath,
  attentionPath,
  rustPath,
  astroPath,
  backupPath,
  ...sealedPaths,
  ...abandonedPaths,
];

export const seedDrafts: Draft[] = [
  {
    id: id("draft"),
    title: "Learn io_uring by building a file server",
    description:
      "From the 2026-07-06 conversation about async I/O. Ends with a working static file server benchmarked against epoll.",
    agent: "Claude",
    createdAt: ago(0, 0),
    milestones: [
      { id: id("dms"), title: "Read the io_uring design doc" },
      { id: id("dms"), title: "Write a hello-world ring: cat a file" },
      { id: id("dms"), title: "Buffered vs registered buffers benchmark" },
      { id: id("dms"), title: "Build the static file server" },
      { id: id("dms"), title: "Benchmark against epoll, write up results" },
    ],
  },
];

export const seedProfile: Profile = {
  name: "Alex Reyes",
  email: "alex@closure.app",
  appearance: "system",
};

export const seedMcpLog: McpLogEntry[] = [
  { id: id("log"), summary: "⌁ Claude created Learn io_uring by building a file server", timestamp: ago(0, 0), pathId: null },
  { id: id("log"), summary: "⌁ Claude added 2 milestones to Read Attention Is All You Need", timestamp: ago(1), pathId: aiavId },
  { id: id("log"), summary: "⌁ Claude created Read Attention Is All You Need · 3 paths total", timestamp: ago(8), pathId: aiavId },
];

export const seedMcpSettings = {
  endpointUrl: "https://closure.local/mcp/v1",
  tokenMasked: "clsr_sk_9f2e••••••••••••••••7a41",
  hasToken: true,
};

export const quizBank: Record<string, string[]> = {
  default: [
    "Explain the core idea of this milestone in your own words.",
    "What would break if you got this wrong?",
    "What's the one detail you'd forget in a week?",
    "How would you explain this to someone who skipped the material?",
  ],
};
