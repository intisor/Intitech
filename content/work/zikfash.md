---
slug: zikfash
title: ZikFash
seoTitle: ZikFash · Offline-First Tailoring Operations · INTITECH
description: Offline-first C#/.NET and Blazor PWA for bespoke tailoring workshops: local write queue, idempotent cloud sync, Azure OCR digitization, and 2D anatomical cut-sheet rig.
headline: Paper measurement books replaced by an offline-first .NET sync engine.
lede: Tailors cling to battered notebooks because paper never blocks a save on flaky 3G or rejects messy reality. ZikFash separates local capture from server structure using an idempotent outbox, Azure Document Intelligence OCR, and a proportional 2D measurement rig.
constraints:
  - spotty 3G mobile data
  - noisy tailoring workshops
  - messy handwritten notes
  - zero lost fittings
role: Founder & Full-Stack Engineer
surface: Web PWA & Android TWA
data: IndexedDB · SQLite WAL · ASP.NET Core
statusLabel: Live
statusClass: live
statusNote: "[zikfash.com ↗](https://zikfash.com)"
ogImage: work-zikfash.png
prevSlug: lendloop
prevTitle: LendLoop
nextSlug: viidii
nextTitle: VIIDII
---

## 01 / Reality

In Nigerian bespoke tailoring workshops, every client's measurements, fabric notes, and deposit balances live in a battered exercise book. Standard SaaS forms fail on day one: when mobile data drops mid-fitting or a tailor writes *"Waist 34 (tight, starting gym Monday)"*, a rigid REST API throws a red validation error or spins until timeout. The tailor closes the app and goes straight back to paper.

ZikFash was engineered around one rule: **absorb messy human capture locally in under 20ms, never lose a write on network drop, and normalize asynchronously.**

## 02 / System Architecture

The client runs as an offline-first **Blazor WebAssembly PWA** (wrapped as an Android TWA) backed by **IndexedDB** as the primary write store. All mutations commit locally first and enqueue into an outbox. When connectivity stabilizes, the sync worker replays queued events against the **ASP.NET Core API** with deterministic idempotency keys, persisting into **SQLite WAL / SQL Server**, while **Azure Document Intelligence** digitizes legacy handwritten books and **WhatsApp webhooks** handle client follow-ups.

<figure class="figure">
<svg viewBox="0 0 640 260" role="img" aria-label="ZikFash System Architecture: Blazor WASM PWA with IndexedDB Outbox syncing to ASP.NET Core API, SQLite WAL / SQL Server, Azure Document Intelligence OCR, and WhatsApp Webhooks.">
  <defs>
    <marker id="zf-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--ink)"/>
    </marker>
    <marker id="zf-arr-acc" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)"/>
    </marker>
  </defs>

  <!-- Offline Trust Boundary -->
  <rect x="14" y="18" width="206" height="224" rx="6" fill="none" stroke="var(--accent)" stroke-width="1.2" stroke-dasharray="4 3"/>
  <text x="24" y="34" fill="var(--accent)" font-family="ui-monospace, monospace" font-size="9" font-weight="600">DEVICE (OFFLINE-FIRST BOUNDARY)</text>

  <rect x="28" y="48" width="178" height="48" rx="4" fill="var(--surface, #fff)" stroke="var(--ink)" stroke-width="1.2"/>
  <text x="117" y="68" text-anchor="middle" fill="var(--ink)" font-family="ui-monospace, monospace" font-size="10.5" font-weight="600">Blazor WASM PWA</text>
  <text x="117" y="83" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8.5">2D Smart Tape Rig + Order UI</text>

  <rect x="28" y="114" width="178" height="48" rx="4" fill="var(--surface, #fff)" stroke="var(--ink)" stroke-width="1.2"/>
  <text x="117" y="134" text-anchor="middle" fill="var(--ink)" font-family="ui-monospace, monospace" font-size="10.5" font-weight="600">IndexedDB Outbox</text>
  <text x="117" y="149" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8.5">Local Drafts + Idempotency Keys</text>

  <rect x="28" y="180" width="178" height="46" rx="4" fill="var(--surface, #fff)" stroke="var(--rule-strong)" stroke-width="1"/>
  <text x="117" y="199" text-anchor="middle" fill="var(--ink)" font-family="ui-monospace, monospace" font-size="10">Sync Worker</text>
  <text x="117" y="214" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8.5">Exponential Backoff Replay</text>

  <path d="M117 96 L117 112" stroke="var(--ink)" stroke-width="1.2" marker-end="url(#zf-arr)"/>
  <path d="M117 162 L117 178" stroke="var(--ink)" stroke-width="1.2" marker-end="url(#zf-arr)"/>

  <!-- Backend Core -->
  <rect x="256" y="48" width="166" height="96" rx="4" fill="var(--surface, #fff)" stroke="var(--ink)" stroke-width="1.4"/>
  <text x="339" y="72" text-anchor="middle" fill="var(--ink)" font-family="ui-monospace, monospace" font-size="11" font-weight="600">ASP.NET Core API</text>
  <text x="339" y="90" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8.5">Idempotency Middleware</text>
  <text x="339" y="105" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8.5">Order Ledger &amp; Conflict Rules</text>
  <text x="339" y="120" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8.5">Append-Only Change Log</text>

  <rect x="256" y="176" width="166" height="50" rx="4" fill="var(--surface, #fff)" stroke="var(--ink)" stroke-width="1.2"/>
  <text x="339" y="197" text-anchor="middle" fill="var(--ink)" font-family="ui-monospace, monospace" font-size="10.5" font-weight="600">SQLite WAL / SQL Server</text>
  <text x="339" y="213" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8.5">Clients · Measurements · Ledger</text>

  <path d="M206 203 L236 203 L236 96 L254 96" fill="none" stroke="var(--accent)" stroke-width="1.3" marker-end="url(#zf-arr-acc)"/>
  <text x="231" y="150" fill="var(--accent)" font-family="ui-monospace, monospace" font-size="8" transform="rotate(-90 231 150)">HTTPS + Key</text>

  <path d="M339 144 L339 174" stroke="var(--ink)" stroke-width="1.2" marker-end="url(#zf-arr)"/>

  <!-- External Services -->
  <rect x="458" y="48" width="168" height="60" rx="4" fill="var(--surface, #fff)" stroke="var(--rule-strong)" stroke-width="1.1"/>
  <text x="542" y="72" text-anchor="middle" fill="var(--ink)" font-family="ui-monospace, monospace" font-size="10" font-weight="600">Azure Doc Intelligence</text>
  <text x="542" y="88" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8.5">Handwritten Sheet OCR</text>
  <text x="542" y="100" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8.5">500+ records/mo pipeline</text>

  <rect x="458" y="136" width="168" height="60" rx="4" fill="var(--surface, #fff)" stroke="var(--rule-strong)" stroke-width="1.1"/>
  <text x="542" y="160" text-anchor="middle" fill="var(--ink)" font-family="ui-monospace, monospace" font-size="10" font-weight="600">WhatsApp Webhooks</text>
  <text x="542" y="176" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8.5">Fitting &amp; Balance Reminders</text>
  <text x="542" y="188" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8.5">Client Receipt Dispatch</text>

  <path d="M422 78 L456 78" stroke="var(--ink)" stroke-width="1.1" marker-end="url(#zf-arr)"/>
  <path d="M422 126 L442 126 L442 166 L456 166" fill="none" stroke="var(--ink)" stroke-width="1.1" marker-end="url(#zf-arr)"/>
</svg>
<figcaption>Fig. 01 — ZikFash offline-first architecture: local IndexedDB write boundary, idempotent ASP.NET Core sync API, and OCR/WhatsApp integrations.</figcaption>
</figure>

## 03 / Write Path & Idempotent Replay

Flaky 3G causes dropped TCP responses *after* the server has already committed a row. Without idempotency, retrying a payment or order creates duplicate ledger entries. Every client mutation generates a deterministic `Idempotency-Key` stored alongside the local outbox entry. The server checks `ProcessedKeys` inside the same database transaction as the ledger insert—so duplicate replays return the original `200 OK` receipt cleanly.

<figure class="figure">
<svg viewBox="0 0 640 225" role="img" aria-label="Sequence diagram showing local IndexedDB commit, dropped 3G response, idempotent retry, and deduplicated server commit.">
  <defs>
    <marker id="zseq-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--ink)"/>
    </marker>
    <marker id="zseq-acc" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)"/>
    </marker>
  </defs>

  <!-- Actors -->
  <rect x="24" y="14" width="110" height="28" rx="4" fill="var(--surface, #fff)" stroke="var(--ink)" stroke-width="1.2"/>
  <text x="79" y="32" text-anchor="middle" fill="var(--ink)" font-family="ui-monospace, monospace" font-size="10" font-weight="600">Tailor UI</text>

  <rect x="190" y="14" width="120" height="28" rx="4" fill="var(--surface, #fff)" stroke="var(--ink)" stroke-width="1.2"/>
  <text x="250" y="32" text-anchor="middle" fill="var(--ink)" font-family="ui-monospace, monospace" font-size="10" font-weight="600">IndexedDB Outbox</text>

  <rect x="370" y="14" width="110" height="28" rx="4" fill="var(--surface, #fff)" stroke="var(--ink)" stroke-width="1.2"/>
  <text x="425" y="32" text-anchor="middle" fill="var(--ink)" font-family="ui-monospace, monospace" font-size="10" font-weight="600">.NET Sync API</text>

  <rect x="524" y="14" width="96" height="28" rx="4" fill="var(--surface, #fff)" stroke="var(--ink)" stroke-width="1.2"/>
  <text x="572" y="32" text-anchor="middle" fill="var(--ink)" font-family="ui-monospace, monospace" font-size="10" font-weight="600">SQL Ledger</text>

  <!-- Lifelines -->
  <line x1="79" y1="42" x2="79" y2="212" stroke="var(--rule)" stroke-dasharray="3 3"/>
  <line x1="250" y1="42" x2="250" y2="212" stroke="var(--rule)" stroke-dasharray="3 3"/>
  <line x1="425" y1="42" x2="425" y2="212" stroke="var(--rule)" stroke-dasharray="3 3"/>
  <line x1="572" y1="42" x2="572" y2="212" stroke="var(--rule)" stroke-dasharray="3 3"/>

  <!-- Step 1 -->
  <line x1="79" y1="68" x2="246" y2="68" stroke="var(--ink)" stroke-width="1.2" marker-end="url(#zseq-arr)"/>
  <text x="162" y="62" text-anchor="middle" fill="var(--ink)" font-family="ui-monospace, monospace" font-size="8.5">1. Save draft (key=k1) [&lt;20ms]</text>

  <!-- Step 2 -->
  <line x1="250" y1="98" x2="421" y2="98" stroke="var(--ink)" stroke-width="1.2" marker-end="url(#zseq-arr)"/>
  <text x="335" y="92" text-anchor="middle" fill="var(--ink)" font-family="ui-monospace, monospace" font-size="8.5">2. POST /sync (Idempotency-Key: k1)</text>

  <!-- Step 3 -->
  <line x1="425" y1="122" x2="568" y2="122" stroke="var(--ink)" stroke-width="1.2" marker-end="url(#zseq-arr)"/>
  <text x="497" y="116" text-anchor="middle" fill="var(--ink)" font-family="ui-monospace, monospace" font-size="8.5">3. TX: insert key + row</text>

  <!-- Dropped response -->
  <line x1="425" y1="146" x2="320" y2="146" stroke="var(--accent)" stroke-width="1.2" stroke-dasharray="3 2"/>
  <text x="372" y="139" text-anchor="middle" fill="var(--accent)" font-family="ui-monospace, monospace" font-size="8.5" font-weight="600">✕ 3G drop (response lost)</text>

  <!-- Step 4 Retry -->
  <line x1="250" y1="174" x2="421" y2="174" stroke="var(--accent)" stroke-width="1.2" marker-end="url(#zseq-acc)"/>
  <text x="335" y="168" text-anchor="middle" fill="var(--accent)" font-family="ui-monospace, monospace" font-size="8.5">4. Retry POST /sync (Key: k1)</text>

  <!-- Step 5 Dedupe -->
  <line x1="425" y1="198" x2="254" y2="198" stroke="var(--ink)" stroke-width="1.2" marker-end="url(#zseq-arr)"/>
  <text x="339" y="192" text-anchor="middle" fill="var(--ink)" font-family="ui-monospace, monospace" font-size="8.5">5. Key k1 exists → 200 OK (0 dupes)</text>
</svg>
<figcaption>Fig. 02 — Idempotent replay sequence: dropped 3G responses retry safely without duplicating orders or ledger payments.</figcaption>
</figure>

## 04 / Domain State Machine

Tailors rarely follow a linear checkout flow. Sometimes a cloth is cut before full payment; sometimes measurements are updated after a first fitting. ZikFash models order states explicitly so partial drafts are always valid first-class citizens.

<figure class="figure">
<svg viewBox="0 0 640 130" role="img" aria-label="Order state machine: LocalDraft to Synced to Cutting to Fitting to Delivered to Settled, with reversible adjustment loop.">
  <defs>
    <marker id="zst-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--ink)"/>
    </marker>
    <marker id="zst-acc" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)"/>
    </marker>
  </defs>

  <rect x="14" y="42" width="90" height="36" rx="18" fill="var(--surface, #fff)" stroke="var(--accent)" stroke-width="1.4"/>
  <text x="59" y="64" text-anchor="middle" fill="var(--accent)" font-family="ui-monospace, monospace" font-size="9.5" font-weight="600">LocalDraft</text>

  <rect x="128" y="42" width="84" height="36" rx="18" fill="var(--surface, #fff)" stroke="var(--ink)" stroke-width="1.2"/>
  <text x="170" y="64" text-anchor="middle" fill="var(--ink)" font-family="ui-monospace, monospace" font-size="9.5">Synced</text>

  <rect x="236" y="42" width="84" height="36" rx="18" fill="var(--surface, #fff)" stroke="var(--ink)" stroke-width="1.2"/>
  <text x="278" y="64" text-anchor="middle" fill="var(--ink)" font-family="ui-monospace, monospace" font-size="9.5">Cutting</text>

  <rect x="344" y="42" width="84" height="36" rx="18" fill="var(--surface, #fff)" stroke="var(--ink)" stroke-width="1.2"/>
  <text x="386" y="64" text-anchor="middle" fill="var(--ink)" font-family="ui-monospace, monospace" font-size="9.5">Fitting</text>

  <rect x="452" y="42" width="86" height="36" rx="18" fill="var(--surface, #fff)" stroke="var(--ink)" stroke-width="1.2"/>
  <text x="495" y="64" text-anchor="middle" fill="var(--ink)" font-family="ui-monospace, monospace" font-size="9.5">Delivered</text>

  <rect x="556" y="42" width="72" height="36" rx="18" fill="var(--surface, #fff)" stroke="var(--ink)" stroke-width="1.6"/>
  <text x="592" y="64" text-anchor="middle" fill="var(--ink)" font-family="ui-monospace, monospace" font-size="9.5" font-weight="600">Settled</text>

  <line x1="104" y1="60" x2="125" y2="60" stroke="var(--ink)" stroke-width="1.2" marker-end="url(#zst-arr)"/>
  <line x1="212" y1="60" x2="233" y2="60" stroke="var(--ink)" stroke-width="1.2" marker-end="url(#zst-arr)"/>
  <line x1="320" y1="60" x2="341" y2="60" stroke="var(--ink)" stroke-width="1.2" marker-end="url(#zst-arr)"/>
  <line x1="428" y1="60" x2="449" y2="60" stroke="var(--ink)" stroke-width="1.2" marker-end="url(#zst-arr)"/>
  <line x1="538" y1="60" x2="553" y2="60" stroke="var(--ink)" stroke-width="1.2" marker-end="url(#zst-arr)"/>

  <!-- Adjustment loop -->
  <path d="M386 78 C386 112, 278 112, 278 81" fill="none" stroke="var(--accent)" stroke-width="1.1" stroke-dasharray="3 2" marker-end="url(#zst-acc)"/>
  <text x="332" y="114" text-anchor="middle" fill="var(--accent)" font-family="ui-monospace, monospace" font-size="8.5">alteration / re-measure</text>

  <!-- Partial credit note -->
  <path d="M495 42 C495 14, 592 14, 592 39" fill="none" stroke="var(--rule-strong)" stroke-width="1" stroke-dasharray="2 2"/>
  <text x="544" y="16" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">balance tracked on ledger</text>
</svg>
<figcaption>Fig. 03 — Explicit order state machine supporting offline LocalDraft ingestion, fitting alteration loops, and post-delivery debt settlement.</figcaption>
</figure>

## 05 / Evidence

| Property | State | Basis |
| :--- | :--- | :--- |
| Offline-first IndexedDB outbox + replay | Implemented | Live PWA at `zikfash.com` |
| 2D anatomical measurement rig (18+ landmarks) | Implemented | SVG coordinate mapping UI |
| Azure Document Intelligence OCR pipeline | Implemented | Handwritten sheet ingestion |
| WhatsApp order & follow-up webhooks | Implemented | Production workshop flow |
| Multi-device CRDT merge | <span class="target">Target</span> | Uses timestamp LWW + audit log |

## 06 / Limits & Trade-offs

- **Eventual consistency over CRDTs:** Small 1–3 person workshops rarely edit the exact same client record on two phones simultaneously. Using idempotent replay + last-write-wins with an append-only audit trail saved months of CRDT complexity while keeping every change recoverable.
- **Handwritten OCR still requires human glance-check:** Handwritten tailor notebooks mix English, Yoruba, and fractions. OCR outputs land in a forgiving review card rather than silently overwriting live client records.

## 07 / Links

- Live app: [app.zikfash.com ↗](https://app.zikfash.com)
- Live product: [zikfash.com ↗](https://zikfash.com)
- Product walkthrough: [ZikFash product page](../zikfash/index.html)
