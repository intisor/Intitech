# `@intitech/place-pulse`

Shared zero-dependency **Geo-Ledger ("Place-Pulse")** contract, validation, progressive disclosure, alias clustering, and dead-zone health helpers for the INTITECH ecosystem.

See the full architectural blueprint: [geo-ledger-architecture.md](../../notes/geo-ledger-architecture.md).

## Contents
- `schema/place_pulse.v1.schema.json` — Canonical JSON Schema (`place_pulse.v1`, `< 4 KB` payload)
- `sql/001_geo_ledger.sqlite.sql` — Append-only SQLite WAL schema (`place_pulses`, `h3_aliases`, `delegated_address_grants`, `h3_cell_health`)
- `sql/001_geo_ledger.postgres.sql` — PostgreSQL variant (`JSONB`, `GIN`, `BYTEA`, `BIGINT`)
- `src/index.mjs` — Zero-dependency runtime helpers (anchor normalization, ghost-landmark detection, progressive disclosure, WhatsApp direction card, alias aggregation, cell health, anti-spoofing scoring)
- `test/place-pulse.test.mjs` — Node built-in test suite

## Run Tests
```bash
node --test test/place-pulse.test.mjs
```
