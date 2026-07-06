# Closure Design Brief

_Started 2026-07-06 14:02 UTC_

---

## User

# Closure — Design Brief

*A complete design specification for an AI designer. Product working name: **Closure** (swap globally if renamed — the visual identity below works equally for "Arc" or "Quest").*

---

## 1. What this product is

Closure is a personal system for capturing structured goals ("paths") — usually created by an AI mid-conversation via MCP — and actually finishing them. A path contains ordered milestones; each milestone has notes, checklists, and attachments. Milestones are completed either by checking a box (with celebration) or by passing an AI-run quiz (verified completion). Closing a path generates a certificate.

**Audience:** a single technical user (a developer), power-user sensibility, uses dark mode, appreciates craft, hates clutter. Design for one person who opens this app for 90 seconds at a time.

**Emotional job:** turn "I'll forget this roadmap" into "this is sealed and tracked." The feeling on completion should be *earned satisfaction*, not confetti spam.

---

## 2. Design direction: "Seal the loop"

**Anti-goal:** do not clone Duolingo. No green mascot energy, no rounded-blob buttons, no Nunito. We borrow Duolingo's *psychology* (visible progress, celebration, streak-adjacent pressure) but the aesthetic is closer to a beautifully made instrument: warm, precise, a little ceremonial.

**Core metaphor: the loop.** Every path is rendered as an **open ring** — a circular progress arc with a visible gap. Completing milestones extends the arc. Closing the path *seals the ring* into a full circle with a satisfying snap animation and a gold seal stamped in its center. This ring is the app's signature element and appears everywhere: list items, path headers, the app icon, the certificate.

**Second signature: thermal state.** Rings have temperature. An active path glows warm (violet → amber gradient stroke). A neglected path *cools*: the stroke desaturates toward slate over ~14 days of inactivity. You can see at a glance which loops are going cold. This replaces guilt-trip notifications with ambient visual pressure — motivation through the interface itself.

**Completion vocabulary:** completed things are **sealed**, not "done." Certificates carry a gold wax-seal motif. The archive is the **Vault**.

---

## 3. Color system

Light and dark mode both required; dark is the primary design target (user preference).

| Token | Hex (dark) | Hex (light) | Role |
|---|---|---|---|
| `ink` | `#0E0F1A` | `#FBFAF7` | App background (deep blue-black / warm paper white) |
| `surface` | `#181A2A` | `#FFFFFF` | Cards, panels |
| `text` | `#EDEBFF` | `#1C1B2E` | Primary text |
| `muted` | `#8B8AA3` | `#6E6C85` | Secondary text, cooled rings |
| `violet` | `#7C5CFF` | `#6A4BEE` | Primary action, active progress arcs |
| `ember` | `#FF9E45` | `#F08A2E` | Warm end of the progress gradient, streak/momentum |
| `seal` | `#E8B84B` | `#D9A63A` | Gold — completion, seals, certificates only. Scarce by design. |
| `mint` | `#5BD8A6` | `#2FB183` | Success ticks, passed quizzes |
| `alert` | `#FF6B6B` | `#E25555` | Destructive / abandon actions |

**Gradient rule:** active progress arcs use a `violet → ember` gradient along the arc. Gold (`seal`) appears **only** on fully sealed loops and certificates — it must feel rare and earned. Cooled paths render arcs in flat `muted`.

---

## 4. Typography

- **Display:** *Bricolage Grotesque* (variable) — headings, path titles, milestone numbers, certificate headline. Use its width/weight axes for character; large sizes, tight tracking.
- **Body:** *Satoshi* (or *General Sans*) — UI text, notes, descriptions. Clean, warm, not Inter.
- **Data/meta:** *JetBrains Mono* — timestamps, milestone counters ("3/7"), MCP tokens, "created by Claude via MCP" attributions. The mono face signals machine-touched data and suits the developer audience.

Type scale (desktop): 40/28/20/16/14/12. Sentence case everywhere. Milestone counters and dates always mono.

---

## 5. Component library (design these once, reuse everywhere)

1. **Loop ring** — the signature. Sizes: 20px (inline), 48px (list rows), 120px (path header), 280px (celebration). States: open-active (gradient, subtle glow), open-cooling (muted, no glow), sealed (full circle + gold center seal), abandoned (dashed grey, broken at gap).
2. **Path card** — ring on left, title in display face, mono counter ("4/7 · last touched 3d ago"), thin progress meta. Cooling paths visibly desaturate the whole card slightly.
3. **Milestone row** — number in mono, title, completion state chip: `checked` (mint tick), `verified` (mint tick inside a small shield — quiz-passed), `open`. Verified > checked visually; verification is the premium state.
4. **Checklist item** — checkbox with a micro "snap" animation on tick (scale + 1 small particle, 200ms, no confetti).
5. **Attachment chip** — icon + filename in mono, for docs/links stored in milestones.
6. **AI attribution tag** — small mono chip: `⌁ created by Claude · 2026-07-06`, links to origin. Appears on AI-created paths/milestones. This is a distinctive, honest element — machine-made structure is marked as such.
7. **Seal stamp** — gold circular seal with embossed ring motif; used on sealed cards, Vault, certificate.
8. **Quiz panel** — chat-like but framed as an *exam*: question card, answer input, verdict banner (`Passed — milestone verified` in mint, or `Not yet — review and retry` in neutral, never red).
9. **Momentum bar** (home only) — horizontal ember-gradient bar showing activity over the last 14 days, one tick per day touched. Not a streak counter; no numbers to lose. Warmth, not guilt.

---

## 6. Screens

### 6.1 Home — "Now" (the most important screen)
Single job: answer *"what's the one next thing?"* in under 2 seconds.
- Top: greeting + momentum bar.
- Hero: **one** card — the next unchecked item of the most-recently-active open path. Big display-face milestone title, its path context in mono, ring at 48px, one primary button: `Continue`.
- Below: "Cooling down" strip — horizontal row of small rings for paths untouched >7 days, sorted coldest first. Tapping opens the path.
- Nothing else. No feed, no stats dashboard.

### 6.2 Paths index
- Tabs: `Open` / `Sealed` / `Abandoned` (mono labels with counts).
- Vertical stack of path cards. Open tab sorts by warmth (recently active first, coldest last so the bottom of the list literally fades toward grey — the scroll itself tells the story).
- FAB / header button: `New path`.

### 6.3 Path detail
- Header: 120px ring, path title (large display), origin tag (manual or AI attribution chip), mono meta line (created / last touched / milestones sealed).
- Body: vertical milestone timeline — a literal thin arc segment connecting milestone nodes down the page, colored by the same gradient up to the current point, muted after it. Numbered nodes in mono.
- Each milestone row expands inline to show its checklist, notes preview, attachments.
- Footer when all milestones complete: a wide gold `Seal this path` button (this is the only place a gold button exists). Secondary quiet action: `Abandon path` (requires confirm; honest copy: "Abandoning is allowed. Sealed later is better than open forever.").

### 6.4 Milestone detail
- Title + state chip, parent path breadcrumb in mono.
- Three zones: **Checklist** (top), **Notes** (markdown editor, calm, borderless), **Attachments** (chip grid, drag-drop target).
- Completion controls, side by side:
  - `Mark complete` — instant, triggers the snap celebration (ring segment fills with a 400ms sweep + soft chime-style visual pulse).
  - `Verify with AI` — opens the quiz panel; on pass, the segment fills with the shield-tick and a slightly bigger moment (the sweep plus a brief gold glint). Verified must *feel* better than checked.

### 6.5 Create / edit path
- Two entry modes on one screen: **Manual** (title, description, add milestones with drag-reorder) and **Import from AI** (paste/preview zone showing an MCP-created draft; user trims/reorders before confirming). Preview renders milestones exactly as the timeline will look.
- Keep it one column, fast, keyboard-friendly.

### 6.6 Quiz / verification
- Full-screen focused mode (no nav). Path + milestone context at top in mono. Question cards one at a time, progress dots.
- Verdict screen: pass → shield-tick animation, `Milestone verified`, return button. Fail → neutral tone, shows what to review, `Retry when ready`. Never punitive colors.

### 6.7 Seal ceremony (path completion)
This is the flagship moment — spend the animation budget here, nowhere else.
- Full screen, ink background. The 280px ring completes its final segment, the gap closes with a visible *snap*, the ring flashes once, and the gold seal stamps into the center with a slight impact scale (like a wax stamp pressed down). Total ≤ 2.5s, skippable.
- Below: path title, mono stats (duration, milestones, verified count), two buttons: `Get certificate (PDF)` and `To the Vault`.
- Respect `prefers-reduced-motion`: static sealed ring + seal, no animation.

### 6.8 The Vault (archive)
- Grid of sealed rings as medallions — gold seals on ink, path titles beneath, dates in mono. A trophy wall, deliberately museum-quiet: dark background, generous spacing, no UI chrome.
- Abandoned paths live in a collapsed section at the bottom, dashed rings, no shame copy.

### 6.9 Certificate (PDF, A4 landscape)
The lovingly executed joke. Formal diploma structure, Closure's visual language:
- Ink-dark or paper-light background (user choice), thin double border, gold seal bottom-right with an embossed ring.
- "Certificate of Closure" in large Bricolage, recipient name, path title in italic display, milestone count and verified count in mono, date, and a signature line: *"Witnessed by Claude"* with an AI attribution mark when applicable.
- The path's final sealed ring rendered as a watermark behind the text.
- Tone: 90% formal, 10% wink. The humor comes from the formality being real, not from jokes in the copy.

### 6.10 Settings / MCP
- Sections: Profile (name — used on certificates), Appearance (dark/light/system), **Connected agents** — MCP endpoint URL, token generation (mono, copy button), a log of recent MCP actions ("Claude created *Read Attention Is All You Need* · 3 paths total"). This screen can look like a developer tool — that's the audience.

### 6.11 Empty states
- Home with zero paths: a single open ring, gently animated (slow rotating gradient), headline "Nothing open. Suspicious." + `New path` + a short line explaining the MCP capture flow. Empty states invite action, never apologize.

---

## 7. Motion rules

- One orchestrated moment: the seal ceremony. Everything else is micro (≤250ms, ease-out).
- Checklist tick: snap + single particle. Milestone complete: 400ms arc sweep. Verified: sweep + gold glint.
- Cooling is *not* animated — paths fade between sessions, discovered rather than watched.
- `prefers-reduced-motion`: all sweeps become instant state changes.

## 8. Voice

Plain verbs, sentence case, quietly confident, occasionally dry ("Nothing open. Suspicious."). Buttons say what happens: `Seal this path`, `Verify with AI`, `Retry when ready`. Never "Oops", never exclamation marks except on the certificate — where there are also none, because the certificate plays it straight.

## 9. Platform notes

Design desktop-first web (~1200px), with a defined mobile layout (this is also where quick check-offs happen): Home and Path detail must work one-handed at 390px; the milestone timeline becomes edge-anchored; the seal ceremony is identical on mobile.

---

*Deliverables requested from the designer: full-fidelity mockups of screens 6.1–6.11 in dark mode, light-mode variants of 6.1, 6.3, 6.9, the component sheet from section 5 in all states, and the ring/seal as a scalable asset (app icon included).*

## Assistant

_[tool: read_skill_prompt]_

_[tool: update_todos]_

_[tool: set_project_title]_

_[tool: dc_write]_

_[tool: dc_html_str_replace]_

_[tool: dc_html_str_replace]_

_[tool: dc_html_str_replace]_

## Assistant

_[tool: update_todos]_

_[tool: dc_html_str_replace]_

_[tool: update_todos]_

_[tool: dc_html_str_replace]_

_[tool: update_todos]_

_[tool: ready_for_verification]_

Full deliverable set is done, on one canvas (pan/zoom):

- **A — Foundations:** ring/seal asset in all four states + sizes + app icon (1a), component sheet with path cards, milestone chips, checklist, attribution tag, verdict banners, momentum bar, type ramp (1b)
- **B — Screens 6.1–6.11 dark** (1c–1m), including a live seal-ceremony animation in 1i (respects reduced motion)
- **C — Light variants** of Home, Path detail, Certificate (1n–1p)
- **D — Mobile 390px** Home + Path detail (1q–1r)

The certificate/greeting recipient name is a tweakable prop. Next steps if wanted: interactive prototype of any flow, or the certificate as a print-ready PDF.

