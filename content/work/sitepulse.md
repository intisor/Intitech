---
slug: sitepulse
title: SitePulse MEP
seoTitle: SitePulse MEP · Edge Telemetry, 3D Digital Twin & BOQ Margin Engine · INTITECH
description: Offline-first MEP field operations platform combining ESP32-S3 Modbus firmware, Android field capture, .NET 10 Minimal API + SQLite WAL/TimescaleDB, Three.js 3D twin, and Nigerian BOQ margin-drift protection.
headline: Zero-internet plant-room telemetry and Naira BOQ margin protection.
lede: Plant rooms have concrete walls that kill mobile data, and Naira FX swings wipe out contractor margins between quote and procurement. SitePulse MEP unifies a 48-byte BLE probe protocol, an offline Android field app, a .NET 10 API, and a live Lagos material-price drift engine.
constraints:
  - zero-internet plant rooms
  - 48-byte BLE 5.0 wire frames
  - volatile NGN/USD material pricing
  - cryptographic SLA proof
role: Systems & Full-Stack Engineer
surface: Firmware · Android · .NET 10 · Web 3D
data: SQLite WAL · TimescaleDB · SignalR · BLE
statusLabel: Built
statusClass: built
statusNote: "full-stack build + HIL verifier"
ogImage: work-sitepulse.png
prevSlug: viidii
prevTitle: VIIDII
nextSlug: iwe-oja
nextTitle: Iwe Oja
---

## 01 / Reality

Mechanical, electrical, and plumbing (MEP) teams in Nigeria face two daily failure modes. On-site, plant rooms sit in basements where cellular data dies, so equipment faults are judged by holding a screwdriver to a bearing with zero audit trail. Commercially, material prices shift faster than fixed-price Bills of Quantities (BOQ), silently turning profitable contracts into losses before procurement finishes.

SitePulse MEP treats both as one connected systems problem: **capture verified telemetry and inspections offline, and tie field reality directly to live cost exposure.**

## 02 / System Architecture

Four cooperating subsystems share a strict binary/JSON contract: an **ESP32-S3** Modbus probe buffering 10,000 frames locally, a native **Kotlin/Compose Android** field app with Room + on-device ECDSA P-256 PDF signing, a **.NET 10 Minimal API** (`SitePulse.Api`) backed by **SQLite WAL / PostgreSQL 17 + TimescaleDB**, and a **React + Three.js** 3D digital twin & BOQ margin console fed over **SignalR**.

<figure class="figure">
<svg viewBox="0 0 640 250" role="img" aria-label="SitePulse MEP 4-tier architecture: ESP32-S3 Probe over BLE to Android Field App, syncing idempotently to .NET 10 SitePulse.Api, SQLite WAL / TimescaleDB, and React Three.js Digital Twin via SignalR.">
  <defs>
    <marker id="sp-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--ink)"/>
    </marker>
    <marker id="sp-acc" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)"/>
    </marker>
  </defs>

  <!-- Edge Boundary -->
  <rect x="10" y="16" width="290" height="218" rx="6" fill="none" stroke="var(--accent)" stroke-width="1.2" stroke-dasharray="4 3"/>
  <text x="20" y="32" fill="var(--accent)" font-family="ui-monospace, monospace" font-size="8.5" font-weight="600">ZERO-INTERNET PLANT ROOM (EDGE)</text>

  <rect x="22" y="48" width="122" height="106" rx="4" fill="var(--surface, #fff)" stroke="var(--ink)" stroke-width="1.2"/>
  <text x="83" y="70" text-anchor="middle" fill="var(--ink)" font-family="ui-monospace, monospace" font-size="10" font-weight="600">ESP32-S3 Probe</text>
  <text x="83" y="88" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">RS485 Modbus RTU</text>
  <text x="83" y="102" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">10k Ring Buffer</text>
  <text x="83" y="116" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">Thermal Cutoff Relay</text>
  <text x="83" y="134" text-anchor="middle" fill="var(--accent)" font-family="ui-monospace, monospace" font-size="8" font-weight="600">48B BLE Frame</text>

  <rect x="166" y="48" width="122" height="106" rx="4" fill="var(--surface, #fff)" stroke="var(--ink)" stroke-width="1.2"/>
  <text x="227" y="70" text-anchor="middle" fill="var(--ink)" font-family="ui-monospace, monospace" font-size="10" font-weight="600">Android Field</text>
  <text x="227" y="88" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">Kotlin · Room DB</text>
  <text x="227" y="102" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">QR/NFC + Meter OCR</text>
  <text x="227" y="116" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">ECDSA P-256 PDF</text>
  <text x="227" y="134" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">WorkManager Sync</text>

  <line x1="144" y1="101" x2="163" y2="101" stroke="var(--accent)" stroke-width="1.3" marker-end="url(#sp-acc)"/>

  <rect x="22" y="174" width="266" height="44" rx="4" fill="var(--surface, #fff)" stroke="var(--rule-strong)" stroke-width="1"/>
  <text x="155" y="193" text-anchor="middle" fill="var(--ink)" font-family="ui-monospace, monospace" font-size="9">On-Device FFT &amp; ISO 20816 Scoring</text>
  <text x="155" y="208" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">UUIDv7 Idempotent Telemetry Packets</text>

  <!-- Core API -->
  <rect x="330" y="48" width="144" height="106" rx="4" fill="var(--surface, #fff)" stroke="var(--ink)" stroke-width="1.4"/>
  <text x="402" y="70" text-anchor="middle" fill="var(--ink)" font-family="ui-monospace, monospace" font-size="10.5" font-weight="600">SitePulse.Api</text>
  <text x="402" y="88" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">.NET 10 Minimal API</text>
  <text x="402" y="102" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">NERC/NEMA Fault Engine</text>
  <text x="402" y="116" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">BOQ Margin-Drift Calc</text>
  <text x="402" y="134" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">SignalR Alert Hub</text>

  <rect x="330" y="174" width="144" height="44" rx="4" fill="var(--surface, #fff)" stroke="var(--ink)" stroke-width="1.2"/>
  <text x="402" y="193" text-anchor="middle" fill="var(--ink)" font-family="ui-monospace, monospace" font-size="9.5" font-weight="600">SQLite WAL / Timescale</text>
  <text x="402" y="208" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">Dapper · Time-Series</text>

  <!-- Web Twin -->
  <rect x="500" y="48" width="128" height="106" rx="4" fill="var(--surface, #fff)" stroke="var(--ink)" stroke-width="1.2"/>
  <text x="564" y="70" text-anchor="middle" fill="var(--ink)" font-family="ui-monospace, monospace" font-size="10" font-weight="600">Web 3D Twin</text>
  <text x="564" y="88" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">React 19 · Three.js</text>
  <text x="564" y="102" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">Parametric 3D MEP</text>
  <text x="564" y="116" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">BOQ Drift Console</text>
  <text x="564" y="134" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">/verify/:hash Portal</text>

  <rect x="500" y="174" width="128" height="44" rx="4" fill="var(--surface, #fff)" stroke="var(--rule-strong)" stroke-width="1"/>
  <text x="564" y="193" text-anchor="middle" fill="var(--ink)" font-family="ui-monospace, monospace" font-size="9">Price Scraper</text>
  <text x="564" y="208" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">Lagos FX + ±35% Filter</text>

  <path d="M288 101 L327 101" stroke="var(--ink)" stroke-width="1.2" marker-end="url(#sp-arr)"/>
  <path d="M402 154 L402 171" stroke="var(--ink)" stroke-width="1.2" marker-end="url(#sp-arr)"/>
  <path d="M474 101 L497 101" stroke="var(--ink)" stroke-width="1.2" marker-end="url(#sp-arr)"/>
  <path d="M500 196 L477 196" stroke="var(--rule-strong)" stroke-width="1.1" marker-end="url(#sp-arr)"/>
</svg>
<figcaption>Fig. 01 — SitePulse MEP 4-tier architecture bridging ESP32-S3 Modbus hardware, offline Android capture, .NET 10 API, and Three.js digital twin.</figcaption>
</figure>

## 03 / Wire Protocol & BOQ Drift Pipeline

To survive zero-internet rooms without corruption, the probe packs readings into an exact **48-byte binary wire frame** guarded by **CRC16** inside a 10,000-slot LittleFS ring buffer, verified by `tools/firmware-sim/verify_protocol.py`. On the commercial side, weekly Lagos vendor scrapes pass through a **±35% outlier quarantine** before updating BOQ margin-drift alerts so a single broken storefront price never triggers a false panic.

<figure class="figure">
<svg viewBox="0 0 640 140" role="img" aria-label="BOQ Margin-Drift and Outlier Quarantine Algorithm: Public FX feed plus Lagos storefront scraper into plus-minus 35 percent outlier quarantine, rolling benchmark, and BOQ margin alert.">
  <defs>
    <marker id="sb-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--ink)"/>
    </marker>
    <marker id="sb-acc" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)"/>
    </marker>
  </defs>

  <rect x="14" y="24" width="132" height="54" rx="4" fill="var(--surface, #fff)" stroke="var(--ink)" stroke-width="1.2"/>
  <text x="80" y="46" text-anchor="middle" fill="var(--ink)" font-family="ui-monospace, monospace" font-size="9.5" font-weight="600">FX + Store Scraper</text>
  <text x="80" y="62" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">open.er-api · Woo JSON</text>

  <rect x="176" y="24" width="138" height="54" rx="4" fill="var(--surface, #fff)" stroke="var(--accent)" stroke-width="1.3"/>
  <text x="245" y="46" text-anchor="middle" fill="var(--accent)" font-family="ui-monospace, monospace" font-size="9.5" font-weight="600">±35% Quarantine</text>
  <text x="245" y="62" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">Rejects bad parses</text>

  <rect x="344" y="24" width="132" height="54" rx="4" fill="var(--surface, #fff)" stroke="var(--ink)" stroke-width="1.2"/>
  <text x="410" y="46" text-anchor="middle" fill="var(--ink)" font-family="ui-monospace, monospace" font-size="9.5" font-weight="600">BOQ Re-Pricer</text>
  <text x="410" y="62" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">Quoted vs Live NGN</text>

  <rect x="506" y="24" width="120" height="54" rx="4" fill="var(--surface, #fff)" stroke="var(--ink)" stroke-width="1.4"/>
  <text x="566" y="46" text-anchor="middle" fill="var(--ink)" font-family="ui-monospace, monospace" font-size="9.5" font-weight="600">Margin Alert</text>
  <text x="566" y="62" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">SignalR + ECDSA PDF</text>

  <line x1="146" y1="51" x2="173" y2="51" stroke="var(--ink)" stroke-width="1.2" marker-end="url(#sb-arr)"/>
  <line x1="314" y1="51" x2="341" y2="51" stroke="var(--ink)" stroke-width="1.2" marker-end="url(#sb-arr)"/>
  <line x1="476" y1="51" x2="503" y2="51" stroke="var(--ink)" stroke-width="1.2" marker-end="url(#sb-arr)"/>

  <path d="M245 78 L245 106 L278 106" fill="none" stroke="var(--accent)" stroke-width="1.1" stroke-dasharray="3 2" marker-end="url(#sb-acc)"/>
  <text x="286" y="110" fill="var(--accent)" font-family="ui-monospace, monospace" font-size="8">Quarantined for review (zero silent corruption)</text>
</svg>
<figcaption>Fig. 02 — BOQ margin-drift pipeline with ±35% outlier quarantine preventing broken storefront scrapes from corrupting live quotes.</figcaption>
</figure>

## 04 / Evidence

| Property | State | Basis |
| :--- | :--- | :--- |
| `.NET 10` API test suite (`Auth`, `BOQ`, `PipeTrace3D`, `TelemetrySync`) | Implemented | `tests/SitePulse.Api.Tests` |
| 48-byte BLE CRC16 & 10k ring-buffer HIL verifier | Implemented | `tools/firmware-sim/verify_protocol.py` |
| On-device ECDSA P-256 SLA PDF signing | Implemented | `src/mobile-field` Android APK |
| Three.js 3D plant-room digital twin + SignalR alerts | Implemented | `src/web-twin` React/Vite build |
| Hardware calibration against $5k analyzer | <span class="target">Target</span> | Reference calibration pending |

## 05 / Limits & Trade-offs

- **Phone sensors are trend detectors, not lab transducers:** Until a one-point reference calibration curve is profiled per handset, phone acoustic/vibration readings are labeled explicitly as trend indicators on every exported certificate.
- **SQLite WAL default + TimescaleDB optional:** Defaulting to embedded SQLite WAL lets any engineer boot the entire API with zero Docker overhead, while keeping PostgreSQL 17 + TimescaleDB ready for multi-site telemetry retention.

## 06 / Links

- Full engineering specification suite: 17 ISO/IEEE architecture & threat-model docs in `ConTech/docs/`.
- Status: Internal R&D build (backend, Android APK, firmware simulator, and 3D web twin compiled and tested locally).
