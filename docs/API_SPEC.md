# Closure API Spec

This is the contract the real backend must implement so the frontend (`app/`) can run with
`VITE_API_MODE=live` instead of its built-in in-memory mock. The frontend's mock implementation
(`app/src/api/mockApi.ts`) is the reference behavior — when in doubt about a status code or edge
case, that file is the source of truth for what the UI expects.

Accounts are real now: a visitor registers via `POST /auth/register` or signs in via
`POST /auth/login`, either of which returns a session token. The frontend stores that token and
sends it back as `Authorization: Bearer <token>` on every subsequent request (see
[Auth](#auth)). Aside from `POST /auth/register` and `POST /auth/login` themselves, every
endpoint below expects a valid session bearer token and should reject requests without one with
`401` — the frontend's `AuthContext` (`app/src/context/AuthContext.tsx`) treats any `401` from
`GET /auth/session` as "logged out" and redirects to `/login`.

## Conventions

- Base URL: everything below is relative to `VITE_API_BASE_URL` (defaults to `/api`).
- All request/response bodies are JSON. `Content-Type: application/json`.
- Timestamps are ISO 8601 strings, UTC (`2026-07-06T21:14:00.000Z`).
- IDs are opaque strings. The mock uses prefixes like `path_x1`, `ms_x2` — the backend can use
  anything (UUIDs, ULIDs, etc.) as long as they're stable strings.
- `DELETE` endpoints return `204 No Content` with an empty body.
- Errors return a non-2xx status with `{ "error": "human readable message" }`. The frontend only
  branches on status code today (it doesn't parse the message), so exact wording is your call.
- Every mutation that touches a path (directly or via one of its milestones) should update that
  path's `lastTouchedAt` to the current time server-side. This drives the warmth/cooling visuals.

## Auth

Two independent bearer tokens exist in this system — don't conflate them:

- **Session token** — returned by `POST /auth/register` / `POST /auth/login`. Sent as
  `Authorization: Bearer <session token>` on every request except those two endpoints. Identifies
  which account's data (`Profile`, `Path[]`, etc.) a request reads/writes.
- **MCP token** — the long-lived token generated via `POST /mcp/token` and shown (masked) in
  Settings. Only gates `POST /mcp/paths` (see [MCP](#mcp)), the one endpoint an external AI agent
  calls directly mid-conversation. Unrelated to the session token above; an agent never sees a
  user's session token.

### `POST /auth/register`
Body: `{ "name": "string", "email": "string", "password": "string" }`. Creates a new account and
its `Profile` (`appearance` defaults to `"system"`). `409` if the email is already registered.
Returns `201` with a `Session` (see [Data model](#data-model)).

### `POST /auth/login`
Body: `{ "email": "string", "password": "string" }`. `401` on unknown email or wrong password.
Returns `200` with a `Session`, same shape as register.

### `POST /auth/logout`
Invalidates the current session token server-side (best-effort; the frontend clears its stored
token regardless of the response). `204`.

### `GET /auth/session`
Validates the `Authorization` bearer token and returns the current `Session`. `401` if the token
is missing, invalid, or expired — the frontend treats that as logged out.

---

## Data model

```ts
type PathStatus = "open" | "sealed" | "abandoned";
type MilestoneState = "open" | "checked" | "verified";
type Origin = "manual" | "mcp";

interface ChecklistItem {
  id: string;
  text: string;
  checked: boolean;
}

interface Attachment {
  id: string;
  type: "file" | "link";
  name: string;
  url: string;
}

interface Milestone {
  id: string;
  pathId: string;
  index: number;              // 1-based position within the path
  title: string;
  notes: string;               // markdown, plain text is fine too
  checklist: ChecklistItem[];
  attachments: Attachment[];
  state: MilestoneState;
  completedAt: string | null;   // set when state becomes "checked" or "verified"
  verifiedAt: string | null;    // set only when state becomes "verified"
}

interface Path {
  id: string;
  title: string;
  description: string;
  origin: Origin;
  originAgent: string | null;   // e.g. "Claude", when origin === "mcp"
  originAt: string | null;      // when the MCP draft was filed
  status: PathStatus;
  createdAt: string;
  lastTouchedAt: string;
  sealedAt: string | null;
  abandonedAt: string | null;
  milestones: Milestone[];
}

interface Draft {
  id: string;
  title: string;
  description: string;
  agent: string;
  createdAt: string;
  milestones: { id: string; title: string }[];
}

interface Profile {
  name: string;                          // printed on certificates
  email: string;                         // account identifier, used to log in
  appearance: "dark" | "light" | "system"; // UI-only; safe to store and echo back
}

interface Session {
  token: string;   // session bearer token; frontend stores this client-side only
  profile: Profile;
}

interface McpSettings {
  endpointUrl: string;
  tokenMasked: string;   // e.g. "clsr_sk_9f2e••••••••••••••••7a41" — never send the raw token here
  hasToken: boolean;
}

interface McpLogEntry {
  id: string;
  summary: string;      // human-readable, already formatted e.g. "⌁ Claude created X"
  timestamp: string;
  pathId: string | null;
}
```

---

## Profile

### `GET /profile`
Returns the `Profile` for the account identified by the session bearer token — no ID needed.

### `PATCH /profile`
Body: `Partial<Profile>` (e.g. `{ "name": "Alex Reyes" }` or `{ "appearance": "dark" }`).
Returns the updated `Profile`.

---

## Paths

### `GET /paths?status=open|sealed|abandoned`
`status` query param is optional; omit it to return all paths. Returns `Path[]`, each with its
full `milestones` array populated (the list screens need milestone counts/states, not just a
summary).

### `GET /paths/:id`
Returns a single `Path` with full milestone/checklist/attachment data. `404` if not found.

### `POST /paths`
Creates a manual path. Body:
```json
{
  "title": "string",
  "description": "string",
  "milestones": [{ "title": "string" }]
}
```
Server sets `origin: "manual"`, `status: "open"`, `createdAt`/`lastTouchedAt` to now, and builds
`Milestone` objects (state `"open"`, empty checklist/attachments, sequential `index` starting at 1).
Returns the created `Path` with `201`.

### `POST /paths/:id/seal`
Preconditions: path is `"open"` and every milestone's `state !== "open"` (all sealed). If not,
`409`. On success: `status → "sealed"`, `sealedAt = now`. Returns the updated `Path`.

### `POST /paths/:id/abandon`
Path must be `"open"`. Sets `status → "abandoned"`, `abandonedAt = now`. Returns the updated `Path`.
(No confirmation step server-side — the client already confirmed with the user.)

### `GET /home`
Computed view for the Home/"Now" screen:
```ts
interface HomeData {
  nextUp: { path: Path; milestone: Milestone } | null;
  cooling: Path[];   // open paths untouched >7 days, sorted coldest (longest untouched) first
  momentum: number[]; // length 14, oldest→newest, each value 0..1 (relative activity that day)
}
```
`nextUp` = the first `state: "open"` milestone (lowest `index`) belonging to the most-recently-touched
open path. `null` when there is no open path with an open milestone (drives the empty state).

Momentum: bucket "touch events" (path/milestone created, completed, verified, sealed) into the last
14 calendar days, normalize by the day with the most events so the max bar is `1`.

### `GET /vault`
```ts
{ sealed: Path[]; abandoned: Path[] }
```
`sealed` sorted by `sealedAt` descending, `abandoned` sorted by `abandonedAt` descending.

---

## Milestones

### `POST /paths/:pathId/milestones`
Body: `{ "title": "string" }`. Appends a new open milestone at the end (`index = current count + 1`).
Returns the created `Milestone`, `201`.

### `PATCH /milestones/:id`
Body: any of `{ "title"?, "notes"?, "index"? }`. Changing `index` reorders the milestone within its
path (server should re-sequence the other milestones' `index` values accordingly — this backs the
drag-reorder UI on the Create Path screen and shifts in the timeline). Returns the updated
`Milestone`.

### `DELETE /milestones/:id`
`204`. Re-sequence remaining milestones' `index` values to stay contiguous.

### `POST /milestones/:id/complete`
Sets `state: "checked"` (unless already `"verified"`, which should be a no-op/`409` — don't let a
plain complete downgrade a verified milestone), `completedAt = now`. Returns the updated `Milestone`.

---

## Checklist

### `POST /milestones/:milestoneId/checklist`
Body: `{ "text": "string" }`. Appends an unchecked item. Returns the created `ChecklistItem`, `201`.

### `PATCH /checklist/:id`
Body: `{ "text"?, "checked"? }`. Returns the updated `ChecklistItem`. (Toggling `checked` does not by
itself change the parent milestone's `state` — that only happens via `complete` / quiz verification.)

### `DELETE /checklist/:id`
`204`.

---

## Attachments

### `POST /milestones/:milestoneId/attachments`
Body: `{ "type": "file" | "link", "name": "string", "url": "string" }`. For `"file"`, the frontend
currently sends a client-local placeholder URL — if you want real file storage, change this to a
multipart upload endpoint and return the stored URL; the frontend's `addAttachment` call site is a
single place to update (`app/src/api/httpApi.ts`). Returns the created `Attachment`, `201`.

### `DELETE /attachments/:id`
`204`.

---

## Quiz / verification

The quiz is deliberately stateful server-side across its 4 questions so the client never needs to
resend prior answers.

### `POST /milestones/:milestoneId/quiz/start`
Generates (or fetches from your question bank / LLM) a fixed-length set of questions for this
milestone and opens a session.
```ts
interface QuizSession {
  id: string;
  milestoneId: string;
  questions: { id: string; prompt: string }[];
  currentIndex: number;  // 0
  passedCount: number;   // 0
  complete: boolean;     // false
  passed: boolean;       // false
}
```
Returns `201` with the `QuizSession`.

### `POST /quiz/:sessionId/answer`
Body: `{ "questionId": "string", "answer": "string" }`. Grade the answer (this is where a real LLM
call replaces the mock's length-based stub — grade for understanding per the product's voice, not
exact phrasing) and advance the session.
```ts
interface QuizAnswerResult {
  correct: boolean;
  feedback: string;
  sessionComplete: boolean;   // true once currentIndex reaches the question count
  sessionPassed: boolean;     // only meaningful when sessionComplete
  nextQuestionIndex: number;
}
```
When `sessionComplete && sessionPassed`: set the milestone's `state → "verified"`,
`verifiedAt = now` (and `completedAt` too if it was never set). A session that completes without
passing every question leaves the milestone `"open"` — the UI sends the user back to retry, no
partial credit.

---

## Certificate

### `GET /paths/:id/certificate`
Path should normally be `"sealed"`, but don't hard-fail on `"open"` — the seal ceremony screen
calls this immediately after `POST /paths/:id/seal`, and there can be a rendering/preview path that
hits it slightly early.
```ts
interface CertificateData {
  recipientName: string;   // from Profile.name
  pathTitle: string;
  milestoneCount: number;
  verifiedCount: number;
  durationDays: number;    // sealedAt (or now) minus createdAt, in whole days, minimum 1
  sealedAt: string;
  witness: string | null;  // e.g. "Claude" — the attributed agent, or a default if none
}
```

---

## MCP

These back the Settings → "Connected agents" panel, plus the actual agent-facing write path used
to file new paths from an AI conversation.

### `GET /mcp/settings`
Returns `McpSettings`. `tokenMasked` should look like `clsr_sk_9f2e••••••••••••••••7a41` — enough
to recognize the token, not enough to use it.

### `POST /mcp/token`
Rotates the token. Returns `{ "token": "the-new-raw-token" }` **once** — the backend should only
ever persist a hash of it (or the masked form) after this response. Subsequent `GET /mcp/settings`
calls only ever return the masked version.

### `GET /mcp/log?limit=20`
Returns `McpLogEntry[]`, most recent first, capped at `limit`.

### `POST /mcp/paths` — *agent-facing, requires Bearer token*
This is the actual MCP tool endpoint an AI agent calls mid-conversation to file a draft. Body:
```json
{
  "title": "string",
  "description": "string",
  "milestones": [{ "title": "string" }],
  "agent": "Claude"
}
```
Creates a `Draft` (**not** a live `Path` yet — the user reviews/trims/reorders it on the Create
Path screen before it becomes real) and appends an `McpLogEntry` summarizing the action. Returns
the created `Draft`, `201`.

### `GET /drafts`
Returns pending `Draft[]` (usually 0 or 1 — the frontend's Create Path screen shows the first one
it finds). No auth required; this is the web UI reading its own inbox.

### `POST /drafts/:draftId/confirm`
Body: same shape as `POST /paths` (`{ title, description, milestones: [{title}] }` — the
user-edited version of the draft, which may differ from what the agent originally sent). Deletes
the draft and creates a real `Path` exactly like `POST /paths`, but with `origin: "mcp"`,
`originAgent` / `originAt` carried over from the draft. Returns the created `Path`, `201`.

### `DELETE /drafts/:draftId`
Discards the draft without creating a path. `204`.

---

## Endpoint summary

| Method | Path | Auth | Purpose |
|---|---|---|---|
| POST | `/auth/register` | — | create an account, returns session |
| POST | `/auth/login` | — | sign in, returns session |
| POST | `/auth/logout` | **Bearer (session)** | invalidate session token |
| GET | `/auth/session` | **Bearer (session)** | validate token, return session |
| GET | `/profile` | **Bearer (session)** | fetch profile |
| PATCH | `/profile` | **Bearer (session)** | update name/appearance |
| GET | `/paths` | **Bearer (session)** | list paths (optional `?status=`) |
| GET | `/paths/:id` | **Bearer (session)** | get one path |
| POST | `/paths` | **Bearer (session)** | create manual path |
| POST | `/paths/:id/seal` | **Bearer (session)** | seal a fully-complete path |
| POST | `/paths/:id/abandon` | **Bearer (session)** | abandon an open path |
| GET | `/home` | **Bearer (session)** | Home screen data |
| GET | `/vault` | **Bearer (session)** | sealed + abandoned paths |
| POST | `/paths/:pathId/milestones` | **Bearer (session)** | add milestone |
| PATCH | `/milestones/:id` | **Bearer (session)** | edit/reorder milestone |
| DELETE | `/milestones/:id` | **Bearer (session)** | remove milestone |
| POST | `/milestones/:id/complete` | **Bearer (session)** | mark checked |
| POST | `/milestones/:milestoneId/checklist` | **Bearer (session)** | add checklist item |
| PATCH | `/checklist/:id` | **Bearer (session)** | edit/toggle checklist item |
| DELETE | `/checklist/:id` | **Bearer (session)** | remove checklist item |
| POST | `/milestones/:milestoneId/attachments` | **Bearer (session)** | add attachment |
| DELETE | `/attachments/:id` | **Bearer (session)** | remove attachment |
| POST | `/milestones/:milestoneId/quiz/start` | **Bearer (session)** | begin quiz session |
| POST | `/quiz/:sessionId/answer` | **Bearer (session)** | submit an answer |
| GET | `/paths/:id/certificate` | **Bearer (session)** | certificate data |
| GET | `/mcp/settings` | **Bearer (session)** | endpoint URL + masked token |
| POST | `/mcp/token` | **Bearer (session)** | rotate token (returns raw once) |
| GET | `/mcp/log` | **Bearer (session)** | recent agent activity |
| POST | `/mcp/paths` | **Bearer (MCP)** | agent files a new draft |
| GET | `/drafts` | **Bearer (session)** | pending drafts |
| POST | `/drafts/:draftId/confirm` | **Bearer (session)** | user confirms draft → real path |
| DELETE | `/drafts/:draftId` | **Bearer (session)** | discard draft |

## Wiring it up

Set these in `app/.env` (see `app/.env.example`):
```
VITE_API_MODE=live
VITE_API_BASE_URL=https://your-backend.example.com/api
```
With `VITE_API_MODE` unset or `mock`, the app runs entirely on the in-memory seed data in
`app/src/data/seed.ts` — no backend required. The two implementations
(`app/src/api/mockApi.ts` and `app/src/api/httpApi.ts`) satisfy the same `ApiClient` interface in
`app/src/api/types.ts`, which is the actual TypeScript-enforced version of everything above.
