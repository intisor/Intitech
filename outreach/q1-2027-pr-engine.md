# Q1 2027 PR-to-Hire Engine (Reusable Playbook & Message Dictionary)

Purpose: Turn real-world engineering fixes (offline resilience, 3G/retry bugs, performance, security, UX friction, Windows/Android edge cases) into direct conversations with founders and hiring managers — without spammy cold-applying.

Voice rule: Follow [`../persona.md`](../persona.md). Direct, honest, peer-level, zero corporate fluff, zero em dashes.

---

## 1. The State Machine (`Find -> Ship -> Ping -> Convert`)

```text
BACKLOG -> SCOUTED -> CLAIMED -> PR_OPEN -> PINGED -> REPLIED -> CONVERTED
                                               |
                                               +-> BUMPED (day 7) -> ARCHIVED (day 14)
```

| State | Exit Condition | Time Budget |
| :--- | :--- | :--- |
| **`BACKLOG`** | Target company & public repo listed in `q1-2027-pr-pipeline.md` | 5 min |
| **`SCOUTED`** | 1 real open issue (zero competing PRs) OR 1 reproducible Scrooge/3G UX bug | 30 min |
| **`CLAIMED`** | Issue reproduced locally with failing test or screenshot/timing | 30 min |
| **`PR_OPEN`** | Smallest clean PR submitted with proof (test + before/after) | 1-2 hrs |
| **`PINGED`** | Sent max **2 channels** (e.g. LinkedIn + X *or* Email). Zero job ask in msg #1 | 5 min |
| **`REPLIED`** | Founder/maintainer replied, reviewed, or merged -> send availability follow-up | 2 min |
| **`CONVERTED`** | Intro call booked, bounty paid, or referral given | Track in pipeline |

**Weekly cap:** 2-3 high-signal PRs/week beats 30 low-effort drive-by PRs.

---

## 2. Issue Scoring Rubric (Only Ship Issues Scoring >= 7 / 10)

| Check | Points |
| :--- | :---: |
| Real-world failure (`crash`, `retry`, `offline`, `timeout`, `security`, `perf`, `windows`, `ux`) | +3 |
| Zero competing open PRs and no recent "I'm working on this" comment | +3 |
| Repo had commits in the last 30 days (actively maintained) | +2 |
| Can be fixed cleanly with a test in <= 2 hours | +2 |
| Pure typo, README bike-shedding, or unrequested rewrite | **Auto-skip (0)** |

---

## 2B. INTITECH Survival Audit (Clone First — Don't Wait for Open Issues)

Open issues attract 10 competing PRs. Cloning the repo and auditing it through the **INTITECH lens** finds high-signal bugs nobody has reported yet:

1. **Silent save failures / swallowed errors** — `catch {}`, `console.error` only, buttons that show success or do nothing when the API rejects/times out.
2. **Missing idempotency / double-click duplicates** — non-idempotent POST/mutations with no disabled-on-flight state or `Idempotency-Key` under flaky 3G retries.
3. **Flaky network / offline cliff** — no timeout (`AbortSignal.timeout`), no retry backoff, or form state wiped on reload/drop.
4. **Float math on money / durations** — `Number`/`float` touching currency, balances, or rounding-sensitive totals instead of integer minor units.
5. **Unbounded polling / memory leaks** — `setInterval` without cleanup, unguarded DB/serverless wake loops, unbounded SSE/channel queues.
6. **Hardcoded timezone / DST assumptions** — `new Date().toISOString().slice(0,10)` breaking streaks, billing days, or local midnight outside UTC.
7. **Windows / low-end Android friction** — POSIX shell assumptions, hardcoded `/` paths, heavy eager bundles, missing keyboard/touch targets.
8. **Input coercion & human-messiness traps** — stripping whitespace/newlines, rejecting leading zeros, blocking paste, or wiping drafts on validation error.
9. **Trust & privacy leaks** — unencrypted PII in public queries/logs, missing replay windows on webhooks, non-constant-time HMAC comparisons.
10. **Edge vs git drift** — assuming repo config equals live deployed headers/robots/CORS without verifying the response bytes.

**Rule:** Find **1** real, reproducible bug with a minimal failing test or video/timing proof -> open the smallest clean PR -> send Message A (no job ask in msg #1).

---

## 3. On-Demand Issue Scout Command

Run from `Intitech/` anytime (requires `gh` authenticated):

```powershell
node tools/scout-pr-issues.mjs triggerdotdev/trigger.dev
node tools/scout-pr-issues.mjs powersync-ja/powersync-dart
node tools/scout-pr-issues.mjs livestorejs/livestore
node tools/scout-pr-issues.mjs tursodatabase/turso
```

---

## 4. Message Dictionary (Copy-Paste, `persona.md` Voice, Zero Em Dashes)

### A. First Ping After Opening a PR (X DM / Email / LinkedIn — NO Job Ask!)
```text
Hi [Name], hit [specific bug or friction] while testing [repo/app]. Opened a small PR with a test to fix it: [PR URL]. No rush to review, just thought it'd save someone else the headache.
```

### B. First Ping After a Real-World UX / 3G Audit (Scrooge-style)
```text
Hi [Name], tested [app/flow] under throttled 3G + double-click / reload conditions and noticed [1 concrete failure + impact]. Put together a minimal repro (and PR/patch if helpful): [link]. Thought it'd be useful for the team.
```

### C. Follow-Up AFTER They Reply or Merge (Now Drop the Role Line)
```text
Glad it helped. Quick note: I'm a .NET 10, SQLite WAL, and offline-first engineer in Nigeria (UTC+1, exact CET overlap) looking at Q1 remote roles (B2B contract or EOR). If your team has anything open, I'd love to chat.
```

### D. Gentle 7-Day Bump (Max 1 Bump, Then Move On)
```text
Hey [Name], bumping this once in case it got buried. Happy to tweak anything on [PR URL] if the approach isn't what you want.
```

### E. Cold Founder Note (Hidden Post-Raise Pipeline, e.g. Odyssey Energy)
```text
Hi [Name], saw the [milestone, e.g. $74M raise / irregular data post]. I build offline-first field and telemetry systems in Nigeria (48-byte CRC16 BLE frames, SQLite WAL sync, .NET 10). Built intitech.dev (UTC+1, CET overlap). Open to a quick chat if you're hiring for Q1 infra or field-ops engineering?
```

### F. Direct Application Email (e.g. TamamPOS, Osean Labs)
```text
Subject: Remote Software Engineer (SQLite, Flutter/React, Offline-First) - UTC+1

Hi team,

I'm Abdulawwal Intisor (INTITECH), a software engineer based in Nigeria (UTC+1, exact CET overlap, ready for direct B2B contracting or EOR onboarding).

I saw your remote opening and wanted to share concrete offline-first work that maps directly to your stack:
- ZikFash (https://zikfash.com): offline-first .NET 10 PWA with IndexedDB idempotent outbox and WhatsApp workflows (1st Place FUTA MTC 6.0 & DigiPlus R2M)
- Iwe Oja (https://iweoja.intitech.dev): append-only SQLite WAL ledger with triggers refusing updates/deletes
- Place-Pulse Geo-Ledger (https://github.com/intisor/Intitech/tree/main/packages/place-pulse): shared offline location contract across 7 apps

Portfolio: https://intitech.dev/
GitHub: https://github.com/intisor

Happy to jump on a 20-minute call or run a small practical task.

Best,
Intisor Abdulawwal
```

---

## 5. Non-Negotiable Guardrails
- **Never** submit broken, untested, or unrequested massive refactors.
- **Never** pitch a job in the same message as your very first PR link.
- **Never** hit LinkedIn + X + Email simultaneously (pick max 2, wait 48h).
- **Never** commit secrets, `.env*`, or unredacted customer logs in a PR or audit.
- **Always** keep PRs focused on one problem with a failing -> passing test or clear screenshot.
