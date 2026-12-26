---
title: Why naive food-price scrapers lie by 30-51% (and how Eloni separates wholesale from online retail)
published: true
tags: python, dataengineering, opendata, architecture
canonical_url: https://intitech.dev/work/eloni.html
---

Apps serving Nigerian food commerce keep hitting the same hidden data bug: if you scrape an online supermarket or classifieds listing and average it with wholesale market prices, you pollute trader sanity checks with **+30% to 51% markup skew**. Worse, public data sources change HTML markup or time out unpredictably.

I built **[Eloni](https://ojaprices.intitech.dev)** (formerly `oja-prices`) as a standalone, zero-dependency Python stdlib price feed so downstream apps like **[Iwe Oja](https://iweoja.intitech.dev)** (trader voice ledger) and **[KILANJE](https://kilanje.intitech.dev)** (household meal budget app) consume one clean, versioned snapshot without each app reinventing scrapers.

## Fault-Isolated Architecture

Eloni runs purely on the **Python standard library** via scheduled GitHub Actions cron:

1. **Source adapters (`sources.py`):** Open-market baselines (WFP/HDX, FEWS NET FDW, NCX wholesale) and optional retail snapshots (IQR-trimmed Jiji listings, Melcom Ghana HTML). Each adapter runs in its own fault-isolation boundary: if one site goes down or changes layout, it logs `[warn]` and the rest of the snapshot still finishes cleanly.
2. **Unit normalization (`units.py`) & SQLite store (`db.py`):** Normalized rows land in `oja_prices.db`.
3. **Static CDN publishing (`publish_static.py`):** Publishes `prices_snapshot.json`, `nonfood.json`, per-country bundles (`nga.json`, `gha.json`, `ken.json`, etc.), and a static overview page directly to Cloudflare Pages.

## Strict Channel Separation (`app_routing`)

Every published commodity row explicitly carries routing flags so downstream apps cannot accidentally blend incompatible channels:

- `trader_ledger_sanity_eligible: true` — verified open-market baselines only (WFP/HDX, FEWS NET FDW, NCX wholesale). Used by Iwe Oja to flag suspiciously wrong voice-transcribed prices.
- `household_budget_eligible: true` — open-market retail plus **IQR-trimmed** online grocery/classifieds listings. Used by KILANJE for realistic household grocery budgets.

## Why Static CDN Snapshots Over a Live Query API

Publishing versioned JSON over Cloudflare Pages costs $0, handles arbitrary traffic spikes, and never wakes a cold database. The trade-off is scheduled freshness rather than per-minute ticks, which matches actual agricultural commodity movement.

Full architecture diagram and write-up: [INTITECH case study: Eloni](https://intitech.dev/work/eloni.html) | Live feed: [ojaprices.intitech.dev](https://ojaprices.intitech.dev) | Source: [github.com/intisor/oja-prices](https://github.com/intisor/oja-prices)
