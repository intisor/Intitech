---
slug: lendloop
title: LendLoop
seoTitle: LendLoop · Server-Side RBAC, HMAC Webhooks & Idempotent n8n Automation · INTITECH
description: Neighborhood tool-lending board built with Next.js App Router, TypeScript, Clerk, Convex server-side RBAC, constant-time HMAC-SHA256 webhooks, and idempotent n8n workflows.
headline: Privacy-first tool lending with zero-trust webhooks and idempotent automation.
lede: Most demo apps enforce permissions only in React and leave webhooks wide open. LendLoop enforces every admin and owner rule inside Convex mutations, strips all owner PII from public queries, and signs every cross-service n8n call with constant-time HMAC-SHA256 and a 5-minute replay window.
constraints:
  - zero PII on public views
  - server-enforced RBAC only
  - replay-safe HMAC webhooks
  - idempotent n8n retries
role: Full-Stack & Security Engineer
surface: Web (Next.js App Router) + n8n
data: Convex · Clerk JWT · HMAC-SHA256
statusLabel: Built
statusClass: built
statusNote: "[github.com/intisor/lendloop ↗](https://github.com/intisor/lendloop)"
ogImage: work.png
prevSlug: amsa
prevTitle: AMSA Reporting
nextSlug: zikfash
nextTitle: ZikFash
---

## 01 / Reality

Neighborhood sharing apps—and any privacy-sensitive web platform—leak data in two predictable ways: over-fetching user documents onto public endpoints, and wiring automation webhooks without cryptographic verification or retry deduplication.

LendLoop was architected to demonstrate production security hygiene from line one: **strict query-level data minimization, server-only RBAC, zero secrets in exported workflow JSONs, and idempotent write-backs.**

## 02 / System Architecture

The **Next.js App Router** frontend authenticates users through **Clerk** and talks exclusively to **Convex** queries and mutations. Unauthenticated visitors on `/` hit `tools:listPublicTools`, which projects strictly `{ _id, name, category }`. Outbound loan events and daily overdue reminder sweeps communicate with self-hosted Docker **n8n** workflows over **HMAC-SHA256** signed HTTP boundaries.

<figure class="figure">
<svg viewBox="0 0 640 235" role="img" aria-label="LendLoop System Architecture: Next.js App Router with Clerk Auth calling Convex Server-Side RBAC Backend, communicating via HMAC-SHA256 signed webhooks with 3 n8n workflows.">
  <defs>
    <marker id="ll-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--ink)"/>
    </marker>
    <marker id="ll-acc" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)"/>
    </marker>
  </defs>

  <rect x="14" y="34" width="144" height="72" rx="4" fill="var(--surface, #fff)" stroke="var(--ink)" stroke-width="1.2"/>
  <text x="86" y="58" text-anchor="middle" fill="var(--ink)" font-family="ui-monospace, monospace" font-size="10" font-weight="600">Next.js App Router</text>
  <text x="86" y="74" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">Public / (No PII)</text>
  <text x="86" y="88" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">Protected /dashboard</text>

  <rect x="14" y="138" width="144" height="58" rx="4" fill="var(--surface, #fff)" stroke="var(--rule-strong)" stroke-width="1.1"/>
  <text x="86" y="161" text-anchor="middle" fill="var(--ink)" font-family="ui-monospace, monospace" font-size="10" font-weight="600">Clerk Auth</text>
  <text x="86" y="177" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">JWT + Role Claims</text>

  <rect x="206" y="28" width="176" height="168" rx="5" fill="var(--surface, #fff)" stroke="var(--ink)" stroke-width="1.4"/>
  <text x="294" y="52" text-anchor="middle" fill="var(--ink)" font-family="ui-monospace, monospace" font-size="10.5" font-weight="600">Convex Backend</text>
  <line x1="220" y1="62" x2="368" y2="62" stroke="var(--rule)"/>
  <text x="294" y="82" text-anchor="middle" fill="var(--accent)" font-family="ui-monospace, monospace" font-size="8.5" font-weight="600">lib/auth.ts + lib/rbac.ts</text>
  <text x="294" y="100" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">Server-only owner/admin</text>
  <text x="294" y="120" text-anchor="middle" fill="var(--ink)" font-family="ui-monospace, monospace" font-size="8.5" font-weight="600">lib/hmac.ts + http.ts</text>
  <text x="294" y="138" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">SHA-256 + 5m Replay Guard</text>
  <text x="294" y="158" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">idempotencyKeys table</text>
  <text x="294" y="176" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">automationEvents log</text>

  <rect x="434" y="28" width="192" height="50" rx="4" fill="var(--surface, #fff)" stroke="var(--ink)" stroke-width="1.1"/>
  <text x="530" y="49" text-anchor="middle" fill="var(--ink)" font-family="ui-monospace, monospace" font-size="9.5" font-weight="600">n8n 01: Request Notify</text>
  <text x="530" y="64" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">Verifies HMAC · Minimal Fields</text>

  <rect x="434" y="92" width="192" height="50" rx="4" fill="var(--surface, #fff)" stroke="var(--accent)" stroke-width="1.2"/>
  <text x="530" y="113" text-anchor="middle" fill="var(--accent)" font-family="ui-monospace, monospace" font-size="9.5" font-weight="600">n8n 02: Daily Overdue</text>
  <text x="530" y="128" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">Signed GET + Idempotent POST</text>

  <rect x="434" y="156" width="192" height="40" rx="4" fill="var(--surface, #fff)" stroke="var(--rule-strong)" stroke-width="1" stroke-dasharray="3 2"/>
  <text x="530" y="180" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8.5">n8n 03: Sanitized Error Handler</text>

  <path d="M158 70 L203 70" stroke="var(--ink)" stroke-width="1.2" marker-end="url(#ll-arr)"/>
  <path d="M158 167 L203 145" stroke="var(--rule-strong)" stroke-width="1.1" marker-end="url(#ll-arr)"/>
  <path d="M382 54 L431 54" stroke="var(--accent)" stroke-width="1.2" marker-end="url(#ll-acc)"/>
  <path d="M434 117 L385 117" stroke="var(--accent)" stroke-width="1.2" marker-end="url(#ll-acc)"/>
  <text x="408" y="47" text-anchor="middle" fill="var(--accent)" font-family="ui-monospace, monospace" font-size="7.5">HMAC</text>
  <text x="408" y="110" text-anchor="middle" fill="var(--accent)" font-family="ui-monospace, monospace" font-size="7.5">HMAC</text>
</svg>
<figcaption>Fig. 01 — LendLoop zero-trust architecture: Clerk JWT + Convex server-side RBAC + bidirectional HMAC-SHA256 n8n automation.</figcaption>
</figure>

## 03 / Signed & Idempotent Write-Back Sequence

Network retries in n8n can execute a write-back node up to 3 times. To guarantee a borrower is never double-logged, workflow `02-overdue-reminders.json` builds a deterministic daily key (`overdue:{loanId}:{YYYY-MM-DD}`), signs `${timestamp}.${rawBody}` using `$env.LENDLOOP_WEBHOOK_SECRET`, and POSTs to `/api/reminder-status`. Convex verifies the constant-time HMAC tag, enforces the 5-minute replay window, and short-circuits duplicates via `idempotencyKeys`.

<figure class="figure">
<svg viewBox="0 0 640 205" role="img" aria-label="Sequence diagram of signed n8n overdue reminder sweep and idempotent Convex write-back.">
  <defs>
    <marker id="ls-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--ink)"/>
    </marker>
    <marker id="ls-acc" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)"/>
    </marker>
  </defs>

  <rect x="28" y="14" width="130" height="28" rx="4" fill="var(--surface, #fff)" stroke="var(--ink)" stroke-width="1.2"/>
  <text x="93" y="32" text-anchor="middle" fill="var(--ink)" font-family="ui-monospace, monospace" font-size="9.5" font-weight="600">n8n Daily Cron</text>

  <rect x="252" y="14" width="136" height="28" rx="4" fill="var(--surface, #fff)" stroke="var(--accent)" stroke-width="1.2"/>
  <text x="320" y="32" text-anchor="middle" fill="var(--accent)" font-family="ui-monospace, monospace" font-size="9.5" font-weight="600">Convex http.ts</text>

  <rect x="474" y="14" width="136" height="28" rx="4" fill="var(--surface, #fff)" stroke="var(--ink)" stroke-width="1.2"/>
  <text x="542" y="32" text-anchor="middle" fill="var(--ink)" font-family="ui-monospace, monospace" font-size="9.5" font-weight="600">Convex DB</text>

  <line x1="93" y1="42" x2="93" y2="195" stroke="var(--rule)" stroke-dasharray="3 3"/>
  <line x1="320" y1="42" x2="320" y2="195" stroke="var(--rule)" stroke-dasharray="3 3"/>
  <line x1="542" y1="42" x2="542" y2="195" stroke="var(--rule)" stroke-dasharray="3 3"/>

  <line x1="93" y1="68" x2="316" y2="68" stroke="var(--accent)" stroke-width="1.2" marker-end="url(#ls-acc)"/>
  <text x="204" y="62" text-anchor="middle" fill="var(--accent)" font-family="ui-monospace, monospace" font-size="8">1. GET /api/overdue-loans (HMAC + ts)</text>

  <line x1="320" y1="94" x2="97" y2="94" stroke="var(--ink)" stroke-width="1.1" marker-end="url(#ls-arr)"/>
  <text x="208" y="88" text-anchor="middle" fill="var(--ink)" font-family="ui-monospace, monospace" font-size="8">2. 200 OK (minimal overdue loan list)</text>

  <line x1="93" y1="126" x2="316" y2="126" stroke="var(--accent)" stroke-width="1.2" marker-end="url(#ls-acc)"/>
  <text x="204" y="120" text-anchor="middle" fill="var(--accent)" font-family="ui-monospace, monospace" font-size="8">3. POST /api/reminder-status (key=overdue:id:date)</text>

  <line x1="320" y1="154" x2="538" y2="154" stroke="var(--ink)" stroke-width="1.2" marker-end="url(#ls-arr)"/>
  <text x="429" y="148" text-anchor="middle" fill="var(--ink)" font-family="ui-monospace, monospace" font-size="8">4. Check idempotencyKeys.by_key</text>

  <line x1="542" y1="180" x2="324" y2="180" stroke="var(--ink)" stroke-width="1.1" marker-end="url(#ls-arr)"/>
  <text x="433" y="174" text-anchor="middle" fill="var(--ink)" font-family="ui-monospace, monospace" font-size="8">5. First: commit · Retry: {duplicate:true}</text>
</svg>
<figcaption>Fig. 02 — Bidirectional HMAC verification and idempotent write-back sequence preventing duplicate reminders across retries.</figcaption>
</figure>

## 04 / Evidence

| Property | State | Basis |
| :--- | :--- | :--- |
| HMAC-SHA256 signing, tamper & 5-min replay tests | Implemented | `tests/security.test.ts` (7/7 Vitest) |
| Server-side RBAC policy tests (`owner` / `user` / `admin`) | Implemented | `convex/lib/rbac.ts` + Vitest |
| TypeScript strict check & Next.js production build | Implemented | `tsc --noEmit` + `next build` exit 0 |
| Exported n8n workflows with zero hardcoded secrets | Implemented | `n8n/workflows/01..03.json` |

## 05 / Limits & Trade-offs

- **Shared-secret HMAC over mTLS:** Chosen for clean compatibility with n8n's built-in Code/HTTP nodes while still enforcing constant-time signature verification and replay protection. Production hardening would add dual-key secret rotation.

## 06 / Links

- Source repository: [github.com/intisor/lendloop ↗](https://github.com/intisor/lendloop)
