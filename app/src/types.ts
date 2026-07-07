export type PathStatus = "open" | "sealed" | "abandoned";
export type MilestoneState = "open" | "checked" | "verified";
export type Appearance = "dark" | "light" | "system";
export type Origin = "manual" | "mcp";

export interface ChecklistItem {
  id: string;
  text: string;
  checked: boolean;
}

export interface Attachment {
  id: string;
  type: "file" | "link";
  name: string;
  url: string;
}

export interface Milestone {
  id: string;
  pathId: string;
  index: number;
  title: string;
  notes: string;
  checklist: ChecklistItem[];
  attachments: Attachment[];
  state: MilestoneState;
  completedAt: string | null;
  verifiedAt: string | null;
}

export interface Path {
  id: string;
  title: string;
  description: string;
  origin: Origin;
  originAgent: string | null;
  originAt: string | null;
  status: PathStatus;
  createdAt: string;
  lastTouchedAt: string;
  sealedAt: string | null;
  abandonedAt: string | null;
  milestones: Milestone[];
}

export interface Draft {
  id: string;
  title: string;
  description: string;
  agent: string;
  createdAt: string;
  milestones: { id: string; title: string }[];
}

export interface Profile {
  name: string;
  email: string;
  appearance: Appearance;
}

export interface McpSettings {
  endpointUrl: string;
  tokenMasked: string;
  hasToken: boolean;
}

export interface McpLogEntry {
  id: string;
  summary: string;
  timestamp: string;
  pathId: string | null;
}

export interface HomeData {
  nextUp: { path: Path; milestone: Milestone } | null;
  cooling: Path[];
  momentum: number[];
}

export interface QuizQuestion {
  id: string;
  prompt: string;
}

export interface QuizSession {
  id: string;
  milestoneId: string;
  questions: QuizQuestion[];
  currentIndex: number;
  passedCount: number;
  complete: boolean;
  passed: boolean;
}

export interface QuizAnswerResult {
  correct: boolean;
  feedback: string;
  sessionComplete: boolean;
  sessionPassed: boolean;
  nextQuestionIndex: number;
}

export interface CertificateData {
  recipientName: string;
  pathTitle: string;
  milestoneCount: number;
  verifiedCount: number;
  durationDays: number;
  sealedAt: string;
  witness: string | null;
}

export function warmth(lastTouchedAt: string, now: Date = new Date()): number {
  const days = (now.getTime() - new Date(lastTouchedAt).getTime()) / 86400000;
  return Math.max(0, Math.min(1, 1 - days / 14));
}

export function daysCold(lastTouchedAt: string, now: Date = new Date()): number {
  return Math.floor((now.getTime() - new Date(lastTouchedAt).getTime()) / 86400000);
}

export function milestoneCounts(path: Path) {
  const total = path.milestones.length;
  const sealed = path.milestones.filter((m) => m.state !== "open").length;
  const verified = path.milestones.filter((m) => m.state === "verified").length;
  return { total, sealed, verified };
}
