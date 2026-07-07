import type {
  Attachment,
  CertificateData,
  ChecklistItem,
  Draft,
  HomeData,
  McpLogEntry,
  McpSettings,
  Milestone,
  Path,
  PathStatus,
  Profile,
  QuizAnswerResult,
  QuizSession,
} from "../types";

export interface CreatePathInput {
  title: string;
  description: string;
  milestones: { title: string }[];
}

export interface AuthCredentials {
  email: string;
  password: string;
}

export interface RegisterInput extends AuthCredentials {
  name: string;
}

export interface Session {
  token: string;
  profile: Profile;
}

export interface ApiClient {
  register(input: RegisterInput): Promise<Session>;
  login(input: AuthCredentials): Promise<Session>;
  logout(): Promise<void>;
  getSession(): Promise<Session | null>;

  getProfile(): Promise<Profile>;
  updateProfile(patch: Partial<Profile>): Promise<Profile>;

  listPaths(status?: PathStatus): Promise<Path[]>;
  getPath(id: string): Promise<Path>;
  createPath(input: CreatePathInput): Promise<Path>;
  sealPath(id: string): Promise<Path>;
  abandonPath(id: string): Promise<Path>;

  getHome(): Promise<HomeData>;
  getVault(): Promise<{ sealed: Path[]; abandoned: Path[] }>;

  addMilestone(pathId: string, title: string): Promise<Milestone>;
  updateMilestone(id: string, patch: Partial<Pick<Milestone, "title" | "notes" | "index">>): Promise<Milestone>;
  deleteMilestone(id: string): Promise<void>;
  completeMilestone(id: string): Promise<Milestone>;

  addChecklistItem(milestoneId: string, text: string): Promise<ChecklistItem>;
  updateChecklistItem(id: string, patch: Partial<Pick<ChecklistItem, "text" | "checked">>): Promise<ChecklistItem>;
  deleteChecklistItem(id: string): Promise<void>;

  addAttachment(milestoneId: string, input: Pick<Attachment, "type" | "name" | "url">): Promise<Attachment>;
  deleteAttachment(id: string): Promise<void>;

  startQuiz(milestoneId: string): Promise<QuizSession>;
  submitQuizAnswer(sessionId: string, questionId: string, answer: string): Promise<QuizAnswerResult>;

  getCertificate(pathId: string): Promise<CertificateData>;

  getMcpSettings(): Promise<McpSettings>;
  rotateMcpToken(): Promise<{ token: string }>;
  getMcpLog(limit?: number): Promise<McpLogEntry[]>;

  listDrafts(): Promise<Draft[]>;
  confirmDraft(draftId: string, input: CreatePathInput): Promise<Path>;
  discardDraft(draftId: string): Promise<void>;
}
