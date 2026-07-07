import {
  quizBank,
  seedDrafts,
  seedMcpLog,
  seedMcpSettings,
  seedPaths,
  seedProfile,
} from "../data/seed";
import type {
  Attachment,
  ChecklistItem,
  Draft,
  McpLogEntry,
  Milestone,
  Path,
  Profile,
  QuizQuestion,
  QuizSession,
} from "../types";
import { daysCold, milestoneCounts } from "../types";
import type { ApiClient, AuthCredentials, CreatePathInput, RegisterInput, Session } from "./types";
import { clearToken, getToken, setToken } from "./authToken";

const DAY = 86400000;
let uid = 1000;
const genId = (prefix: string) => `${prefix}_${(uid++).toString(36)}`;
const genToken = () => `clsr_sess_${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`;

const LATENCY = 140;
function delay<T>(value: T): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(structuredClone(value)), LATENCY));
}

let paths: Path[] = structuredClone(seedPaths);
let drafts: Draft[] = structuredClone(seedDrafts);
let profile: Profile = structuredClone(seedProfile);
let mcpLog: McpLogEntry[] = structuredClone(seedMcpLog);
const mcpSettings = structuredClone(seedMcpSettings);
const quizSessions = new Map<string, QuizSession & { answers: Record<string, string> }>();

// Accounts/sessions are an in-memory add-on for the demo login flow — paths/drafts/etc. above
// stay a single shared dataset regardless of which account is active, same as the rest of this mock.
interface Account {
  email: string;
  password: string;
  profile: Profile;
}
const accounts: Account[] = [{ email: seedProfile.email, password: "closure123", profile }];
const sessionsByToken = new Map<string, string>(); // token -> email

function findPath(id: string): Path {
  const path = paths.find((p) => p.id === id);
  if (!path) throw new Error(`Path not found: ${id}`);
  return path;
}

function findMilestoneOwner(milestoneId: string): { path: Path; milestone: Milestone } {
  for (const path of paths) {
    const milestone = path.milestones.find((m) => m.id === milestoneId);
    if (milestone) return { path, milestone };
  }
  throw new Error(`Milestone not found: ${milestoneId}`);
}

function findChecklistOwner(itemId: string): { milestone: Milestone; item: ChecklistItem } {
  for (const path of paths) {
    for (const milestone of path.milestones) {
      const item = milestone.checklist.find((c) => c.id === itemId);
      if (item) return { milestone, item };
    }
  }
  throw new Error(`Checklist item not found: ${itemId}`);
}

function touch(path: Path) {
  path.lastTouchedAt = new Date().toISOString();
}

function computeMomentum(): number[] {
  const buckets = new Array(14).fill(0);
  const now = Date.now();
  const stamp = (iso: string | null) => {
    if (!iso) return;
    const daysAgo = Math.floor((now - new Date(iso).getTime()) / DAY);
    const bucket = 13 - daysAgo;
    if (bucket >= 0 && bucket < 14) buckets[bucket] += 1;
  };
  for (const path of paths) {
    stamp(path.createdAt);
    stamp(path.lastTouchedAt);
    stamp(path.sealedAt);
    for (const m of path.milestones) {
      stamp(m.completedAt);
      stamp(m.verifiedAt);
    }
  }
  const max = Math.max(1, ...buckets);
  return buckets.map((b) => b / max);
}

function buildQuestions(milestoneId: string): QuizQuestion[] {
  const prompts = quizBank.default;
  return prompts.map((prompt, i) => ({ id: `${milestoneId}_q${i}`, prompt }));
}

export const mockApi: ApiClient = {
  async register({ name, email, password }: RegisterInput) {
    if (accounts.some((a) => a.email.toLowerCase() === email.toLowerCase())) {
      throw new Error("An account with that email already exists.");
    }
    const acct: Account = { email, password, profile: { name, email, appearance: "system" } };
    accounts.push(acct);
    profile = acct.profile;
    const token = genToken();
    sessionsByToken.set(token, acct.email);
    setToken(token);
    return delay<Session>({ token, profile: acct.profile });
  },
  async login({ email, password }: AuthCredentials) {
    const acct = accounts.find((a) => a.email.toLowerCase() === email.toLowerCase());
    if (!acct || acct.password !== password) {
      throw new Error("Incorrect email or password.");
    }
    profile = acct.profile;
    const token = genToken();
    sessionsByToken.set(token, acct.email);
    setToken(token);
    return delay<Session>({ token, profile: acct.profile });
  },
  async logout() {
    const token = getToken();
    if (token) sessionsByToken.delete(token);
    clearToken();
    return delay(undefined);
  },
  async getSession() {
    const token = getToken();
    if (!token) return delay(null);
    const email = sessionsByToken.get(token);
    const acct = email ? accounts.find((a) => a.email === email) : undefined;
    if (!acct) {
      clearToken();
      return delay(null);
    }
    profile = acct.profile;
    return delay<Session | null>({ token, profile: acct.profile });
  },

  async getProfile() {
    return delay(profile);
  },
  async updateProfile(patch) {
    profile = { ...profile, ...patch };
    return delay(profile);
  },

  async listPaths(status) {
    const list = status ? paths.filter((p) => p.status === status) : paths;
    return delay(list);
  },
  async getPath(id) {
    return delay(findPath(id));
  },
  async createPath(input: CreatePathInput) {
    const pid = genId("path");
    const now = new Date().toISOString();
    const path: Path = {
      id: pid,
      title: input.title,
      description: input.description,
      origin: "manual",
      originAgent: null,
      originAt: null,
      status: "open",
      createdAt: now,
      lastTouchedAt: now,
      sealedAt: null,
      abandonedAt: null,
      milestones: input.milestones.map((m, i) => ({
        id: genId("ms"),
        pathId: pid,
        index: i + 1,
        title: m.title,
        notes: "",
        checklist: [],
        attachments: [],
        state: "open",
        completedAt: null,
        verifiedAt: null,
      })),
    };
    paths = [path, ...paths];
    return delay(path);
  },
  async sealPath(id) {
    const path = findPath(id);
    path.status = "sealed";
    path.sealedAt = new Date().toISOString();
    touch(path);
    return delay(path);
  },
  async abandonPath(id) {
    const path = findPath(id);
    path.status = "abandoned";
    path.abandonedAt = new Date().toISOString();
    return delay(path);
  },

  async getHome() {
    const open = paths.filter((p) => p.status === "open").sort((a, b) => +new Date(b.lastTouchedAt) - +new Date(a.lastTouchedAt));
    let nextUp: { path: Path; milestone: Milestone } | null = null;
    for (const path of open) {
      const milestone = path.milestones.find((m) => m.state === "open");
      if (milestone) {
        nextUp = { path, milestone };
        break;
      }
    }
    const cooling = open
      .filter((p) => daysCold(p.lastTouchedAt) > 7)
      .sort((a, b) => daysCold(b.lastTouchedAt) - daysCold(a.lastTouchedAt));
    return delay({ nextUp, cooling, momentum: computeMomentum() });
  },
  async getVault() {
    return delay({
      sealed: paths.filter((p) => p.status === "sealed").sort((a, b) => +new Date(b.sealedAt!) - +new Date(a.sealedAt!)),
      abandoned: paths.filter((p) => p.status === "abandoned").sort((a, b) => +new Date(b.abandonedAt!) - +new Date(a.abandonedAt!)),
    });
  },

  async addMilestone(pathId, title) {
    const path = findPath(pathId);
    const m: Milestone = {
      id: genId("ms"),
      pathId,
      index: path.milestones.length + 1,
      title,
      notes: "",
      checklist: [],
      attachments: [],
      state: "open",
      completedAt: null,
      verifiedAt: null,
    };
    path.milestones.push(m);
    touch(path);
    return delay(m);
  },
  async updateMilestone(id, patch) {
    const { path, milestone } = findMilestoneOwner(id);
    Object.assign(milestone, patch);
    touch(path);
    return delay(milestone);
  },
  async deleteMilestone(id) {
    const { path } = findMilestoneOwner(id);
    path.milestones = path.milestones.filter((m) => m.id !== id);
    touch(path);
    return delay(undefined);
  },
  async completeMilestone(id) {
    const { path, milestone } = findMilestoneOwner(id);
    milestone.state = "checked";
    milestone.completedAt = new Date().toISOString();
    touch(path);
    return delay(milestone);
  },

  async addChecklistItem(milestoneId, text) {
    const { path, milestone } = findMilestoneOwner(milestoneId);
    const item: ChecklistItem = { id: genId("chk"), text, checked: false };
    milestone.checklist.push(item);
    touch(path);
    return delay(item);
  },
  async updateChecklistItem(id, patch) {
    const { item } = findChecklistOwner(id);
    Object.assign(item, patch);
    return delay(item);
  },
  async deleteChecklistItem(id) {
    const { milestone } = findChecklistOwner(id);
    milestone.checklist = milestone.checklist.filter((c) => c.id !== id);
    return delay(undefined);
  },

  async addAttachment(milestoneId, input) {
    const { milestone } = findMilestoneOwner(milestoneId);
    const attachment: Attachment = { id: genId("att"), ...input };
    milestone.attachments.push(attachment);
    return delay(attachment);
  },
  async deleteAttachment(id) {
    for (const path of paths) {
      for (const milestone of path.milestones) {
        if (milestone.attachments.some((a) => a.id === id)) {
          milestone.attachments = milestone.attachments.filter((a) => a.id !== id);
          return delay(undefined);
        }
      }
    }
    return delay(undefined);
  },

  async startQuiz(milestoneId) {
    const sessionId = genId("quiz");
    const session: QuizSession & { answers: Record<string, string> } = {
      id: sessionId,
      milestoneId,
      questions: buildQuestions(milestoneId),
      currentIndex: 0,
      passedCount: 0,
      complete: false,
      passed: false,
      answers: {},
    };
    quizSessions.set(sessionId, session);
    return delay(session);
  },
  async submitQuizAnswer(sessionId, questionId, answer) {
    const session = quizSessions.get(sessionId);
    if (!session) throw new Error(`Quiz session not found: ${sessionId}`);
    // Stub grading: any answer with reasonable effort (>= 12 chars) passes.
    const correct = answer.trim().length >= 12;
    session.answers[questionId] = answer;
    if (correct) session.passedCount += 1;
    session.currentIndex += 1;
    const sessionComplete = session.currentIndex >= session.questions.length;
    session.complete = sessionComplete;
    if (sessionComplete) {
      session.passed = session.passedCount === session.questions.length;
      if (session.passed) {
        const { path, milestone } = findMilestoneOwner(session.milestoneId);
        milestone.state = "verified";
        milestone.verifiedAt = new Date().toISOString();
        milestone.completedAt = milestone.completedAt ?? milestone.verifiedAt;
        touch(path);
      }
    }
    return delay({
      correct,
      feedback: correct
        ? "Solid — that shows real understanding, not just recall."
        : "Not quite. Try naming the mechanism, not just the outcome.",
      sessionComplete,
      sessionPassed: session.passed,
      nextQuestionIndex: session.currentIndex,
    });
  },

  async getCertificate(pathId) {
    const path = findPath(pathId);
    const counts = milestoneCounts(path);
    const durationDays = Math.max(
      1,
      Math.round(((path.sealedAt ? +new Date(path.sealedAt) : Date.now()) - +new Date(path.createdAt)) / DAY)
    );
    return delay({
      recipientName: profile.name,
      pathTitle: path.title,
      milestoneCount: counts.total,
      verifiedCount: counts.verified,
      durationDays,
      sealedAt: path.sealedAt ?? new Date().toISOString(),
      witness: path.origin === "mcp" ? path.originAgent : "Claude",
    });
  },

  async getMcpSettings() {
    return delay(mcpSettings);
  },
  async rotateMcpToken() {
    const token = `clsr_sk_${Math.random().toString(36).slice(2, 10)}`;
    mcpSettings.tokenMasked = `${token.slice(0, 12)}${"•".repeat(20)}${token.slice(-4)}`;
    mcpSettings.hasToken = true;
    return delay({ token });
  },
  async getMcpLog(limit = 20) {
    return delay(mcpLog.slice(0, limit));
  },

  async listDrafts() {
    return delay(drafts);
  },
  async confirmDraft(draftId, input) {
    drafts = drafts.filter((d) => d.id !== draftId);
    return this.createPath(input);
  },
  async discardDraft(draftId) {
    drafts = drafts.filter((d) => d.id !== draftId);
    return delay(undefined);
  },
};
