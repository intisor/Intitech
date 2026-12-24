# INTITECH Case Study & Systems Diagram Prompt

Use this prompt whenever you add or upgrade a flagship backend/systems case study in `content/work/<slug>.md` for `intitech.dev`.

---

## Prompt Template (Copy & Fill `<REPO_PATH>` and `<SLUG>`)

```text
Inspect the real codebase at `<REPO_PATH>` before writing a single word. Do NOT invent endpoints, tables, state enums, or metrics that do not exist in the repository.

Create `content/work/<SLUG>.md` for `intitech.dev` using YAML frontmatter + Markdown prose + crisp inline SVG diagrams wrapped in `<figure class="figure">`.

### Required Frontmatter
---
slug: <slug>
title: <Short page title>
seoTitle: <Title · Case study · INTITECH>
description: <1-sentence meta description>
headline: <Punchy H1 stating the constraint overcome>
lede: <2-sentence summary of the system and why it matters>
constraints:
  - <constraint 1>
  - <constraint 2>
  - <constraint 3>
  - <constraint 4>
role: <Your exact role>
surface: <Web / API / Mobile / Desktop / Edge>
data: <Storage & protocol summary>
statusLabel: Live | Built | Internal
statusClass: live | built | internal
statusNote: <e.g. zikfash.com or internal build>
ogImage: ../assets/og/work-<slug>.png
prevSlug: <previous slug>
prevTitle: <Previous Title>
nextSlug: <next slug>
nextTitle: <Next Title>
---

### Required Sections (Keep INTITECH's honest, zero-fluff tone)
- `## 01 / Reality` — The real operational/human constraint before the system existed.
- `## 02 / System Architecture` — Component boundaries, trust boundaries, storage, and failure domains + **Diagram 01 (System Architecture SVG)**.
- `## 03 / Write Path & Protocol` — Exact request/sync/verification flow + **Diagram 02 (Sequence / Data-Flow SVG)** showing idempotency, retries, auth, or offline replay.
- `## 04 / Domain State Machine & Core Algorithm` — Legal state transitions or core algorithmic pipeline + **Diagram 03 (State Machine / Algorithm SVG)**.
- `## 05 / Evidence` — Honest Markdown table (`Property | State | Basis`). Mark unverified targets explicitly as `<span class="target">Target</span>`. Never fabricate benchmarks.
- `## 06 / Limits & Trade-offs` — What breaks, what trade-offs were accepted, and what is intentionally out of scope.
- `## 07 / Links` — Live URL, GitHub repo, or honest note if private.

### Strict SVG Diagram Rules (Matches `intitech.dev/style.css` — Zero JS Runtime)
1. Wrap every diagram in `<figure class="figure">`, `<svg viewBox="0 0 640 <height>" role="img" aria-label="...">`, and `<figcaption>Fig. 0X — ...</figcaption>`.
2. Use ONLY INTITECH CSS variables so diagrams match the editorial paper theme cleanly:
   - Borders/lines: `stroke="var(--rule-strong)"` or `stroke="var(--rule)"`
   - Primary nodes/text: `fill="var(--ink)"`, `stroke="var(--ink)"`
   - Highlighted path / trust boundary / accent: `stroke="var(--accent)"`, `fill="var(--accent)"`
   - Secondary labels/subtitles: `fill="var(--faint)"`
   - Box backgrounds: `fill="var(--surface, #ffffff)"` or `fill="none"`
3. Typography: `font-family="ui-monospace, 'JetBrains Mono', monospace"`, readable sizes (`10`–`12` for labels, `8.5`–`9.5` for annotations).
4. Ground every node label in real code identifiers from `<REPO_PATH>` (real tables, endpoints, protocols, classes, or files).
5. After writing `content/work/<SLUG>.md`, run:
   `node tools/build-content.mjs`
   to compile `work/<SLUG>.html` cleanly.
```
