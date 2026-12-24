# AfriHex & Nigerian Addressing Landscape — Architectural Insights for INTITECH

Date: 2026-12-24  
Status: Research & Architecture Reference (No unbuilt claims treated as shipped)

---

## 1. The Landscape: Why Each Player Exists (And What We Can Learn)

| Player | Core Problem Solved | Architectural Mechanism | Key Lesson for INTITECH |
| :--- | :--- | :--- | :--- |
| **AfriHex** (Ghana) | Western street-number geocoding breaks in West Africa (*"Unnamed Road"*). | Landmark-first NLP parser + reverse geocoding into rider-speak + **Hexagonal spatial grid (H3-style)** + bridge proxy over **GhanaPostGPS** + local transport profiles (`okada`, foot, truck) + **device-integrity check** (mock-GPS / IP-to-GPS mismatch) -> signed certificate. | **Bridge, don't replace.** Don't fight official systems; wrap rigid IDs in human-friendly interfaces and cheap spatial indexing. |
| **NIPOST Digital Alphanumeric Postcode** (Nigeria, launched Oct 1, 2026) | Official national Digital Public Infrastructure (DPI) for building-level addressing. | Geo-enabled lookup & reverse-geocoding API returning standardized building codes. | Strong **optional background ID** to store when available, but **never make it a required front-door field**—everyday users and riders still speak in landmarks. |
| **OkHi** (Kenya / Nigeria — Interswitch, Stanbic IBTC) | KYC & residency verification when utility bills don't exist. | **"Smart address" triad:** GPS pin + **photo of the gate/entrance** + short text instructions; ~48h passive location-signal proof for fintech KYC. | For real-world pickups/deliveries, **a photo of the gate/shopfront beats 10 lines of text**. One photo removes *"I'm at the junction, which house?"* calls. |
| **VerifyMe / QoreID** (Nigeria) | A postcode proves a *building* exists, not *who* lives or works there. | Hybrid digital intelligence layered on top of 30,000+ physical field agents verifying physical presence. | High-trust workflows combine **digital telemetry + verifiable human/field checkpoints**—never blind trust in one API call. |
| **The Default Nigerian Stack** | Delivery & pickup without formal addressing. | Google Maps API + internal rider notes + *"call me when you reach junction"*. | Google Maps billing punishes small apps; **Leaflet + OpenStreetMap** covers 95% of pin-drop UIs at $0. |

---

## 2. Six Concrete Patterns Mapped to INTITECH Systems

### Pattern A: Hexagonal Spatial Index (`H3`) — Shared Key for `Eloni` → `Iwe Oja` → `Kilanje`
- **Problem:** String names fail across apps (`"Oja Oba"` vs `"Oba Adesida"` vs `"Akure South"`). PostGIS adds infra weight.
- **Mechanism:** Collapse any `(lat, lng)` into a single lightweight **Uber H3** cell ID (`h3_res7` ~5 km for city/price bands; `h3_res8` ~1.2 km for neighborhood stall lookups).
- **Query:** Replace expensive geospatial radius math with a plain indexed SQL lookup:
  ```sql
  WHERE h3_cell IN (?, ?, ?, ?, ?, ?, ?) -- user cell + 6 k=1 neighbors
  ```
- **Where it lands:**
  - **Eloni (`oja-prices`):** Tag each market/retail observation with `h3_cell` inside `prices_snapshot.json`.
  - **Iwe Oja:** Tag each shop stall with `h3_cell` once at onboarding.
  - **Kilanje:** Find nearby Eloni prices and in-stock Iwe Oja vendors in <1ms on SQLite or Postgres.

### Pattern B: "Landmark + Gate Photo + Pin" (Leaflet, $0 Maps Billing) — `ZikFash` & `Iwe Oja`
- **Mechanism:** Three lightweight fields instead of rigid Western `Street / Apt / Zip`:
  1. `leaflet_lat`, `leaflet_lng` (optional draggable pin via **Leaflet** — zero Google Maps key/billing risk)
  2. `landmark_note` (free text: *"Beside Zenith Bank, 2nd shop after yellow gate"*)
  3. `storefront_photo_url` (borrowed from **OkHi** — single compressed photo of the shopfront/gate for instant visual recognition)
  4. `nipost_code` (optional background field — never required!)
- **Payoff:** Works identically inside WhatsApp share cards for dispatch riders and customer pickup pages.

### Pattern C: Signed "Proof-of-Presence" + Anti-Spoofing Integrity — `VIIDII`
- **Borrowed from AfriHex Verify + OkHi:**
  - Check for **mock-GPS / fake-location indicators**, **IP-to-GPS rough region mismatch**, and abnormal clock skew before trusting a location ping.
  - Bundle verified presence signals (rotating SignalR pulse + geofence + integrity score + timestamp) into a **cryptographically signed Attendance Certificate** (same ECDSA P-256 receipt pattern already built in `SitePulse MEP`).
- **Key Rule:** Soft-degrade confidence weight when indoor concrete causes GPS drift rather than falsely locking out real students.

### Pattern D: Rider-Friendly Reverse Text (No NLP Needed) — `Iwe Oja` & `ZikFash`
- AfriHex invests heavily in NLP parsing for *"opposite X, behind Y"*.
- **Simpler INTITECH take:** Store `landmark_note` verbatim as entered by the human (PLSE: preserve messy reality) and only render/share it alongside the pin + gate photo. Zero NLP maintenance burden.

### Pattern E: "Bridge, Don't Replace" — All Future Local Apps
- Official/rigid formats (`NIPOST` postcodes, bank PDF exports, thermal receipts, `WFP/HDX` wholesale sheets) stay as **optional background identifiers or ingestion adapters**.
- The human-facing UI always speaks in local reality (landmarks, dericas, *gbese*, WhatsApp voice notes, flash-drive backups).

### Pattern F: Physical Verification Layer — `SitePulse MEP` & `SnapPunch`
- Mirroring VerifyMe/QoreID's lesson (*"a code proves a building exists, not its condition"*): pairing QR/NFC/floorplan pins with **timestamped photos + device-signed reports** gives stakeholders audit confidence that spreadsheets cannot fake.

---

## 3. Anti-Scope Guardrails (What NOT to Build)

- **Do NOT build a full Nigerian mapping, geocoding, or okada-routing API.** That is a 3-year data-operations company, not a side feature.
- **Do NOT force NIPOST postcodes as required fields** in any user onboarding form.
- **Do NOT add Google Maps billing dependencies** where free Leaflet + OpenStreetMap + static pin links work.
- **Do NOT integrate all 11 INTITECH apps at once.** Keep integration focused on the single natural commodity flywheel: **`Eloni` → `Iwe Oja` → `Kilanje`**.

---

## 4. Prioritized Low-Effort Implementation Queue

1. **Quickest Win (`Eloni`):** Add optional `h3_cell` (`res7`/`res8`) field to the snapshot schema (`prices_snapshot.json`) + a tiny `k_ring(cell, 1)` lookup helper.
2. **High-Impact UX (`ZikFash`):** Add a zero-cost Leaflet Workshop Locator Card (`landmark_note` + optional `storefront_photo` + optional `nipost_code`) for WhatsApp sharing.
3. **Security Upgrade (`VIIDII`):** Add mock-GPS / IP-mismatch integrity signals into the weighted presence score and export signed ECDSA attendance receipts.
