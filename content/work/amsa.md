---
slug: amsa
title: AMSA Reporting
seoTitle: AMSA Reporting System · 4-Tier State Machine & RBAC API · INTITECH
description: ASP.NET Core and Blazor Server reporting platform serving 2,000+ members across 50+ organizational units with JWT/RBAC scoping and an explicit approval state machine.
headline: WhatsApp PDF chaos replaced by a 4-tier RBAC reporting state machine.
lede: Compiling periodic reports across 50+ organizational units used to take two weeks of chasing PDFs and spreadsheets over WhatsApp. AMSA Reporting replaced informal handoffs with an ASP.NET Core API, role-scoped permissions, and an explicit approval state machine—cutting turnaround to two days.
constraints:
  - 50+ organizational units
  - 2,000+ members represented
  - strict tier visibility (RBAC)
  - zero lost review handoffs
role: Backend Engineer
surface: Web (Blazor Server + REST API)
data: SQL Server · EF Core · JWT · RBAC
statusLabel: Internal
statusClass: internal
statusNote: "deployed across 50+ units"
ogImage: work-amsa.png
prevSlug: iwe-oja
prevTitle: Iwe Oja
nextSlug: lendloop
nextTitle: LendLoop
---

## 01 / Reality

Across 50+ chapters and units serving 2,000+ members, monthly reporting ran on WhatsApp attachments, forwarded Word docs, and manual Excel copy-pasting. Nobody could see which unit had submitted, which report was stuck in zonal review, or why compilation took two full weeks every cycle.

The technical fix was not "a prettier form"—it was **turning informal hierarchy rules into an explicit server-enforced state machine and role boundary.**

## 02 / System Architecture

Unit leads, zonal reviewers, and central executives authenticate against an **ASP.NET Core** backend issuing scoped **JWT** claims. Every query filters rows by organizational hierarchy (`UnitId` / `ZoneId` / `National`), so a unit lead can never read or mutate another chapter's reports, backed by **SQL Server** and **EF Core**.

<figure class="figure">
<svg viewBox="0 0 640 215" role="img" aria-label="AMSA Reporting Architecture: Unit Leads, Zonal Reviewers, and National Execs authenticating via JWT/RBAC Policy Layer into ASP.NET Core State Machine Services and SQL Server.">
  <defs>
    <marker id="am-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--ink)"/>
    </marker>
    <marker id="am-acc" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)"/>
    </marker>
  </defs>

  <rect x="14" y="20" width="134" height="44" rx="4" fill="var(--surface, #fff)" stroke="var(--ink)" stroke-width="1.1"/>
  <text x="81" y="39" text-anchor="middle" fill="var(--ink)" font-family="ui-monospace, monospace" font-size="9.5" font-weight="600">50+ Unit Leads</text>
  <text x="81" y="53" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">Scope: Own UnitId</text>

  <rect x="14" y="84" width="134" height="44" rx="4" fill="var(--surface, #fff)" stroke="var(--ink)" stroke-width="1.1"/>
  <text x="81" y="103" text-anchor="middle" fill="var(--ink)" font-family="ui-monospace, monospace" font-size="9.5" font-weight="600">Zonal Reviewers</text>
  <text x="81" y="117" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">Scope: Assigned Zone</text>

  <rect x="14" y="148" width="134" height="44" rx="4" fill="var(--surface, #fff)" stroke="var(--ink)" stroke-width="1.1"/>
  <text x="81" y="167" text-anchor="middle" fill="var(--ink)" font-family="ui-monospace, monospace" font-size="9.5" font-weight="600">National Execs</text>
  <text x="81" y="181" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">Scope: Global Rollup</text>

  <!-- Policy Gate -->
  <rect x="188" y="34" width="130" height="144" rx="4" fill="var(--surface, #fff)" stroke="var(--accent)" stroke-width="1.3"/>
  <text x="253" y="62" text-anchor="middle" fill="var(--accent)" font-family="ui-monospace, monospace" font-size="10" font-weight="600">JWT + RBAC</text>
  <text x="253" y="80" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">Role Claims</text>
  <text x="253" y="96" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">Org-Unit Scoping</text>
  <text x="253" y="112" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">DI-Safe Auth</text>
  <text x="253" y="138" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">Zero UI-Only Gates</text>

  <!-- Core Service -->
  <rect x="352" y="34" width="140" height="144" rx="4" fill="var(--surface, #fff)" stroke="var(--ink)" stroke-width="1.4"/>
  <text x="422" y="62" text-anchor="middle" fill="var(--ink)" font-family="ui-monospace, monospace" font-size="10" font-weight="600">ASP.NET Core API</text>
  <text x="422" y="84" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">Workflow Engine</text>
  <text x="422" y="102" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">Transition Guards</text>
  <text x="422" y="120" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">Executive Rollups</text>
  <text x="422" y="138" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">Audit History</text>

  <!-- DB -->
  <rect x="524" y="64" width="102" height="84" rx="4" fill="var(--surface, #fff)" stroke="var(--ink)" stroke-width="1.2"/>
  <text x="575" y="94" text-anchor="middle" fill="var(--ink)" font-family="ui-monospace, monospace" font-size="10" font-weight="600">SQL Server</text>
  <text x="575" y="112" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">EF Core</text>
  <text x="575" y="126" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">Reports · Logs</text>

  <path d="M148 42 L185 68" stroke="var(--ink)" stroke-width="1.1" marker-end="url(#am-arr)"/>
  <path d="M148 106 L185 106" stroke="var(--ink)" stroke-width="1.1" marker-end="url(#am-arr)"/>
  <path d="M148 170 L185 144" stroke="var(--ink)" stroke-width="1.1" marker-end="url(#am-arr)"/>
  <line x1="318" y1="106" x2="349" y2="106" stroke="var(--accent)" stroke-width="1.3" marker-end="url(#am-acc)"/>
  <line x1="492" y1="106" x2="521" y2="106" stroke="var(--ink)" stroke-width="1.2" marker-end="url(#am-arr)"/>
</svg>
<figcaption>Fig. 01 — AMSA Reporting hierarchy and server-enforced JWT/RBAC scoping boundary across 50+ organizational units.</figcaption>
</figure>

## 03 / Approval State Machine

Every report moves through strictly guarded transitions. Invalid jumps (such as a unit lead directly approving their own draft or editing an already-approved submission) are rejected inside the service layer, while reviewer feedback loops cleanly back to `Returned` with a mandatory reason.

<figure class="figure">
<svg viewBox="0 0 640 140" role="img" aria-label="Report approval state machine: Draft to Submitted to ZonalReview to Approved, with Returned loop back to Draft.">
  <defs>
    <marker id="as-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--ink)"/>
    </marker>
    <marker id="as-acc" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)"/>
    </marker>
  </defs>

  <rect x="24" y="34" width="106" height="40" rx="20" fill="var(--surface, #fff)" stroke="var(--ink)" stroke-width="1.2"/>
  <text x="77" y="58" text-anchor="middle" fill="var(--ink)" font-family="ui-monospace, monospace" font-size="10" font-weight="600">Draft</text>

  <rect x="176" y="34" width="116" height="40" rx="20" fill="var(--surface, #fff)" stroke="var(--ink)" stroke-width="1.2"/>
  <text x="234" y="58" text-anchor="middle" fill="var(--ink)" font-family="ui-monospace, monospace" font-size="10">Submitted</text>

  <rect x="338" y="34" width="124" height="40" rx="20" fill="var(--surface, #fff)" stroke="var(--ink)" stroke-width="1.2"/>
  <text x="400" y="58" text-anchor="middle" fill="var(--ink)" font-family="ui-monospace, monospace" font-size="10">Under Review</text>

  <rect x="508" y="34" width="108" height="40" rx="20" fill="var(--surface, #fff)" stroke="var(--ink)" stroke-width="1.6"/>
  <text x="562" y="58" text-anchor="middle" fill="var(--ink)" font-family="ui-monospace, monospace" font-size="10" font-weight="600">Approved</text>

  <line x1="130" y1="54" x2="173" y2="54" stroke="var(--ink)" stroke-width="1.2" marker-end="url(#as-arr)"/>
  <line x1="292" y1="54" x2="335" y2="54" stroke="var(--ink)" stroke-width="1.2" marker-end="url(#as-arr)"/>
  <line x1="462" y1="54" x2="505" y2="54" stroke="var(--ink)" stroke-width="1.2" marker-end="url(#as-arr)"/>

  <!-- Returned loop -->
  <path d="M400 74 C400 120, 77 120, 77 77" fill="none" stroke="var(--accent)" stroke-width="1.2" stroke-dasharray="4 3" marker-end="url(#as-acc)"/>
  <rect x="190" y="98" width="104" height="22" rx="11" fill="var(--surface, #fff)" stroke="var(--accent)" stroke-width="1"/>
  <text x="242" y="113" text-anchor="middle" fill="var(--accent)" font-family="ui-monospace, monospace" font-size="8.5" font-weight="600">Returned (note)</text>
</svg>
<figcaption>Fig. 02 — Four-state reporting workflow eliminating lost WhatsApp handoffs and enforcing reviewer comments on returns.</figcaption>
</figure>

## 04 / Evidence

| Property | State | Basis |
| :--- | :--- | :--- |
| Report turnaround time | 2 weeks → 2 days | 86% reduction across 50+ units |
| Organizational scale | 2,000+ members | Active internal deployment |
| JWT + RBAC hierarchy scoping | Implemented | ASP.NET Core policy handlers |
| Root-cause Blazor/DI auth scoping fixes | Implemented | Resolved scoped-service leaks |

## 05 / Limits & Trade-offs

- **Blazor Server over SPA:** Choosing Blazor Server eliminated duplicate client/server DTO plumbing and accelerated delivery for an internal portal, accepting a persistent SignalR connection requirement in return.

## 06 / Links

- Deployment: Internal organizational system (`AMSA-Report-System`).
