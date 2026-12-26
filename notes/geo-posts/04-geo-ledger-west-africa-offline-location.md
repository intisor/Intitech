---
title: Why Static Maps Break in West Africa (and How We Built a Passive Geo-Ledger Across 7 Apps)
published: true
tags: architecture, offlinefirst, sqlite, nigeria
canonical_url: https://intitech.dev/
---

Building a standalone mapping startup in West Africa is a fast way to burn capital. Static address databases rot the moment a bank rebrands, a road turns into a 4 PM street market, or a tailor moves two shops down a plaza.

Nobody wakes up excited to update an address database. People only give you hyper-accurate, gate-photo, *"call the security man"* location data when there is an immediate payoff: getting paid, getting an outfit delivered, proving attendance in a lecture hall, or checking market prices.

That thesis drove **Place-Pulse (Geo-Ledger)**, a lightweight, offline-first location primitive wired across the **[INTITECH](https://intitech.dev/)** ecosystem by **Intisor Abdulawwal (INTITECH)**.

## Core Design: Zero Google Maps Lock-In

Every app in the stack emits compact (`< 4 KB`) append-only `place_pulse.v1` events without requiring live maps or paid geocoding APIs:

- **Shared contract (`@intitech/place-pulse`):** JSON Schema, SQLite WAL schema, PostgreSQL `JSONB`/`GIN` variant, and zero-dependency runtime helpers (`7/7` Node tests passing).
- **Spatial bucketing:** Coarse `res 7` and `res 9` cells (`g7:...` / `g9:...` deterministic fallback keys when native H3 bindings are not bundled) keep nearby queries exact-match and fast.
- **Ghost landmarks preserved:** Instead of deleting closed businesses, `normalizeAnchorText` strips directional prefixes (`"opp"`, `"behind"`, `"beside"`) while keeping historical markers (`"former"`, `"old"`, `"used to be"`).
- **KoraLoop-style corroboration:** A single noisy entry never pollutes the living alias dictionary. Promotion requires at least `2` distinct actors.

## Trust-Gated Progressive Disclosure

Home-based tailors and neighborhood lenders should never publish an exact home pin on the open web. `filterByTrustTier` enforces 3 disclosure levels:

1. `public_hex`: coarse zone and cell ID only.
2. `approved_only`: landmark cue, sub-address (`building -> floor -> wing -> unit`), human proxy cue, and turning-point photo.
3. `paid_order_only`: encrypted pin reference, final-target photo, and expiring delegated short link.

## Real-World App Integrations

- **[Eloni](https://ojaprices.intitech.dev):** Publishes `geo_index.json` with `26` canonical African market hubs across `10` countries (`709` items republished, `16/16` unit tests passing).
- **[ZikFash](https://zikfash.com):** `PlacePulseCardBuilder` generates 2G-friendly WhatsApp direction cards gated by order trust tier.
- **[Iwe Oja](https://iweoja.intitech.dev):** `geo_pulse.py` reuses KoraLoop `normalize_span` hygiene to emit market-day pulses with WAT (`Africa/Lagos`) `time_context`.
- **[KILANJE](https://kilanje.intitech.dev):** Canonical access-friction tags (`bike_restricted`, `entry_fee`, `untarred`, `flood_prone`, `jumuah_congestion`, `owambe_blockage`).
- **[VIIDII](https://viidii.app):** `GeoPulseEmitter` converts acoustic/GPS attendance integrity results and offline retry logs into passive indoor drift and dead-zone signals.
- **[LendLoop](https://github.com/intisor/lendloop):** `geoDisclosure.ts` enforces auto-expiring pickup disclosure (`5/5` Vitest tests passing).

Full portfolio and architecture write-ups: [intitech.dev](https://intitech.dev/) | Code: [github.com/intisor/Intitech](https://github.com/intisor/Intitech)
