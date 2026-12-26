# GEO-LEDGER ("Place-Pulse"): Passive Location Intelligence Across the INTITECH Ecosystem

Date: 2026-12-26  
Status: Architectural Blueprint (Grounded in Workspace & GitHub Audits)  
Core Thesis: **Ground-truth location in West Africa is a byproduct of commerce and daily utility, not a standalone product.**

---

## Deliverable 1: Full Ecosystem Audit

### 1.1 Active Products, Apps & Prototypes (`C:\Users\HomePC\Desktop\Coded`)

Every entry below was inspected directly in the workspace and mapped to the **15 blind spots** even AfriHex missed.

| Repo / Folder | Stack | Existing Real-World User Action | Blind Spots Uniquely Solved / Harvested |
| :--- | :--- | :--- | :--- |
| **`Zikfash`** / **`ZikFash-Website`** | `.NET`, Blazor WASM PWA, Supabase, IndexedDB outbox (`Services/BackgroundSyncService.cs`), Azure Doc Intelligence OCR | Tailors capture fittings, upload notebook photos, share pickup/order receipts on WhatsApp (`zikfash.com`) | **#3** Last 50m (plaza/floor/shop), **#5** 2G direction card, **#7** Trust-gated home-workshop pin, **#13** "At the shop right now" toggle, **#14** 2-photo breadcrumb (turning point + shopfront), **#15** Delegated WhatsApp drop-pin |
| **`VIIDII`** / **`viidii-website`** | `.NET 10`, SignalR, WebRTC audio (<50 kbps), PostgreSQL, EF Core | Students & lecturers check in to physical lecture halls and hybrid classes (`viidii.app`) | **#1** Time-dependent hall occupancy, **#5** Dead-zone sync retry logs, **#10** Budget-phone indoor GPS drift (acoustic beacon + geofence + BSSID), **#11** Scheduled Jumu'ah / lecture congestion |
| **`iwe-oja`** | FastAPI (`server/app/aliases.py`), offline PWA, append-only SQLite, `Tok234` voice parsing | Market traders speak sales, restocks, and *gbese* debts in English/Pidgin/Yoruba (`iweoja.intitech.dev`) | **#1** Market-day & hour heatmaps, **#2** Voice-note landmarks, **#4** Human proxy (adjacent POS/vulcanizer), **#6** Ghost/market aliases (*Oja Oba* vs *Oba Adesida*), **#9** Waybill / motor park restock sources, **#10** Market roof GPS drift |
| **`oja-prices` (`Eloni`)** | Zero-dep Python stdlib, SQLite (`db.py#L18-L35`), Cloudflare Pages static JSON (`ojaprices.intitech.dev`) | Weekly fault-isolated commodity prices across 10 African countries (`709` items) | **#1** Time-series market price + day-of-week truth, **#6** Canonical market-to-H3 spatial index (`h3_res7` / `h3_res9`), **#8** Distance vs price/access friction |
| **`KILANJE`** | `.NET` API (Fly.io `fly.toml`), React landing, Android APK (`kilanje.intitech.dev`) | Households track pantry, plan meals, compare nearby market prices | **#1** When households shop, **#8** Real travel/transport friction tags (`bike_restricted`, `untarred`, `flood_prone`), **#15** Delegated market-run drop-off |
| **`KoraLoop`** | Python, SQLite WAL (`koraloop/migrations/001_init.sql`), NDPA `consent_events`, monotonic clocks | Records human edits to AI outputs as append-only `alias_updates` | **Reusable Engine:** Exact append-only invariant, NDPA consent trail, and edit-only alias strengthening directly powers **#6** Ghost Landmarks |
| **`ConTech` (`SitePulse MEP`)** | `.NET`, SQL (`infra/sql/001_init_schema.sql`), ECDSA P-256 receipts (`TelemetrySyncAndVerifyTests.cs`) | Field engineers log site inspections & punch-list photos offline | **#3** Site/Building/Floor/Room hierarchy, **#10** Offline QR/floorplan anchors, **#14** 2-photo visual verification, **Anti-spoofing** signed Presence Certificates |
| **`PoultryGuardV1` (`SmartBrooder`)** | ESP32-S3 N16R8, Flask + `flask_sock`, UDP `:5005`, OpenCV, **VAPID Web Push** (`app.py`) | Monitors farm brooder temperature/vision telemetry & sends push alerts | **#10** Fixed-location hardware heartbeat & farm dead-zone signal, **#13** Real-time "active/offline" presence pulse pattern |
| **`INTImonie` (`owomida`)** | React/TS, `pdfjs-dist` on-device worker, integer kobo (`owomida.intitech.dev`) | Users drop Nigerian bank PDFs (OPay, GTB, UBA) to inspect monthly cashflow | **#6** *Opt-in only* merchant/location tokens extracted locally (zero PDF bytes leave device; e.g., POS terminal town/alias) |
| **`Digitance`** | Web / API | Headless attendance verification engine | Same **#10** anti-spoofing & signed presence certificates as `VIIDII` |
| **`scrooge`** | Node 22+, TS, Playwright, 5 live zero-token Fly.io Sprites connectors | Audits apps for human-fault tolerance (`0/100 KRAMPUS` vs `100/100 NICE`) | **QA Gate:** Verifies every Geo-Ledger drop-pin/card flow survives 3G double-clicks, `"0000"` coercion, and reload drafts |
| **`lendloop`** | Next.js 15, Clerk, Convex RBAC, HMAC-SHA256 n8n webhooks | Neighborhood tool lending & pickup coordination | **#4** Trusted neighbor/proxy pickup, **#7** Trust-gated precision (neighborhood H3 publicly -> exact gate pin only after lender approves!) |
| **`Alify` (`Tazun`)** | `.NET 10`, PKCE OAuth, SQLite WAL, bounded SSE (`tazun.intitech.dev`) | Decoupled lyric filter & audio playback | Minimal geo relevance; **do NOT force** location hooks into Tazun |
| **`OhunIslam` (`VoiceOfIslam`)** | `.NET`, Azure Blob, Docker | Islamic lecture recording & streaming | **#11** Optional mosque/event venue H3 + Jumu'ah schedule tag (*strictly opt-in for event posters*) |
| **`MustaCreates`**, **`StreakIt`**, **`linkscout`**, **`clipboard-ai-worker`**, **`sidepipe`** | React/TS, Chrome MV3, Windows C#/PS, Rust | Story studio, streak engine, LinkedIn CRM, clipboard file worker, local MCP memory bus | No direct geo capture needed; **`sidepipe`** stays local-only, **`StreakIt`** timezone logic mirrors `logical-day` |
| **`AMSA` / `AmsaAPI` / `Tajneed_*`** | `.NET` / web | Association reporting & membership registration | **#11** Event venues, **#10** QR check-in at gatherings |
| **`zannytecture` / `zannytecture-web-api`** | JS/TS | Architecture portfolio & web API | **#3** Building/site pin cards (optional) |
| **`AuditEye`, `CIIVA`, `wetware-core`, `jobforge`, `Wird`, `snappunch`** | Mixed / prototypes | Inspection, vision, bio-computing research, job automation, remembrance, field punch-list | **`snappunch`** reuses `SitePulse` **#3** + **#14** floorplan pins; others stay out of Geo-Ledger scope |

---

### 1.2 Reusable Open-Source Plumbing (`github.com/intisor/*`)

These existing zero-dependency tools directly power the Geo-Ledger without adding new SaaS bills:

| Existing Repo | What It Already Does | Role in Geo-Ledger |
| :--- | :--- | :--- |
| **[`qr-label-sheet`](https://github.com/intisor/qr-label-sheet)** | Print-exact, millimetre-true SVG & A4 PDF QR label sheets written byte-by-byte (zero headless browser) | Prints durable **physical QR anchors** for tailor shops (`ZikFash`), market stalls (`Iwe Oja`), lecture halls (`VIIDII`), and construction zones (`SitePulse`) |
| **[`wa-format`](https://github.com/intisor/wa-format)** | Deterministic zero-dep Markdown → WhatsApp formatter | Formats **2G-friendly WhatsApp Direction Cards** & **Delegated Drop-Pin requests** so bold/links never render broken |
| **[`smallurl`](https://github.com/intisor/smallurl)** (`i.intitech.dev`) | Lightweight URL shortener | Mints **short, trust-gated, expiring delegated links** (`i.intitech.dev/d/<tok>`) for recipients without installing an app |
| **[`logical-day`](https://github.com/intisor/logical-day)** | Zero-dep timezone-aware logical days, grace windows, ISO weekdays, exempt-day bitmasks | Powers **`time_context`** bucketing (WAT, market days, Friday Jumu'ah, Saturday Owambe, estate gate lock hours) |
| **[`wireframe`](https://github.com/intisor/wireframe)** | Fixed **48-byte** telemetry frames with CRC16 & ring buffer (Python stdlib) | Ultra-compact binary encoding for **2G/SMS/BLE/ESP32-S3** location & presence pulses |
| **[`politeness`](https://github.com/intisor/politeness)** | Pure pacing policy: daily caps, working hours, rest windows, duplicate rejection | Prevents **WhatsApp reminder spam** and enforces **client-side pulse throttling** (zero background battery drain) |
| **[`woo-price-index`](https://github.com/intisor/woo-price-index)** | Zero-dep WooCommerce Store API price benchmarker | Optional retail storefront metadata feeder alongside `Eloni` |

---

## Deliverable 2: The Shared `PlacePulse` Event Contract & Geo-Ledger Schema

### 2.1 Architecture Flow

```mermaid
flowchart LR
    Apps["Apps (ZikFash · VIIDII · Iwe Oja · LendLoop · SitePulse)"] --> Outbox["Local Outbox (SQLite WAL / IndexedDB)"]
    Outbox -->|"politeness throttle + retry latency log"| Sync["Cloudflare Worker / .NET Edge Ingest"]
    Sync -->|"Append-only write"| GL["Geo-Ledger (SQLite WAL / PostgreSQL)"]
    GL --> Agg["Alias & Dead-Zone Aggregation Job"]
    Agg --> Read["Read-Only Snapshot / API (H3 k-ring, aliases, friction)"]
    Read --> Eloni["Eloni (ojaprices.intitech.dev)"]
    Read --> Kilanje["KILANJE"]
```

### 2.2 Canonical JSON Event Payload (`place_pulse.v1`)

Keep every payload under **1 KB** (excluding optional compressed photo/audio blob refs). Exact coordinates are **optional** and **never** required to emit a valid pulse.

```json
{
  "schema_version": "place_pulse.v1",
  "pulse_id": "0194f3a2-7b1c-7e80-9a12-4c9b2e1f0a88",
  "idempotency_key": "zikfash:shop_42:2026-12-26:loc_edit_7",
  "source_app": "zikfash",
  "actor_role": "vendor",
  "consent_ref": "ndpa_consent_v1:granted",

  "h3_res7": "8758a4c60ffffff",
  "h3_res9": "8958a4c60b3ffff",

  "raw_anchor_text": "Opp former Skye Bank, 2nd turning after big transformer",
  "normalized_aliases": ["former skye bank", "polaris bank", "big transformer"],
  "nipost_code": null,

  "sub_address": {
    "zone": "Oba Adesida",
    "building": "Adegoke Plaza",
    "floor": "1",
    "wing": "Left",
    "unit": "Shop 14",
    "signboard": "Blue Gate Tailors"
  },
  "human_proxy": {
    "role": "pos_agent",
    "cue": "Ask Mama Titi at the POS umbrella opposite the gate"
  },
  "visual_refs": {
    "turning_point_key": "r2://geo/tp_91a.webp",
    "final_target_key": "r2://geo/ft_91b.webp",
    "voice_clip_key": null
  },

  "verified_pin": {
    "lat": 7.25256,
    "lng": 5.19312,
    "accuracy_m": 18,
    "encrypted": true
  },
  "anchor_method": "qr_scan",
  "integrity": {
    "mock_gps_detected": false,
    "ip_region_match": true,
    "clock_skew_ms": 420
  },

  "time_context": {
    "tz": "Africa/Lagos",
    "logical_day": "2026-12-26",
    "iso_weekday": 6,
    "hour_bucket": 16,
    "event_flags": ["weekend", "market_hours"]
  },
  "friction_tags": ["bike_restricted", "flood_prone"],
  "approach_note": "Approach from Fiwasaye junction, not Post Office",
  "presence_state": "at_shop",
  "trust_tier": "paid_order_only",

  "sync_telemetry": {
    "queued_offline": true,
    "retry_count": 2,
    "offline_duration_ms": 184000
  },
  "occurred_at_utc_ms": 1798297200000,
  "elapsed_realtime_ms": 9421801
}
```

### 2.3 SQLite (WAL) Canonical Schema (Edge / Device / Single-Node)

Follows the exact `KoraLoop` hygiene (`PRAGMA journal_mode = WAL; synchronous = FULL; busy_timeout = 5000; foreign_keys = ON;`):

```sql
-- Immutable append-only raw pulses (never UPDATE or DELETE in place)
CREATE TABLE IF NOT EXISTS place_pulses (
    pulse_id            TEXT    PRIMARY KEY,
    idempotency_key     TEXT    NOT NULL UNIQUE,
    source_app          TEXT    NOT NULL,
    actor_role          TEXT    NOT NULL,
    consent_ref         TEXT    NOT NULL,
    h3_res7             TEXT    NOT NULL,
    h3_res9             TEXT    NOT NULL,
    raw_anchor_text     TEXT,
    nipost_code         TEXT,
    sub_address_json    TEXT    CHECK (sub_address_json IS NULL OR json_valid(sub_address_json)),
    human_proxy_json    TEXT    CHECK (human_proxy_json IS NULL OR json_valid(human_proxy_json)),
    visual_refs_json    TEXT    CHECK (visual_refs_json IS NULL OR json_valid(visual_refs_json)),
    verified_pin_enc    BLOB,                    -- AES-GCM encrypted lat/lng/accuracy
    pin_accuracy_m      REAL,
    anchor_method       TEXT    NOT NULL CHECK (anchor_method IN (
                            'gps', 'qr_scan', 'acoustic', 'wifi_bssid',
                            'manual_pin', 'receipt_ocr', 'delegated_link', 'fixed_node'
                        )),
    integrity_json      TEXT    CHECK (integrity_json IS NULL OR json_valid(integrity_json)),
    logical_day         TEXT    NOT NULL,        -- YYYY-MM-DD from `logical-day`
    iso_weekday         INTEGER NOT NULL CHECK (iso_weekday BETWEEN 1 AND 7),
    hour_bucket         INTEGER NOT NULL CHECK (hour_bucket BETWEEN 0 AND 23),
    event_flags_json    TEXT    NOT NULL DEFAULT '[]' CHECK (json_valid(event_flags_json)),
    friction_tags_json  TEXT    NOT NULL DEFAULT '[]' CHECK (json_valid(friction_tags_json)),
    approach_note       TEXT,
    presence_state      TEXT    CHECK (presence_state IN ('at_shop', 'out_call_first', 'unknown')),
    trust_tier          TEXT    NOT NULL CHECK (trust_tier IN ('public_hex', 'approved_only', 'paid_order_only', 'internal_audit')),
    queued_offline      INTEGER NOT NULL DEFAULT 0 CHECK (queued_offline IN (0, 1)),
    retry_count         INTEGER NOT NULL DEFAULT 0,
    offline_duration_ms INTEGER NOT NULL DEFAULT 0,
    occurred_at_utc_ms  INTEGER NOT NULL,
    elapsed_realtime_ms INTEGER,
    received_at_utc_ms  INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_pulses_h3_res9_time
    ON place_pulses(h3_res9, iso_weekday, hour_bucket);
CREATE INDEX IF NOT EXISTS idx_pulses_h3_res7
    ON place_pulses(h3_res7, source_app);
CREATE INDEX IF NOT EXISTS idx_pulses_deadzone
    ON place_pulses(h3_res9, queued_offline, retry_count);

-- Living Alias Dictionary (materialized from edit-only & corroborated pulses)
CREATE TABLE IF NOT EXISTS h3_aliases (
    alias_id            TEXT    PRIMARY KEY,
    h3_res9             TEXT    NOT NULL,
    h3_res7             TEXT    NOT NULL,
    alias_normalized    TEXT    NOT NULL,
    display_label       TEXT    NOT NULL,
    alias_kind          TEXT    NOT NULL CHECK (alias_kind IN ('landmark', 'ghost_landmark', 'market', 'motor_park', 'plaza', 'proxy')),
    source_app_count    INTEGER NOT NULL DEFAULT 1,
    distinct_actor_cnt  INTEGER NOT NULL DEFAULT 1,
    confidence          REAL    NOT NULL DEFAULT 0.0,
    first_seen_utc_ms   INTEGER NOT NULL,
    last_seen_utc_ms    INTEGER NOT NULL,
    UNIQUE (h3_res9, alias_normalized)
);

CREATE INDEX IF NOT EXISTS idx_aliases_lookup
    ON h3_aliases(h3_res7, alias_normalized);

-- Delegated drop-pin grants (trust-gated, expiring)
CREATE TABLE IF NOT EXISTS delegated_address_grants (
    grant_id            TEXT    PRIMARY KEY,
    short_code          TEXT    NOT NULL UNIQUE, -- served via smallurl / i.intitech.dev
    owner_app           TEXT    NOT NULL,
    subject_ref         TEXT    NOT NULL,        -- e.g. order_id or loan_id
    trust_tier          TEXT    NOT NULL,
    expires_at_utc_ms   INTEGER NOT NULL,
    revoked_at_utc_ms   INTEGER,
    pulse_id            TEXT    REFERENCES place_pulses(pulse_id)
);

-- Dead-zone & GPS-drift summary per H3 Res 9 cell
CREATE TABLE IF NOT EXISTS h3_cell_health (
    h3_res9             TEXT    PRIMARY KEY,
    h3_res7             TEXT    NOT NULL,
    sample_count        INTEGER NOT NULL,
    median_accuracy_m   REAL,
    offline_ratio       REAL    NOT NULL DEFAULT 0.0,
    avg_retry_count     REAL    NOT NULL DEFAULT 0.0,
    drift_flag          INTEGER NOT NULL DEFAULT 0 CHECK (drift_flag IN (0, 1)),
    dead_zone_flag      INTEGER NOT NULL DEFAULT 0 CHECK (dead_zone_flag IN (0, 1)),
    updated_at_utc_ms   INTEGER NOT NULL
);
```

### 2.4 PostgreSQL Variant Notes (for `VIIDII` / `ZikFash` Cloud Scale)
- Swap `BLOB` → `BYTEA`, `INTEGER` timestamps → `BIGINT`, `*_json TEXT` → `JSONB` with a `GIN` index on `friction_tags_json` and `event_flags_json`.
- Partition `place_pulses` by month (`occurred_at_utc_ms`) only once volume exceeds 10M rows — do **not** over-engineer early.
- Use `INSERT ... ON CONFLICT (idempotency_key) DO NOTHING` for idempotent batch replay.

### 2.5 Non-Blocking Offline Queue & Sync Rule
1. Main user flow (saving a tailor fitting, logging a sale, checking in to class) commits to the app's own table **first** in `< 20ms`.
2. A lightweight `place_pulse_outbox` row is enqueued **only after** the primary commit succeeds (fire-and-forget).
3. A background worker guarded by `politeness` (max daily pulses, retry backoff, no hot polling loops) POSTs batches of up to 25 pulses to `/v1/place-pulses/batch`.
4. Every failed sync increments `retry_count` and records `offline_duration_ms` — **network dead zones harvest themselves automatically!**

---

## Deliverable 3: Per-App Passive Integration Blueprint

| App | Exact Zero-Friction UI Touchpoint | Data Emitted | Immediate Day-1 User Payoff | Reusable OSS Utility |
| :--- | :--- | :--- | :--- | :--- |
| **`ZikFash`** | Workshop Settings → optional **Shop Locator Card** + 1-tap **"At the shop"** toggle + **"Send direction card"** on WhatsApp order receipt | `h3_res9`, `raw_anchor_text`, `sub_address` (plaza/floor/shop), 2-photo breadcrumb (`turning_point` + `final_target`), `presence_state`, optional `nipost_code` | Customers & dispatch riders actually find the tailor without 6 phone calls; home tailors stay private until paid | `wa-format` (WhatsApp card), `smallurl` (delegated link), `qr-label-sheet` (shop wall QR), `logical-day` (hours) |
| **`Iwe Oja`** | Shop onboarding + voice note side-channel (*"I buy 2 bag rice for Oja Oba"*) + printable stall QR | `h3_res9`, `raw_anchor_text` (market/motor park), `anchor_method: qr_scan`, `time_context`, `offline_duration_ms` | Shop recovers faster, links restocks to real market days, and checks prices against **nearby** Eloni hexes | `qr-label-sheet` (stall QR), `logical-day` (market days), `KoraLoop` (edit-only alias log) |
| **`Eloni` (`oja-prices`)** | Optional `h3_res7`/`h3_res9` fields in `prices_snapshot.json` alongside existing `state` column | `h3_res7`, `h3_res9`, canonical market alias | Instant `<1ms` nearby price lookups without fuzzy string failures (`Oja Oba` vs `Oba Adesida`) | `woo-price-index`, `logical-day` |
| **`KILANJE`** | Shopping-list view ("Where to buy") + optional 1-tap friction chip (*"Bike banned" / "Flooded"*) | `h3_res7`, `friction_tags`, `time_context`, `delegated_link` | Shows realistic market costs + access warnings before leaving the kitchen | `logical-day`, `wa-format` |
| **`VIIDII`** | Existing lecture-hall check-in (`SignalR` + acoustic beacon + GPS) | `h3_res9`, `anchor_method: acoustic`, `integrity`, `pin_accuracy_m`, `offline_duration_ms` | Signed tamper-proof attendance certificate that doesn't punish students for indoor concrete GPS drift | `qr-label-sheet` (hall door fallback QR), `logical-day` (class grace windows) |
| **`LendLoop`** | Public listing shows `h3_res7` neighborhood only; **Approve Loan** unlocks exact gate pin + proxy note + expiring `smallurl` | `trust_tier: approved_only`, `human_proxy`, `expires_at_utc_ms` | Neighbors feel safe lending expensive tools without exposing their exact home address publicly | `smallurl` (expiring pickup link), `wa-format`, `politeness` |
| **`SitePulse MEP` / `SnapPunch`** | Floorplan/site QR scan + 2-photo snag report | `sub_address` (site/floor/wing/zone), `anchor_method: qr_scan`, `visual_refs`, ECDSA P-256 signature | Audit-grade evidence linking every photo to an exact physical zone even with zero signal | `qr-label-sheet` (zone QR stickers), `wireframe` (48-byte telemetry frame) |
| **`PoultryGuardV1`** | Fixed farm node boot + periodic `UDP :5005` / push heartbeat | `h3_res9`, `anchor_method: fixed_node`, `presence_state` | Zero-drift farm anchor + baseline rural connectivity map | `wireframe` (48-byte CRC16 frame) |

---

## Deliverable 4: The Alias & Ground-Truth Aggregation Engine

Runs as a lightweight scheduled job (e.g., daily cron on Cloudflare Workers / GitHub Actions — zero continuous polling!):

1. **Living Alias & Ghost-Landmark Dictionary (`h3_aliases`):**
   - Normalize `raw_anchor_text`: lowercase, strip punctuation, collapse whitespace, strip stop-prefixes (`"opposite"`, `"behind"`, `"beside"`, `"near"`, `"after"`), keep historical markers (`"former"`, `"old"`, `"where ... used to be"`).
   - **Rule from `KoraLoop`:** Untouched defaults **never** strengthen an alias; only **explicit user edits**, **new entries**, or **corroboration by `distinct_actor_cnt >= 2`** promote confidence.
   - Cluster variants sharing the same `h3_res9` (or `k_ring(h3_res9, 1)`) using token trigram/Jaccard similarity ≥ 0.72 → keep all spellings as searchable aliases pointing to one canonical cell (e.g., `"Oja Oba"`, `"Oba Adesida"`, `"Oja-Oba"`).
   - Any alias containing `"former"`, `"old"`, or `"used to be"` is tagged `alias_kind = 'ghost_landmark'` and **never auto-deleted** as long as a human mentions it in the last 180 days.

2. **Indoor GPS Drift & Network Dead-Zone Detector (`h3_cell_health`):**
   - **`drift_flag = 1`** when a cell has `sample_count >= 5` AND `median_accuracy_m > 35` (classic corrugated-iron market roof or concrete lecture hall). Downstream apps automatically soften GPS thresholds and prioritize QR/acoustic/landmark cues inside flagged cells!
   - **`dead_zone_flag = 1`** when `offline_ratio >= 0.40` OR `avg_retry_count >= 2.0`. Downstream apps automatically switch UI to **2G-friendly cached Direction Cards** inside dead-zone cells!

3. **Time-Dependent Activity Heatmaps:**
   - Aggregate pulse counts by `(h3_res9, iso_weekday, hour_bucket)` using `logical-day` (WAT).
   - Separates *"busy Saturday 4 PM market"* from *"quiet Tuesday 10 AM road"*, and surfaces recurring Jumu'ah / Owambe access windows passively from real foot traffic and trader voice notes.

---

## Deliverable 5: Trust-Gated Precision & Anti-Spoofing Spec

### 5.1 Progressive Disclosure (3 Tiers)
| Tier | Who Sees It | What Is Exposed | Expiry |
| :--- | :--- | :--- | :--- |
| **`public_hex`** | Anyone / anonymous web / SEO | Coarse `h3_res7` (~5 km) or `h3_res9` (~170 m) + general zone name (`"Oba Adesida area"`) | Never |
| **`approved_only`** | Approved borrower (`LendLoop`) or booked client (`ZikFash`) | `raw_anchor_text` + `sub_address` + `human_proxy` cue + `turning_point` photo | 72 hours (auto-expires) |
| **`paid_order_only`** | Verified paid order / active dispatch rider | Encrypted exact `verified_pin` (decrypted server-side only) + `final_target` photo + voice clip | 24 hours after delivery or revoked |

### 5.2 Anti-Spoofing & Signed Presence Certificates (Reusing `SitePulse` ECDSA P-256)
- **Integrity score inputs (never hard-block on a single noisy signal indoors!):**
  - Android `isFromMockProvider` / mock-location flag (`-0.60`)
  - Rough IP-to-GPS region mismatch (`-0.30`, softer when cellular CGNAT is detected)
  - Abnormal clock skew (`|device_utc - server_utc| > 120s`, `-0.20`)
  - Hardware anchor bonus (`qr_scan` / `acoustic` / `fixed_node` → `+0.50`)
- **Inside `drift_flag = 1` cells:** GPS accuracy penalties are automatically halved so real students inside concrete halls are never falsely rejected.
- **Presence Certificate (JSON + detached ECDSA P-256 signature):** Contains `{ pulse_id, h3_res9, anchor_method, integrity_score, logical_day, occurred_at_utc_ms, server_sig }`. Auditable offline without calling back to any server.

---

## Deliverable 6: Ruthless 3-Phase Implementation Roadmap

### Phase 1 — Weekend Win (Smallest Valuable Slice)
1. Publish one tiny shared package (`place-pulse` contract: JSON schema + SQLite WAL migration + `h3_res7`/`h3_res9` helper).
2. Wire into **`Eloni` (`oja-prices`)** first (add optional `h3_res7` / `h3_res9` to `prices_snapshot.json`).
3. Wire into **`ZikFash`** (Shop Locator Card: `raw_anchor_text`, `sub_address`, 2-photo breadcrumb, `"At the shop"` toggle, `wa-format` WhatsApp share button).
- **Done means:** One tailor shares a WhatsApp direction card generated from `ZikFash`, and `Eloni` serves indexed H3 price bundles.

### Phase 2 — Ecosystem Wiring & Zero-Friction Utilities
1. Deploy **Delegated Drop-Pin** endpoint on `smallurl` (`i.intitech.dev/d/<tok>`) — recipient drops pin + gate photo + optional voice cue with zero app install.
2. Connect **`qr-label-sheet`** to print physical wall QRs for `ZikFash` workshops, `Iwe Oja` stalls, `VIIDII` lecture halls, and `SitePulse` zones.
3. Plug `VIIDII` (signed ECDSA P-256 Presence Certificates + `drift_flag` awareness) and `LendLoop` (trust-gated progressive disclosure) into the same `/v1/place-pulses/batch` ingest.

### Phase 3 — The Compounding Moat (6–12 Months)
1. Run the scheduled `h3_aliases` + `h3_cell_health` aggregation job across accumulated pulses from all apps.
2. Expose a read-only internal API (`/v1/geo/autocomplete?h3_res7=...&q=...`, `/v1/geo/cell/{h3_res9}/health`) so **every future INTITECH app gets Nigerian landmark autocomplete, ghost-alias matching, dead-zone detection, and friction warnings on Day 1**.
3. Run **`scrooge`** against every drop-pin & delegated-link UI to guarantee `100/100 NICE` under 3G throttling before shipping.

---

## Anti-Scope Guardrails
- **Never** build a standalone maps/navigation/okada-routing app.
- **Never** force `nipost_code` as a required field.
- **Never** add Google Maps Platform API billing dependencies.
- **Never** store raw unencrypted home coordinates in public tables or free-tier AI prompts.
