---
slug: eloni
title: Eloni
seoTitle: Eloni · Open African Food & Commodity Price Feed · INTITECH
description: Standalone zero-dependency Python price-intelligence feed (formerly oja-prices) pulling WFP/HDX, FEWS NET, NCX, and IQR-trimmed retail snapshots with strict channel separation for Iwe Oja and Kilanje.
headline: Fault-isolated African commodity pricing without blending online markups into market truth.
lede: Market-ledger apps and household budget apps cannot safely share one naive price average—online retail carries +30% to 51% markups over open-market wholesale. Eloni (formerly oja-prices) is a standalone Python stdlib pipeline that publishes clean, channel-separated price snapshots over static CDN JSON.
constraints:
  - zero third-party Python deps
  - flaky external sources
  - +30% to 51% online markup skew
  - free CDN-first hosting
role: Creator & Backend/Data Engineer
surface: Python Pipeline · Static JSON API
data: SQLite · JSON Snapshots · GitHub Actions
statusLabel: Live
statusClass: live
statusNote: "[ojaprices.intitech.dev ↗](https://ojaprices.intitech.dev)"
ogImage: work.png
prevSlug: iwe-oja
prevTitle: Iwe Oja
nextSlug: amsa
nextTitle: AMSA Reporting
---

## 01 / Reality

Apps serving Nigerian food commerce hit the same hidden data bug: if you scrape an online supermarket or classifieds listing and average it with wholesale market prices, you pollute trader sanity checks with **+30% to 51% markup skew**. Worse, most public data sources change HTML markup or time out unpredictably.

Eloni exists as a **standalone, reusable price layer** so downstream apps (**Iwe Oja**, **Kilanje**, and future tools) consume one versioned, fault-isolated snapshot (`output/prices_snapshot.json`) without each app reinventing scrapers.

## 02 / System Architecture

Eloni runs purely on the **Python standard library** via scheduled **GitHub Actions** cron. Each source adapter (`sources.py`) executes inside its own fault-isolation boundary: if one site goes down or changes layout, it logs `[warn]` and the snapshot still completes cleanly. Normalized records land in **SQLite** (`db.py`) and publish as static JSON + HTML (`publish_static.py`) to Cloudflare Pages (`ojaprices.intitech.dev`).

<figure class="figure">
<svg viewBox="0 0 640 220" role="img" aria-label="Eloni System Architecture: Open-data and retail sources entering fault-isolated Python adapters, unit normalizer, SQLite store, channel-routing splitter, and static CDN JSON consumed by Iwe Oja and Kilanje.">
  <defs>
    <marker id="el-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--ink)"/>
    </marker>
    <marker id="el-acc" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)"/>
    </marker>
  </defs>

  <rect x="12" y="20" width="136" height="76" rx="4" fill="var(--surface, #fff)" stroke="var(--ink)" stroke-width="1.2"/>
  <text x="80" y="42" text-anchor="middle" fill="var(--ink)" font-family="ui-monospace, monospace" font-size="9.5" font-weight="600">Open-Market Sources</text>
  <text x="80" y="59" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">WFP / HDX</text>
  <text x="80" y="72" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">FEWS NET FDW</text>
  <text x="80" y="85" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">NCX Wholesale</text>

  <rect x="12" y="122" width="136" height="76" rx="4" fill="var(--surface, #fff)" stroke="var(--rule-strong)" stroke-width="1.1"/>
  <text x="80" y="144" text-anchor="middle" fill="var(--ink)" font-family="ui-monospace, monospace" font-size="9.5" font-weight="600">Retail Snapshots</text>
  <text x="80" y="161" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">Jiji (IQR-trimmed)</text>
  <text x="80" y="174" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">Melcom Ghana HTML</text>
  <text x="80" y="187" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">Optional flags</text>

  <rect x="180" y="46" width="144" height="128" rx="4" fill="var(--surface, #fff)" stroke="var(--ink)" stroke-width="1.4"/>
  <text x="252" y="70" text-anchor="middle" fill="var(--ink)" font-family="ui-monospace, monospace" font-size="10" font-weight="600">build_snapshot.py</text>
  <line x1="194" y1="80" x2="310" y2="80" stroke="var(--rule)"/>
  <text x="252" y="99" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">Fault-isolated adapters</text>
  <text x="252" y="116" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">units.py normalization</text>
  <text x="252" y="133" text-anchor="middle" fill="var(--accent)" font-family="ui-monospace, monospace" font-size="8.5" font-weight="600">app_routing tagger</text>
  <text x="252" y="152" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">Python stdlib only</text>

  <rect x="354" y="64" width="110" height="92" rx="4" fill="var(--surface, #fff)" stroke="var(--ink)" stroke-width="1.2"/>
  <text x="409" y="94" text-anchor="middle" fill="var(--ink)" font-family="ui-monospace, monospace" font-size="9.5" font-weight="600">SQLite + JSON</text>
  <text x="409" y="112" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">oja_prices.db</text>
  <text x="409" y="128" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">prices_snapshot</text>
  <text x="409" y="140" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">.json (CDN)</text>

  <rect x="494" y="34" width="134" height="62" rx="4" fill="var(--surface, #fff)" stroke="var(--accent)" stroke-width="1.3"/>
  <text x="561" y="56" text-anchor="middle" fill="var(--accent)" font-family="ui-monospace, monospace" font-size="9.5" font-weight="600">Iwe Oja</text>
  <text x="561" y="72" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">trader_ledger_sanity</text>
  <text x="561" y="84" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">Open-market only</text>

  <rect x="494" y="124" width="134" height="62" rx="4" fill="var(--surface, #fff)" stroke="var(--ink)" stroke-width="1.2"/>
  <text x="561" y="146" text-anchor="middle" fill="var(--ink)" font-family="ui-monospace, monospace" font-size="9.5" font-weight="600">Kilanje</text>
  <text x="561" y="162" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">household_budget</text>
  <text x="561" y="174" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">Retail + market mix</text>

  <path d="M148 58 L177 88" stroke="var(--ink)" stroke-width="1.2" marker-end="url(#el-arr)"/>
  <path d="M148 160 L177 132" stroke="var(--rule-strong)" stroke-width="1.1" marker-end="url(#el-arr)"/>
  <line x1="324" y1="110" x2="351" y2="110" stroke="var(--ink)" stroke-width="1.2" marker-end="url(#el-arr)"/>
  <path d="M464 95 L491 65" stroke="var(--accent)" stroke-width="1.2" marker-end="url(#el-acc)"/>
  <path d="M464 125 L491 155" stroke="var(--ink)" stroke-width="1.1" marker-end="url(#el-arr)"/>
</svg>
<figcaption>Fig. 01 — Eloni standalone architecture: fault-isolated Python stdlib ingestion, strict channel separation, and static CDN snapshot publishing.</figcaption>
</figure>

## 03 / Channel Separation & IQR Outlier Guard

Every published commodity row explicitly carries `app_routing` flags so downstream apps cannot accidentally mix incompatible pricing channels:

- **`trader_ledger_sanity_eligible: true`** — Only verified open-market baselines (`WFP/HDX`, `FEWS NET FDW`, `NCX` wholesale). Used by **Iwe Oja** to flag suspiciously wrong voice-transcribed prices.
- **`household_budget_eligible: true`** — Retail open-market plus **IQR-trimmed** classifieds/online grocery listings (`Jiji`, `Melcom Ghana`). Used by **Kilanje** for realistic grocery estimates.

## 04 / Evidence

| Property | State | Basis |
| :--- | :--- | :--- |
| Zero-dependency Python stdlib pipeline | Implemented | `build_snapshot.py`, `sources.py`, `units.py` |
| Strict `app_routing` channel separation | Implemented | `trader_ledger` vs `household_budget` flags |
| Fault-isolated per-source ingestion | Implemented | `[warn]` isolation, snapshot never aborts |
| Live static feed deployment | Live | `ojaprices.intitech.dev` (Cloudflare Pages) |
| Offline unit test suite | Implemented | `test_oja_prices.py` |

## 05 / Limits & Trade-offs

- **Static CDN snapshots over a live query server:** Publishing weekly versioned JSON over Cloudflare Pages costs $0, handles arbitrary traffic spikes, and never wakes a cold database. The trade-off is weekly/scheduled freshness rather than per-minute ticks—which matches actual agricultural commodity movement.

## 06 / Links

- Live feed: [ojaprices.intitech.dev ↗](https://ojaprices.intitech.dev)
- Source repository: [github.com/intisor/oja-prices ↗](https://github.com/intisor/oja-prices)
