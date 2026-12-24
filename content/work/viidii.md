---
slug: viidii
title: VIIDII
seoTitle: VIIDII · Low-Bandwidth Classroom & Verified Attendance · INTITECH
description: Hybrid attendance-compliance platform built on .NET 10, SignalR, WebRTC (<50 kbps), and PostgreSQL supporting 5,000+ concurrent check-ins with cryptographic proof-of-presence.
headline: Paper roll calls and proxy signing replaced by verified live presence.
lede: Calling 400 names in a university lecture hall burns 20 minutes and invites proxy signing. VIIDII combines low-bandwidth WebRTC audio (<50 kbps), rotating presence pulses, geofencing, and atomic PostgreSQL check-in writes.
constraints:
  - 400+ students in 3-minute bursts
  - campus 3G congestion (<50 kbps)
  - proxy attendance abuse
  - zero lost session state
role: Architect & Backend Engineer
surface: Web & Mobile
data: PostgreSQL · .NET 10 · SignalR · WebRTC
statusLabel: Live
statusClass: live
statusNote: "[viidii.app ↗](https://viidii.app)"
ogImage: work-viidii.png
prevSlug: zikfash
prevTitle: ZikFash
nextSlug: sitepulse
nextTitle: SitePulse MEP
---

## 01 / Reality

University lecture halls routinely pack 300 to 500 students into a single room. Passing a paper sheet around takes half the lecture, produces illegible matric numbers, and lets one student sign for five absent friends.

Early prototypes leaned on in-memory session caching so check-ins felt instant—until a real lecture burst hit and a single process recycle wiped active attendance state. Moving the write path to indexed **PostgreSQL** transactions turned a fragile demo into an auditable institutional ledger.

## 02 / System Architecture

VIIDII runs on **.NET 10 Minimal APIs + SignalR** for real-time presence pulses, paired with an audio-first **WebRTC** channel tuned under 50 kbps for remote/overflow listeners. All check-in mutations commit atomically to **PostgreSQL** with composite indexes on `(session_id, student_id)` so bursty lecture windows stay near ~150ms latency.

<figure class="figure">
<svg viewBox="0 0 640 245" role="img" aria-label="VIIDII System Architecture: Student and Lecturer clients connected over WebRTC and SignalR to .NET 10 API, PostgreSQL attendance ledger, and ML Kit / AI Companion.">
  <defs>
    <marker id="vd-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--ink)"/>
    </marker>
    <marker id="vd-acc" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)"/>
    </marker>
  </defs>

  <rect x="16" y="30" width="144" height="58" rx="4" fill="var(--surface, #fff)" stroke="var(--ink)" stroke-width="1.2"/>
  <text x="88" y="54" text-anchor="middle" fill="var(--ink)" font-family="ui-monospace, monospace" font-size="10.5" font-weight="600">Lecturer Console</text>
  <text x="88" y="70" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8.5">Opens Window · Rotates Token</text>

  <rect x="16" y="138" width="144" height="68" rx="4" fill="var(--surface, #fff)" stroke="var(--ink)" stroke-width="1.2"/>
  <text x="88" y="162" text-anchor="middle" fill="var(--ink)" font-family="ui-monospace, monospace" font-size="10.5" font-weight="600">Student Clients</text>
  <text x="88" y="178" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8.5">Geofence + ML Kit Face Check</text>
  <text x="88" y="192" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8.5">WebRTC Audio (&lt;50 kbps)</text>

  <rect x="218" y="34" width="188" height="172" rx="5" fill="var(--surface, #fff)" stroke="var(--ink)" stroke-width="1.4"/>
  <text x="312" y="58" text-anchor="middle" fill="var(--ink)" font-family="ui-monospace, monospace" font-size="11" font-weight="600">.NET 10 Core Backend</text>
  <line x1="232" y1="68" x2="392" y2="68" stroke="var(--rule)"/>
  <text x="312" y="88" text-anchor="middle" fill="var(--accent)" font-family="ui-monospace, monospace" font-size="9" font-weight="600">SignalR Presence Hub</text>
  <text x="312" y="106" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8.5">Rotating Challenge Pulse</text>
  <text x="312" y="128" text-anchor="middle" fill="var(--ink)" font-family="ui-monospace, monospace" font-size="9" font-weight="600">Check-In Endpoints</text>
  <text x="312" y="146" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8.5">Geofence · Token · Anti-Proxy</text>
  <text x="312" y="168" text-anchor="middle" fill="var(--ink)" font-family="ui-monospace, monospace" font-size="9" font-weight="600">Weighted Scoring Engine</text>
  <text x="312" y="186" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8.5">CSV / Senate Audit Export</text>

  <rect x="460" y="34" width="164" height="74" rx="4" fill="var(--surface, #fff)" stroke="var(--ink)" stroke-width="1.3"/>
  <text x="542" y="58" text-anchor="middle" fill="var(--ink)" font-family="ui-monospace, monospace" font-size="10.5" font-weight="600">PostgreSQL</text>
  <text x="542" y="74" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8.5">Unique (session_id, student_id)</text>
  <text x="542" y="90" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8.5">Atomic Check-In Transactions</text>

  <rect x="460" y="136" width="164" height="70" rx="4" fill="var(--surface, #fff)" stroke="var(--rule-strong)" stroke-width="1.1"/>
  <text x="542" y="160" text-anchor="middle" fill="var(--ink)" font-family="ui-monospace, monospace" font-size="10" font-weight="600">AI Class Companion</text>
  <text x="542" y="176" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8.5">Lecture Materials &amp; Summaries</text>
  <text x="542" y="190" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8.5">Async Post-Class Pipeline</text>

  <path d="M160 59 L214 59" stroke="var(--ink)" stroke-width="1.2" marker-end="url(#vd-arr)"/>
  <path d="M160 172 L214 172" stroke="var(--accent)" stroke-width="1.3" marker-end="url(#vd-acc)"/>
  <text x="187" y="165" text-anchor="middle" fill="var(--accent)" font-family="ui-monospace, monospace" font-size="8">Burst</text>

  <path d="M406 72 L456 72" stroke="var(--ink)" stroke-width="1.2" marker-end="url(#vd-arr)"/>
  <path d="M406 170 L456 170" stroke="var(--ink)" stroke-width="1.1" marker-end="url(#vd-arr)"/>
</svg>
<figcaption>Fig. 01 — VIIDII system architecture: SignalR rotating challenge hub, anti-proxy check-in validation, and indexed PostgreSQL persistence.</figcaption>
</figure>

## 03 / Proof-of-Presence & Anti-Proxy Pipeline

A single check-in button is trivial to game by texting a code over WhatsApp. VIIDII scores presence across **multiple weak signals** rather than relying on one brittle gate:

<figure class="figure">
<svg viewBox="0 0 640 165" role="img" aria-label="Anti-proxy verification pipeline: Rotating Time-Bound Token, Geofence Radius Check, Device/Face Verification, Atomic DB Upsert, and Weighted Presence Score.">
  <defs>
    <marker id="vp-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--ink)"/>
    </marker>
  </defs>

  <rect x="12" y="42" width="110" height="62" rx="4" fill="var(--surface, #fff)" stroke="var(--ink)" stroke-width="1.2"/>
  <text x="67" y="64" text-anchor="middle" fill="var(--ink)" font-family="ui-monospace, monospace" font-size="9.5" font-weight="600">1. Token Pulse</text>
  <text x="67" y="80" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">Short TTL window</text>
  <text x="67" y="92" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">Blocks late shares</text>

  <rect x="142" y="42" width="110" height="62" rx="4" fill="var(--surface, #fff)" stroke="var(--ink)" stroke-width="1.2"/>
  <text x="197" y="64" text-anchor="middle" fill="var(--ink)" font-family="ui-monospace, monospace" font-size="9.5" font-weight="600">2. Geofence</text>
  <text x="197" y="80" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">Hall radius check</text>
  <text x="197" y="92" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">GPS drift tolerance</text>

  <rect x="272" y="42" width="110" height="62" rx="4" fill="var(--surface, #fff)" stroke="var(--ink)" stroke-width="1.2"/>
  <text x="327" y="64" text-anchor="middle" fill="var(--ink)" font-family="ui-monospace, monospace" font-size="9.5" font-weight="600">3. Biometric</text>
  <text x="327" y="80" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">ML Kit liveness</text>
  <text x="327" y="92" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">On-device check</text>

  <rect x="402" y="42" width="108" height="62" rx="4" fill="var(--surface, #fff)" stroke="var(--accent)" stroke-width="1.3"/>
  <text x="456" y="64" text-anchor="middle" fill="var(--accent)" font-family="ui-monospace, monospace" font-size="9.5" font-weight="600">4. Atomic TX</text>
  <text x="456" y="80" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">PostgreSQL upsert</text>
  <text x="456" y="92" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">Zero double rows</text>

  <rect x="530" y="42" width="98" height="62" rx="4" fill="var(--surface, #fff)" stroke="var(--ink)" stroke-width="1.4"/>
  <text x="579" y="64" text-anchor="middle" fill="var(--ink)" font-family="ui-monospace, monospace" font-size="9.5" font-weight="600">5. Weighted</text>
  <text x="579" y="80" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">Presence score</text>
  <text x="579" y="92" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">Audit export</text>

  <line x1="122" y1="73" x2="139" y2="73" stroke="var(--ink)" stroke-width="1.2" marker-end="url(#vp-arr)"/>
  <line x1="252" y1="73" x2="269" y2="73" stroke="var(--ink)" stroke-width="1.2" marker-end="url(#vp-arr)"/>
  <line x1="382" y1="73" x2="399" y2="73" stroke="var(--ink)" stroke-width="1.2" marker-end="url(#vp-arr)"/>
  <line x1="510" y1="73" x2="527" y2="73" stroke="var(--ink)" stroke-width="1.2" marker-end="url(#vp-arr)"/>

  <text x="320" y="134" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8.5">Soft failure degrades confidence weight rather than hard-locking legitimate students with noisy GPS.</text>
</svg>
<figcaption>Fig. 02 — Multi-signal anti-proxy verification pipeline culminating in an atomic PostgreSQL upsert and weighted compliance score.</figcaption>
</figure>

## 04 / Evidence

| Property | State | Basis |
| :--- | :--- | :--- |
| PostgreSQL phased migration from in-memory cache | Implemented | Indexed session/check-in tables |
| 5,000+ concurrent user load path (~150ms query target) | Implemented | Production & load-tested queries |
| SignalR rotating presence pulses | Implemented | `Hubs/` in `VIIDII` repo |
| ML Kit facial verification + geofence checks | Implemented | Mobile check-in pipeline |
| Institutional senate CSV export | Implemented | Accumulated attendance export |

## 05 / Limits & Trade-offs

- **Indoor GPS drift:** Thick concrete lecture halls cause 30–80m GPS jitter. Treating geofence as a weighted signal rather than a hard binary block prevented locking out legitimate students sitting in the back row.
- **Persistence over raw RAM speed:** Moving active sessions out of memory added a few milliseconds per request, but eliminated catastrophic session wipes during deploys or restarts.

## 06 / Links

- Live platform: [viidii.app ↗](https://viidii.app)
