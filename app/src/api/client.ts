import { mockApi } from "./mockApi";
import { httpApi } from "./httpApi";
import type { ApiClient } from "./types";

// VITE_API_MODE=live switches to the real backend (see docs/API_SPEC.md).
// Defaults to the in-memory mock so the app runs standalone out of the box.
const mode = import.meta.env.VITE_API_MODE ?? "mock";

export const api: ApiClient = mode === "live" ? httpApi : mockApi;
export const apiMode = mode;
