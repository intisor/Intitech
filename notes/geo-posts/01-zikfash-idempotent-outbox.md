---
title: Why a tailor's paper notebook beats 90% of SaaS apps (and how I built an idempotent outbox for ZikFash)
published: true
tags: dotnet, offlinefirst, architecture, pwa
canonical_url: https://intitech.dev/work/zikfash.html
---

In Nigerian bespoke tailoring workshops, every client's measurements, fabric notes, and deposit balances live in a battered exercise book. Standard SaaS forms fail on day one.

When mobile data drops mid-fitting or a tailor writes "Waist 34 (tight, starting gym Monday)", a rigid REST API throws a red validation error or spins until timeout. The tailor closes the app and goes straight back to paper.

When I built **[ZikFash](https://zikfash.com)** (by ZikFash Technology Limited, RC-9755589), I designed it around one rule: **absorb messy human capture locally in under 20ms, never lose a write on network drop, and normalize asynchronously.**

## The Architecture

- **Frontend (Offline Boundary):** Blazor WebAssembly PWA (wrapped as an Android TWA) backed by **IndexedDB** as the primary write store. All mutations commit locally first and enqueue into an outbox.
- **Sync Layer:** When connectivity stabilizes, a background worker replays queued events with exponential backoff against an **ASP.NET Core API** carrying deterministic `Idempotency-Key` headers.
- **Storage:** SQLite WAL / SQL Server with an append-only change log.
- **Integrations:** **Azure Document Intelligence** digitizes legacy handwritten books into reviewable drafts (never overwriting live records silently), and **WhatsApp webhooks** handle fitting and balance reminders.

## Why Idempotent Replay Matters on Flaky 3G

Flaky mobile networks cause dropped TCP responses *after* the server has already committed a row. Without idempotency, retrying a payment or order creates duplicate ledger entries.

Every client mutation generates a deterministic `Idempotency-Key` stored alongside the local outbox entry. The server checks `ProcessedKeys` inside the same database transaction as the ledger insert. If a 3G drop forces a retry, the server finds the existing key and returns the original `200 OK` receipt cleanly with zero duplicates.

## Explicit Order State Machine

Real workshops rarely follow a linear checkout flow. Sometimes cloth is cut before full payment; sometimes measurements change after a first fitting. ZikFash models order states explicitly:

`LocalDraft -> Synced -> Cutting -> Fitting -> Delivered -> Settled`

With a first-class alteration loop from `Fitting` back to `Cutting`, and post-delivery balance tracking on the ledger.

## Trade-offs

- **Eventual consistency over CRDTs:** Small 1 to 3 person workshops rarely edit the exact same client record on two phones at the exact same second. Idempotent replay plus last-write-wins with an append-only audit trail saved months of CRDT complexity while keeping every change recoverable.
- **Human glance-check on OCR:** Handwritten tailor notebooks mix English, Yoruba, and fractions. OCR outputs land in a forgiving review card instead of mutating client measurements silently.

Full architecture diagrams and system write-up: [INTITECH case study: ZikFash](https://intitech.dev/work/zikfash.html) | Live app: [zikfash.com](https://zikfash.com)
