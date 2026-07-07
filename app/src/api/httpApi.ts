import type { ApiClient, AuthCredentials, CreatePathInput, RegisterInput, Session } from "./types";
import type { PathStatus } from "../types";
import { clearToken, getToken, setToken } from "./authToken";

const BASE = import.meta.env.VITE_API_BASE_URL ?? "/api";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const token = getToken();
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init?.headers ?? {}),
    },
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`API ${init?.method ?? "GET"} ${path} failed: ${res.status} ${body}`);
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

const get = <T>(path: string) => request<T>(path);
const post = <T>(path: string, body?: unknown) =>
  request<T>(path, { method: "POST", body: body !== undefined ? JSON.stringify(body) : undefined });
const patch = <T>(path: string, body?: unknown) =>
  request<T>(path, { method: "PATCH", body: body !== undefined ? JSON.stringify(body) : undefined });
const del = <T>(path: string) => request<T>(path, { method: "DELETE" });

export const httpApi: ApiClient = {
  async register(input: RegisterInput) {
    const session = await post<Session>("/auth/register", input);
    setToken(session.token);
    return session;
  },
  async login(input: AuthCredentials) {
    const session = await post<Session>("/auth/login", input);
    setToken(session.token);
    return session;
  },
  async logout() {
    await post("/auth/logout").catch(() => {});
    clearToken();
  },
  async getSession() {
    if (!getToken()) return null;
    try {
      return await get<Session>("/auth/session");
    } catch {
      clearToken();
      return null;
    }
  },

  getProfile: () => get("/profile"),
  updateProfile: (p) => patch("/profile", p),

  listPaths: (status?: PathStatus) => get(`/paths${status ? `?status=${status}` : ""}`),
  getPath: (id) => get(`/paths/${id}`),
  createPath: (input: CreatePathInput) => post("/paths", input),
  sealPath: (id) => post(`/paths/${id}/seal`),
  abandonPath: (id) => post(`/paths/${id}/abandon`),

  getHome: () => get("/home"),
  getVault: () => get("/vault"),

  addMilestone: (pathId, title) => post(`/paths/${pathId}/milestones`, { title }),
  updateMilestone: (id, p) => patch(`/milestones/${id}`, p),
  deleteMilestone: (id) => del(`/milestones/${id}`),
  completeMilestone: (id) => post(`/milestones/${id}/complete`),

  addChecklistItem: (milestoneId, text) => post(`/milestones/${milestoneId}/checklist`, { text }),
  updateChecklistItem: (id, p) => patch(`/checklist/${id}`, p),
  deleteChecklistItem: (id) => del(`/checklist/${id}`),

  addAttachment: (milestoneId, input) => post(`/milestones/${milestoneId}/attachments`, input),
  deleteAttachment: (id) => del(`/attachments/${id}`),

  startQuiz: (milestoneId) => post(`/milestones/${milestoneId}/quiz/start`),
  submitQuizAnswer: (sessionId, questionId, answer) => post(`/quiz/${sessionId}/answer`, { questionId, answer }),

  getCertificate: (pathId) => get(`/paths/${pathId}/certificate`),

  getMcpSettings: () => get("/mcp/settings"),
  rotateMcpToken: () => post("/mcp/token"),
  getMcpLog: (limit = 20) => get(`/mcp/log?limit=${limit}`),

  listDrafts: () => get("/drafts"),
  confirmDraft: (draftId, input) => post(`/drafts/${draftId}/confirm`, input),
  discardDraft: (draftId) => del(`/drafts/${draftId}`),
};
