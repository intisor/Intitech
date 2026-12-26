---
title: Constant-time HMAC-SHA256 webhooks and server-side RBAC in Convex + n8n
published: true
tags: typescript, security, nextjs, n8n
canonical_url: https://intitech.dev/work/lendloop.html
---

Most demo apps leak data in two predictable ways: enforcing permissions only in React while over-fetching user documents onto public endpoints, and wiring automation webhooks without cryptographic verification or retry deduplication.

When I built **[LendLoop](https://github.com/intisor/lendloop)** (a privacy-first neighborhood tool-lending board), I enforced production security hygiene from line one: **strict query-level data minimization, server-only RBAC, zero secrets in exported workflow JSONs, and idempotent write-backs.**

## The Architecture

- **Frontend:** Next.js App Router + Clerk authentication.
- **Public Query Minimization:** Unauthenticated visitors on `/` hit `tools:listPublicTools`, which projects strictly `{ _id, name, category }` with zero owner PII.
- **Backend:** Convex queries and mutations enforce every `owner`, `user`, and `admin` rule inside `lib/auth.ts` and `lib/rbac.ts`.
- **Automation:** Three self-hosted Docker **n8n** workflows communicate with Convex `http.ts` over bidirectional **HMAC-SHA256** signed boundaries:
  1. `01-request-notify.json` (verifies HMAC, minimal fields)
  2. `02-overdue-reminders.json` (signed GET + idempotent POST write-back)
  3. `03-error-handler.json` (sanitized error reporting)

## Signed & Idempotent Write-Back Sequence

Network retries in n8n can execute a write-back node up to 3 times. To guarantee a borrower is never double-logged:

1. Workflow `02-overdue-reminders.json` builds a deterministic daily key: `overdue:{loanId}:{YYYY-MM-DD}`.
2. It signs `${timestamp}.${rawBody}` using `$env.LENDLOOP_WEBHOOK_SECRET` (zero hardcoded secrets in workflow JSON).
3. It POSTs to `/api/reminder-status`.
4. Convex verifies the **constant-time HMAC tag**, enforces a **5-minute replay window**, and checks `idempotencyKeys.by_key`. First request commits; retries return `{ duplicate: true }`.

## Verification

- `tests/security.test.ts`: 7/7 Vitest checks passing (HMAC signing, tampering rejection, 5-minute replay guard, server-side RBAC policies).
- `tsc --noEmit` and `next build` exit 0.

## Trade-off

I chose shared-secret HMAC over mTLS for clean compatibility with n8n's built-in Code and HTTP nodes while preserving constant-time verification and replay protection. Production hardening would add dual-key secret rotation.

Full sequence diagram and write-up: [INTITECH case study: LendLoop](https://intitech.dev/work/lendloop.html) | Source: [github.com/intisor/lendloop](https://github.com/intisor/lendloop)
