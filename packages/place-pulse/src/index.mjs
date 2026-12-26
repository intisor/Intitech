/**
 * @intitech/place-pulse — Zero-dependency shared Geo-Ledger contract & helpers.
 *
 * Implements:
 * - Anchor normalization & ghost-landmark detection (preserving "former", "old", "used to be")
 * - Token Jaccard similarity for alias clustering (Oja Oba / Oba Adesida / Oja-Oba)
 * - Africa/Lagos (WAT) time_context bucketing (logical_day, iso_weekday, hour_bucket)
 * - Strict place_pulse.v1 validation (payload size < 4KB, no plaintext public pin leaks)
 * - Trust-gated progressive disclosure (public_hex -> approved_only -> paid_order_only)
 * - Deterministic WhatsApp direction card formatting (wa-format conventions)
 * - KoraLoop-compliant alias aggregation (edit/corroboration >= 2 distinct actors)
 * - Cell health detector (drift_flag & dead_zone_flag)
 * - Anti-spoofing integrity score (halves GPS penalty in drift_flag = 1 cells)
 */

export const SCHEMA_VERSION = "place_pulse.v1";

export const VALID_ACTOR_ROLES = new Set([
  "vendor",
  "customer",
  "trader",
  "student",
  "lecturer",
  "lender",
  "borrower",
  "engineer",
  "device",
  "household",
]);

export const VALID_ANCHOR_METHODS = new Set([
  "gps",
  "qr_scan",
  "acoustic",
  "wifi_bssid",
  "manual_pin",
  "receipt_ocr",
  "delegated_link",
  "fixed_node",
]);

export const VALID_TRUST_TIERS = new Set([
  "public_hex",
  "approved_only",
  "paid_order_only",
  "internal_audit",
]);

export const TRUST_TIER_RANK = {
  public_hex: 0,
  approved_only: 1,
  paid_order_only: 2,
  internal_audit: 3,
};

export const VALID_FRICTION_TAGS = new Set([
  "bike_restricted",
  "entry_fee",
  "untarred",
  "flood_prone",
  "one_way_trap",
  "night_gate_lock",
  "market_hours",
  "jumuah_congestion",
  "owambe_blockage",
]);

const STOP_PREFIXES = [
  "opposite ",
  "opp ",
  "behind ",
  "beside ",
  "near ",
  "next to ",
  "adjacent ",
  "close to ",
  "after ",
  "before ",
  "by ",
  "at ",
];

const GHOST_MARKERS = /\b(former|old|used to be|formerly|closed)\b/i;

/**
 * Normalizes a raw landmark phrase for clustering while preserving ghost-landmark cues.
 */
export function normalizeAnchorText(raw) {
  if (!raw || typeof raw !== "string") return "";
  let s = raw
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9\s-]/g, " ")
    .replace(/-/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  for (const prefix of STOP_PREFIXES) {
    if (s.startsWith(prefix)) {
      s = s.slice(prefix.length).trim();
      break;
    }
  }
  return s;
}

/**
 * Returns true if the anchor references a closed/rebranded historical landmark.
 */
export function isGhostLandmark(raw) {
  if (!raw || typeof raw !== "string") return false;
  return GHOST_MARKERS.test(raw);
}

/**
 * Computes token Jaccard similarity in [0, 1].
 */
export function tokenJaccard(a, b) {
  const ta = new Set(normalizeAnchorText(a).split(" ").filter(Boolean));
  const tb = new Set(normalizeAnchorText(b).split(" ").filter(Boolean));
  if (ta.size === 0 && tb.size === 0) return 1;
  if (ta.size === 0 || tb.size === 0) return 0;
  let inter = 0;
  for (const t of ta) {
    if (tb.has(t)) inter += 1;
  }
  const union = ta.size + tb.size - inter;
  return union === 0 ? 0 : inter / union;
}

/**
 * Builds a time_context object in Africa/Lagos (UTC+1, no DST) or a custom tz.
 */
export function buildTimeContext(dateInput = new Date(), options = {}) {
  const tz = options.tz || "Africa/Lagos";
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: tz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    hour12: false,
    weekday: "short",
  }).formatToParts(d);

  const get = (type) => parts.find((p) => p.type === type)?.value || "";
  const logical_day = `${get("year")}-${get("month")}-${get("day")}`;
  const rawHour = Number(get("hour"));
  const hour_bucket = rawHour === 24 ? 0 : rawHour;
  const weekdayMap = { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 7 };
  const iso_weekday = weekdayMap[get("weekday")] || 1;

  const event_flags = new Set(options.eventFlags || []);
  if (iso_weekday >= 6) event_flags.add("weekend");
  if (iso_weekday === 5 && hour_bucket >= 12 && hour_bucket <= 14) {
    event_flags.add("jumuah_congestion");
  }
  if (hour_bucket >= 9 && hour_bucket <= 18) event_flags.add("daytime_commerce");
  if (hour_bucket >= 21 || hour_bucket < 6) event_flags.add("night_gate_lock");

  return {
    tz,
    logical_day,
    iso_weekday,
    hour_bucket,
    event_flags: [...event_flags],
  };
}

/**
 * Deterministic compact spatial cell fallback (when h3-js is not bundled).
 * Real H3 strings (e.g. "8758a4c60ffffff") are passed through untouched.
 */
export function latLngToGridKey(lat, lng, res = 9) {
  const step = res <= 7 ? 0.045 : 0.0018;
  const rLat = Math.round(lat / step);
  const rLng = Math.round(lng / step);
  return `g${res}:${rLat}:${rLng}`;
}

/**
 * Validates a place_pulse.v1 payload and returns { ok, errors }.
 */
export function validatePlacePulse(pulse) {
  const errors = [];
  if (!pulse || typeof pulse !== "object") {
    return { ok: false, errors: ["pulse must be an object"] };
  }
  if (pulse.schema_version !== SCHEMA_VERSION) {
    errors.push(`schema_version must be ${SCHEMA_VERSION}`);
  }
  for (const key of ["pulse_id", "idempotency_key", "source_app", "consent_ref", "h3_res7", "h3_res9"]) {
    if (!pulse[key] || typeof pulse[key] !== "string") {
      errors.push(`${key} is required string`);
    }
  }
  if (!VALID_ACTOR_ROLES.has(pulse.actor_role)) {
    errors.push(`invalid actor_role: ${pulse.actor_role}`);
  }
  if (!VALID_ANCHOR_METHODS.has(pulse.anchor_method)) {
    errors.push(`invalid anchor_method: ${pulse.anchor_method}`);
  }
  if (!VALID_TRUST_TIERS.has(pulse.trust_tier)) {
    errors.push(`invalid trust_tier: ${pulse.trust_tier}`);
  }
  if (
    !pulse.time_context ||
    typeof pulse.time_context !== "object" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(pulse.time_context.logical_day || "")
  ) {
    errors.push("time_context.logical_day must be YYYY-MM-DD");
  }
  if (typeof pulse.occurred_at_utc_ms !== "number" || pulse.occurred_at_utc_ms < 0) {
    errors.push("occurred_at_utc_ms must be non-negative number");
  }
  if (pulse.trust_tier === "public_hex" && pulse.verified_pin && !pulse.verified_pin.encrypted) {
    errors.push("public_hex pulses must not expose unencrypted verified_pin");
  }
  if (Array.isArray(pulse.friction_tags)) {
    for (const tag of pulse.friction_tags) {
      if (!VALID_FRICTION_TAGS.has(tag)) {
        errors.push(`invalid friction_tag: ${tag}`);
      }
    }
  }
  const serialized = JSON.stringify(pulse);
  if (serialized.length > 4096) {
    errors.push(`payload exceeds 4096 bytes (${serialized.length})`);
  }
  return { ok: errors.length === 0, errors };
}

/**
 * Applies 3-tier progressive disclosure to a PlacePulse record.
 */
export function filterByTrustTier(pulse, viewerTier = "public_hex") {
  const rank = TRUST_TIER_RANK[viewerTier] ?? 0;
  const base = {
    h3_res7: pulse.h3_res7,
    h3_res9: pulse.h3_res9,
    zone: pulse.sub_address?.zone ?? null,
    presence_state: pulse.presence_state ?? "unknown",
    friction_tags: pulse.friction_tags ?? [],
    trust_tier: viewerTier,
  };
  if (rank >= TRUST_TIER_RANK.approved_only) {
    base.raw_anchor_text = pulse.raw_anchor_text ?? null;
    base.sub_address = pulse.sub_address ?? null;
    base.human_proxy = pulse.human_proxy ?? null;
    base.approach_note = pulse.approach_note ?? null;
    base.turning_point_key = pulse.visual_refs?.turning_point_key ?? null;
  }
  if (rank >= TRUST_TIER_RANK.paid_order_only) {
    base.verified_pin = pulse.verified_pin ?? null;
    base.final_target_key = pulse.visual_refs?.final_target_key ?? null;
    base.voice_clip_key = pulse.visual_refs?.voice_clip_key ?? null;
  }
  return base;
}

/**
 * Formats a compact, 2G-friendly WhatsApp Direction Card (wa-format safe).
 */
export function formatDirectionCardWhatsApp(card) {
  const lines = [];
  const title = (card.shopName || card.title || "Location Card").trim();
  const status =
    card.presenceState === "at_shop"
      ? "At the shop right now"
      : card.presenceState === "out_call_first"
      ? "Out right now (call first)"
      : null;

  lines.push(`*${title}*`);
  if (status) lines.push(`Status: ${status}`);
  if (card.zone) lines.push(`Area: ${card.zone}`);
  if (card.rawAnchorText) lines.push(`Landmark: ${card.rawAnchorText}`);

  const subParts = [
    card.subAddress?.building,
    card.subAddress?.floor ? `Floor ${card.subAddress.floor}` : null,
    card.subAddress?.wing ? `${card.subAddress.wing} wing` : null,
    card.subAddress?.unit,
  ].filter(Boolean);
  if (subParts.length > 0) lines.push(`Spot: ${subParts.join(", ")}`);
  if (card.humanProxy?.cue) lines.push(`Ask for: ${card.humanProxy.cue}`);
  if (card.approachNote) lines.push(`Tip: ${card.approachNote}`);
  if (card.frictionTags?.length) {
    lines.push(`Heads up: ${card.frictionTags.join(", ").replace(/_/g, " ")}`);
  }
  if (card.shortUrl) lines.push(`Pin/Photos: ${card.shortUrl}`);
  return lines.join("\n");
}

/**
 * Aggregates raw pulses into Living Alias Dictionary candidates.
 * Enforces KoraLoop rule: promotion requires >= 2 distinct actors (or 1 explicit ghost marker review).
 */
export function aggregateAliases(pulses, options = {}) {
  const minActors = options.minDistinctActors ?? 2;
  const buckets = new Map();

  for (const p of pulses) {
    const raw = p.raw_anchor_text;
    if (!raw) continue;
    const norm = normalizeAnchorText(raw);
    if (!norm) continue;
    const key = `${p.h3_res9}::${norm}`;
    const actor = p.actor_id || p.idempotency_key;
    const app = p.source_app || "unknown";
    const ts = p.occurred_at_utc_ms || 0;

    if (!buckets.has(key)) {
      buckets.set(key, {
        h3_res9: p.h3_res9,
        h3_res7: p.h3_res7,
        alias_normalized: norm,
        display_label: raw.trim(),
        alias_kind: isGhostLandmark(raw) ? "ghost_landmark" : "landmark",
        apps: new Set([app]),
        actors: new Set([actor]),
        first_seen_utc_ms: ts,
        last_seen_utc_ms: ts,
      });
    } else {
      const b = buckets.get(key);
      b.apps.add(app);
      b.actors.add(actor);
      b.first_seen_utc_ms = Math.min(b.first_seen_utc_ms, ts);
      b.last_seen_utc_ms = Math.max(b.last_seen_utc_ms, ts);
    }
  }

  const promoted = [];
  for (const b of buckets.values()) {
    const distinct_actor_cnt = b.actors.size;
    const source_app_count = b.apps.size;
    if (distinct_actor_cnt >= minActors) {
      promoted.push({
        h3_res9: b.h3_res9,
        h3_res7: b.h3_res7,
        alias_normalized: b.alias_normalized,
        display_label: b.display_label,
        alias_kind: b.alias_kind,
        source_app_count,
        distinct_actor_cnt,
        confidence: Math.min(1, Number((distinct_actor_cnt / 5).toFixed(2))),
        first_seen_utc_ms: b.first_seen_utc_ms,
        last_seen_utc_ms: b.last_seen_utc_ms,
      });
    }
  }
  return promoted;
}

/**
 * Computes indoor GPS drift & network dead-zone health flags per H3 Res 9 cell.
 */
export function computeCellHealth(pulses) {
  const byCell = new Map();
  for (const p of pulses) {
    if (!p.h3_res9) continue;
    if (!byCell.has(p.h3_res9)) {
      byCell.set(p.h3_res9, { h3_res7: p.h3_res7, acc: [], offline: 0, retries: 0, total: 0 });
    }
    const c = byCell.get(p.h3_res9);
    c.total += 1;
    if (typeof p.verified_pin?.accuracy_m === "number") c.acc.push(p.verified_pin.accuracy_m);
    if (p.sync_telemetry?.queued_offline) c.offline += 1;
    c.retries += Number(p.sync_telemetry?.retry_count || 0);
  }

  const result = {};
  for (const [h3_res9, c] of byCell.entries()) {
    const sorted = [...c.acc].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    const median_accuracy_m =
      sorted.length === 0
        ? null
        : sorted.length % 2 === 1
        ? sorted[mid]
        : (sorted[mid - 1] + sorted[mid]) / 2;
    const offline_ratio = c.total === 0 ? 0 : c.offline / c.total;
    const avg_retry_count = c.total === 0 ? 0 : c.retries / c.total;
    const drift_flag = c.total >= 5 && median_accuracy_m !== null && median_accuracy_m > 35 ? 1 : 0;
    const dead_zone_flag = offline_ratio >= 0.4 || avg_retry_count >= 2.0 ? 1 : 0;

    result[h3_res9] = {
      h3_res9,
      h3_res7: c.h3_res7,
      sample_count: c.total,
      median_accuracy_m,
      offline_ratio: Number(offline_ratio.toFixed(2)),
      avg_retry_count: Number(avg_retry_count.toFixed(2)),
      drift_flag,
      dead_zone_flag,
    };
  }
  return result;
}

/**
 * Computes anti-spoofing integrity score in [0, 1].
 * Halves GPS penalties inside drift_flag = 1 cells so concrete halls never penalize real users.
 */
export function computeIntegrityScore(input = {}, cellHealth = null) {
  let score = 0.5;
  const isDriftCell = cellHealth?.drift_flag === 1;
  const gpsScale = isDriftCell ? 0.5 : 1.0;

  if (input.anchor_method === "qr_scan" || input.anchor_method === "acoustic" || input.anchor_method === "fixed_node") {
    score += 0.5;
  }
  if (input.mock_gps_detected) {
    score -= 0.6;
  }
  if (input.ip_region_match === false) {
    score -= 0.3 * gpsScale;
  }
  if (typeof input.clock_skew_ms === "number" && Math.abs(input.clock_skew_ms) > 120000) {
    score -= 0.2;
  }
  if (typeof input.accuracy_m === "number" && input.accuracy_m > 80) {
    score -= 0.15 * gpsScale;
  }
  return Math.max(0, Math.min(1, Number(score.toFixed(2))));
}
