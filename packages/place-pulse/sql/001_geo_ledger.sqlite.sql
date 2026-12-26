-- Geo-Ledger ("Place-Pulse") canonical SQLite WAL schema
PRAGMA journal_mode = WAL;
PRAGMA synchronous = FULL;
PRAGMA busy_timeout = 5000;
PRAGMA foreign_keys = ON;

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
    verified_pin_enc    BLOB,
    pin_accuracy_m      REAL,
    anchor_method       TEXT    NOT NULL CHECK (anchor_method IN (
                            'gps', 'qr_scan', 'acoustic', 'wifi_bssid',
                            'manual_pin', 'receipt_ocr', 'delegated_link', 'fixed_node'
                        )),
    integrity_json      TEXT    CHECK (integrity_json IS NULL OR json_valid(integrity_json)),
    logical_day         TEXT    NOT NULL,
    iso_weekday         INTEGER NOT NULL CHECK (iso_weekday BETWEEN 1 AND 7),
    hour_bucket         INTEGER NOT NULL CHECK (hour_bucket BETWEEN 0 AND 23),
    event_flags_json    TEXT    NOT NULL DEFAULT '[]' CHECK (json_valid(event_flags_json)),
    friction_tags_json  TEXT    NOT NULL DEFAULT '[]' CHECK (json_valid(friction_tags_json)),
    approach_note       TEXT,
    presence_state      TEXT    CHECK (presence_state IS NULL OR presence_state IN ('at_shop', 'out_call_first', 'unknown')),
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

CREATE TABLE IF NOT EXISTS delegated_address_grants (
    grant_id            TEXT    PRIMARY KEY,
    short_code          TEXT    NOT NULL UNIQUE,
    owner_app           TEXT    NOT NULL,
    subject_ref         TEXT    NOT NULL,
    trust_tier          TEXT    NOT NULL,
    expires_at_utc_ms   INTEGER NOT NULL,
    revoked_at_utc_ms   INTEGER,
    pulse_id            TEXT    REFERENCES place_pulses(pulse_id)
);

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
