---
title: Proxy-Proof Campus Attendance on Budget Android Phones: Acoustic Beacons and CGNAT-Aware Integrity Scoring
published: true
tags: dotnet, csharp, security, webdev
canonical_url: https://intitech.dev/work/viidii.html
---

Taking attendance in a 300-seat Nigerian university lecture hall breaks textbook geofencing almost immediately.

Under corrugated iron roofs and thick concrete walls, budget Android GPS routinely drifts 40 to 80 meters. Worse, campus mobile networks run heavy carrier-grade NAT (CGNAT), so two students sitting side by side can show completely different IP addresses and regions.

When I built **[VIIDII](https://viidii.app)** (**Intisor Abdulawwal (INTITECH)**), hard-blocking a student over a single noisy GPS reading or IP mismatch was a non-starter.

## Weighted Multi-Signal Integrity (`PresenceIntegrityScorer.cs`)

Instead of binary pass/fail geofencing, VIIDII computes a deterministic `0` to `100` weighted score across physical and telemetry signals:

- **Acoustic proof first:** Direct room-beacon match contributes `+50`; acoustic relay hop contributes `+40`.
- **GPS as a soft signal:** Accuracy and distance add weight rather than acting as a single brittle gate.
- **IP relation normalized:** Exact match, subnet match, different IP, or unknown are treated softly so CGNAT mobile users are never falsely penalized.
- **Mock-GPS and teleport checks:** Implausible travel speeds above `120 km/h` between server-recorded fixes flag suspicious spoofing attempts.
- **Three clear outcomes:** `verified` (`>= 70`), `review` (`>= 40`), or `suspicious` (`< 40`).

## Passive Indoor Drift Detection

Through `GeoPulseEmitter.cs`, VIIDII maps attendance integrity results, GPS accuracy, and offline sync retries into append-only `place_pulse.v1` events (`TrustTier: "internal_audit"`). Over time, concrete lecture halls with consistently high median GPS error automatically get flagged as indoor drift cells, letting the scorer soften GPS penalties while prioritizing acoustic and QR fallback anchors.

## Zero-Install Check-In

Students should not have to download a 60 MB APK just to mark attendance during a 2-minute window. VIIDII serves a fast web check-in flow at `/join`, backed by `.NET 10`, SignalR, PostgreSQL, and low-bandwidth audio (`< 50 kbps`).

Live platform: [viidii.app](https://viidii.app) | Case study: [intitech.dev/work/viidii.html](https://intitech.dev/work/viidii.html) | GitHub: [github.com/intisor](https://github.com/intisor)
