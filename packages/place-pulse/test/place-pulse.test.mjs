import test from "node:test";
import assert from "node:assert/strict";
import {
  normalizeAnchorText,
  isGhostLandmark,
  tokenJaccard,
  buildTimeContext,
  validatePlacePulse,
  filterByTrustTier,
  formatDirectionCardWhatsApp,
  aggregateAliases,
  computeCellHealth,
  computeIntegrityScore,
  latLngToGridKey,
} from "../src/index.mjs";

const samplePulse = {
  schema_version: "place_pulse.v1",
  pulse_id: "0194f3a2-7b1c-7e80-9a12-4c9b2e1f0a88",
  idempotency_key: "zikfash:shop_42:2026-12-26:loc_1",
  source_app: "zikfash",
  actor_role: "vendor",
  consent_ref: "ndpa_consent_v1:granted",
  h3_res7: "8758a4c60ffffff",
  h3_res9: "8958a4c60b3ffff",
  raw_anchor_text: "Opp former Skye Bank, 2nd turning after big transformer",
  sub_address: {
    zone: "Oba Adesida",
    building: "Adegoke Plaza",
    floor: "1",
    wing: "Left",
    unit: "Shop 14",
  },
  human_proxy: { role: "pos_agent", cue: "Ask Mama Titi at the POS umbrella" },
  visual_refs: {
    turning_point_key: "r2://geo/tp_91a.webp",
    final_target_key: "r2://geo/ft_91b.webp",
    voice_clip_key: null,
  },
  verified_pin: { lat: 7.25256, lng: 5.19312, accuracy_m: 18, encrypted: true },
  anchor_method: "qr_scan",
  time_context: buildTimeContext("2026-12-26T15:15:00Z"),
  friction_tags: ["bike_restricted", "flood_prone"],
  approach_note: "Approach from Fiwasaye junction",
  presence_state: "at_shop",
  trust_tier: "paid_order_only",
  sync_telemetry: { queued_offline: true, retry_count: 2, offline_duration_ms: 184000 },
  occurred_at_utc_ms: 1798297200000,
};

test("normalizeAnchorText strips prefixes and detects ghost landmarks", () => {
  assert.equal(normalizeAnchorText("Opp former Skye Bank!"), "former skye bank");
  assert.equal(isGhostLandmark("Opp former Skye Bank"), true);
  assert.equal(isGhostLandmark("Beside Zenith Bank"), false);
  assert.ok(tokenJaccard("Oja Oba", "Oja-Oba") >= 0.99);
});

test("validatePlacePulse accepts valid pulse and blocks public plaintext pins", () => {
  assert.deepEqual(validatePlacePulse(samplePulse), { ok: true, errors: [] });
  const leaked = {
    ...samplePulse,
    trust_tier: "public_hex",
    verified_pin: { lat: 7.25, lng: 5.19, accuracy_m: 10, encrypted: false },
  };
  const res = validatePlacePulse(leaked);
  assert.equal(res.ok, false);
  assert.match(res.errors.join(" "), /unencrypted verified_pin/);
});

test("filterByTrustTier enforces progressive disclosure", () => {
  const pub = filterByTrustTier(samplePulse, "public_hex");
  assert.equal(pub.h3_res9, "8958a4c60b3ffff");
  assert.equal(pub.raw_anchor_text, undefined);
  assert.equal(pub.verified_pin, undefined);

  const approved = filterByTrustTier(samplePulse, "approved_only");
  assert.equal(approved.raw_anchor_text, samplePulse.raw_anchor_text);
  assert.equal(approved.turning_point_key, "r2://geo/tp_91a.webp");
  assert.equal(approved.verified_pin, undefined);

  const paid = filterByTrustTier(samplePulse, "paid_order_only");
  assert.deepEqual(paid.verified_pin, samplePulse.verified_pin);
  assert.equal(paid.final_target_key, "r2://geo/ft_91b.webp");
});

test("formatDirectionCardWhatsApp renders clean 2G card", () => {
  const msg = formatDirectionCardWhatsApp({
    shopName: "Blue Gate Tailors",
    presenceState: "at_shop",
    zone: "Oba Adesida",
    rawAnchorText: "Opp former Skye Bank",
    subAddress: { building: "Adegoke Plaza", floor: "1", unit: "Shop 14" },
    humanProxy: { cue: "Mama Titi POS" },
    frictionTags: ["bike_restricted"],
    shortUrl: "https://i.intitech.dev/d/abc123",
  });
  assert.match(msg, /\*Blue Gate Tailors\*/);
  assert.match(msg, /At the shop right now/);
  assert.match(msg, /Adegoke Plaza, Floor 1, Shop 14/);
  assert.match(msg, /https:\/\/i\.intitech\.dev\/d\/abc123/);
});

test("aggregateAliases promotes only >= 2 distinct actors and preserves ghost landmarks", () => {
  const promoted = aggregateAliases([
    { ...samplePulse, actor_id: "u1" },
    { ...samplePulse, actor_id: "u2", source_app: "iwe-oja" },
    { ...samplePulse, actor_id: "u3", raw_anchor_text: "Single uncorroborated spot" },
  ]);
  assert.equal(promoted.length, 1);
  assert.equal(promoted[0].alias_kind, "ghost_landmark");
  assert.equal(promoted[0].source_app_count, 2);
  assert.equal(promoted[0].distinct_actor_cnt, 2);
});

test("computeCellHealth detects indoor drift and network dead zones", () => {
  const pulses = Array.from({ length: 5 }, (_, i) => ({
    ...samplePulse,
    pulse_id: `p-${i}`,
    verified_pin: { lat: 7.25, lng: 5.19, accuracy_m: 60, encrypted: true },
    sync_telemetry: { queued_offline: true, retry_count: 3, offline_duration_ms: 90000 },
  }));
  const health = computeCellHealth(pulses)[samplePulse.h3_res9];
  assert.equal(health.drift_flag, 1);
  assert.equal(health.dead_zone_flag, 1);
  assert.equal(health.median_accuracy_m, 60);

  const normalScore = computeIntegrityScore({ ip_region_match: false, accuracy_m: 100 });
  const driftScore = computeIntegrityScore({ ip_region_match: false, accuracy_m: 100 }, health);
  assert.ok(driftScore > normalScore);
});

test("latLngToGridKey produces deterministic compact fallback IDs", () => {
  assert.equal(latLngToGridKey(7.25256, 5.19312, 9), latLngToGridKey(7.25259, 5.19311, 9));
  assert.notEqual(latLngToGridKey(7.25, 5.19, 9), latLngToGridKey(6.52, 3.38, 9));
});
