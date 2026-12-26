-- Geo-Ledger ("Place-Pulse") PostgreSQL variant (for VIIDII / ZikFash cloud scale)
CREATE TABLE IF NOT EXISTS place_pulses (
    pulse_id            TEXT        PRIMARY KEY,
    idempotency_key     TEXT        NOT NULL UNIQUE,
    source_app          TEXT        NOT NULL,
    actor_role          TEXT        NOT NULL,
    consent_ref         TEXT        NOT NULL,
    h3_res7             TEXT        NOT NULL,
    h3_res9             TEXT        NOT NULL,
    raw_anchor_text     TEXT,
    nipost_code         TEXT,
    sub_address_json    JSONB,
    human_proxy_json    JSONB,
    visual_refs_json    JSONB,
    verified_pin_enc    BYTEA,
    pin_accuracy_m      DOUBLE PRECISION,
    anchor_method       TEXT        NOT NULL CHECK (anchor_method IN (
                            'gps', 'qr_scan', 'acoustic', 'wifi_bssid',
                            'manual_pin', 'receipt_ocr', 'delegated_link', 'fixed_node'
                        )),
    integrity_json      JSONB,
    logical_day         DATE        NOT NULL,
    iso_weekday         SMALLINT    NOT NULL CHECK (iso_weekday BETWEEN 1 AND 7),
    hour_bucket         SMALLINT    NOT NULL CHECK (hour_bucket BETWEEN 0 AND 23),
    event_flags_json    JSONB       NOT NULL DEFAULT '[]'::jsonb,
    friction_tags_json  JSONB       NOT NULL DEFAULT '[]'::jsonb,
    approach_note       TEXT,
    presence_state      TEXT        CHECK (presence_state IS NULL OR presence_state IN ('at_shop', 'out_call_first', 'unknown')),
    trust_tier          TEXT        NOT NULL CHECK (trust_tier IN ('public_hex', 'approved_only', 'paid_order_only', 'internal_audit')),
    queued_offline      BOOLEAN     NOT NULL DEFAULT FALSE,
    retry_count         INTEGER     NOT NULL DEFAULT 0,
    offline_duration_ms BIGINT      NOT NULL DEFAULT 0,
    occurred_at_utc_ms  BIGINT      NOT NULL,
    elapsed_realtime_ms BIGINT,
    received_at_utc_ms  BIGINT      NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_pg_pulses_h3_res9_time
    ON place_pulses (h3_res9, iso_weekday, hour_bucket);
CREATE INDEX IF NOT EXISTS idx_pg_pulses_h3_res7
    ON place_pulses (h3_res7, source_app);
CREATE INDEX IF NOT EXISTS idx_pg_pulses_friction_gin
    ON place_pulses USING GIN (friction_tags_json);
CREATE INDEX IF NOT EXISTS idx_pg_pulses_event_flags_gin
    ON place_pulses USING GIN (event_flags_json);
