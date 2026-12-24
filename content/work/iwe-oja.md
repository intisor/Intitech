---
slug: iwe-oja
title: Iwe Oja & Oja Prices
seoTitle: Iwe Oja · Voice-First Market Ledger & Open Commodity Feed · INTITECH
description: Python FastAPI and faster-whisper voice-to-ledger service for Nigerian market traders in English, Pidgin, and Yoruba, paired with oja-prices open commodity feed and WER evaluation harness.
headline: Voice-first market bookkeeping built for Pidgin, Yoruba, and noisy stalls.
lede: Market traders will not tap 12 dropdowns while customers wait, and they will abandon any app that silently mishears 15k as 50k. Iwe Oja tests the hardest risk first: a Python FastAPI + faster-whisper pipeline with strict non-hallucination guarantees, paired with the open oja-prices commodity feed.
constraints:
  - code-switched English, Pidgin & Yoruba
  - noisy open-air markets
  - zero silent math errors
  - two-phone offline sync
role: Creator & Backend/AI Engineer
surface: Python FastAPI · PWA · Static Feed
data: faster-whisper · Pydantic · SQLite
statusLabel: Live
statusClass: live
statusNote: "[ojaprices.intitech.dev ↗](https://ojaprices.intitech.dev)"
ogImage: work.png
prevSlug: sitepulse
prevTitle: SitePulse MEP
nextSlug: amsa
nextTitle: AMSA Reporting
---

## 01 / Reality

Nigerian traders keep two mental books: **Ìwé Ọjà** (what they bought at the wholesale market in bags, cartons, and kegs—plus transport/offload costs) and **Ìwé Owó** (daily sales, cash vs. transfer, and customer credit/*gbese* in dericas and paint rubbers). Rigid POS apps fail because they demand clean SKU conversions up front.

Before building a full mobile UI, Iwe Oja isolated the single fatal technical risk: **can an offline-capable speech model accurately extract `{item, qty, amount, cash/credit}` from real English, Pidgin, and Yoruba voice lines without inventing missing numbers?**

## 02 / System Architecture

The Python backend (`iwe-oja/server/`) exposes a stateless **FastAPI** `POST /parse` endpoint backed by **faster-whisper (int8 CPU)** and strict **Pydantic** contracts (`server/app/models.py`). Alongside it, **oja-prices** (`ojaprices.intitech.dev`) compiles a static SQLite-backed Nigerian commodity price feed, and **KoraLoop** captures lightweight local-first user feedback.

<figure class="figure">
<svg viewBox="0 0 640 235" role="img" aria-label="Iwe Oja System Architecture: Voice clip to FastAPI and faster-whisper, rule extractor, Pydantic confidence validator, human review card, and companion oja-prices static feed.">
  <defs>
    <marker id="io-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--ink)"/>
    </marker>
    <marker id="io-acc" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)"/>
    </marker>
  </defs>

  <rect x="14" y="34" width="122" height="72" rx="4" fill="var(--surface, #fff)" stroke="var(--ink)" stroke-width="1.2"/>
  <text x="75" y="58" text-anchor="middle" fill="var(--ink)" font-family="ui-monospace, monospace" font-size="10" font-weight="600">Trader Voice</text>
  <text x="75" y="74" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">English · Pidgin</text>
  <text x="75" y="88" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">Yoruba clips</text>

  <rect x="166" y="24" width="154" height="92" rx="4" fill="var(--surface, #fff)" stroke="var(--ink)" stroke-width="1.4"/>
  <text x="243" y="46" text-anchor="middle" fill="var(--ink)" font-family="ui-monospace, monospace" font-size="10.5" font-weight="600">FastAPI /parse</text>
  <text x="243" y="64" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8.5">faster-whisper (int8)</text>
  <text x="243" y="80" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8.5">extract.py rules</text>
  <text x="243" y="96" text-anchor="middle" fill="var(--accent)" font-family="ui-monospace, monospace" font-size="8.5" font-weight="600">Pydantic strict bounds</text>

  <rect x="352" y="24" width="132" height="92" rx="4" fill="var(--surface, #fff)" stroke="var(--accent)" stroke-width="1.3"/>
  <text x="418" y="48" text-anchor="middle" fill="var(--accent)" font-family="ui-monospace, monospace" font-size="10" font-weight="600">Confidence Gate</text>
  <text x="418" y="66" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">Missing field = null</text>
  <text x="418" y="80" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">Price mismatch flag</text>
  <text x="418" y="94" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">needs_review = true</text>

  <rect x="512" y="34" width="116" height="72" rx="4" fill="var(--surface, #fff)" stroke="var(--ink)" stroke-width="1.2"/>
  <text x="570" y="58" text-anchor="middle" fill="var(--ink)" font-family="ui-monospace, monospace" font-size="10" font-weight="600">1-Tap Confirm</text>
  <text x="570" y="74" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">Offline Ledger</text>
  <text x="570" y="88" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">2-Phone Merge</text>

  <line x1="136" y1="70" x2="163" y2="70" stroke="var(--ink)" stroke-width="1.2" marker-end="url(#io-arr)"/>
  <line x1="320" y1="70" x2="349" y2="70" stroke="var(--accent)" stroke-width="1.3" marker-end="url(#io-acc)"/>
  <line x1="484" y1="70" x2="509" y2="70" stroke="var(--ink)" stroke-width="1.2" marker-end="url(#io-arr)"/>

  <!-- Companion Services -->
  <rect x="166" y="148" width="210" height="62" rx="4" fill="var(--surface, #fff)" stroke="var(--rule-strong)" stroke-width="1.1"/>
  <text x="271" y="170" text-anchor="middle" fill="var(--ink)" font-family="ui-monospace, monospace" font-size="10" font-weight="600">eval/ WER Harness</text>
  <text x="271" y="186" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">10-clip EN/PCM/YO benchmark</text>
  <text x="271" y="199" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">WER · Field Acc · Full-Entry Acc</text>

  <rect x="404" y="148" width="224" height="62" rx="4" fill="var(--surface, #fff)" stroke="var(--rule-strong)" stroke-width="1.1"/>
  <text x="516" y="170" text-anchor="middle" fill="var(--ink)" font-family="ui-monospace, monospace" font-size="10" font-weight="600">oja-prices &amp; KoraLoop</text>
  <text x="516" y="186" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">SQLite commodity price snapshots</text>
  <text x="516" y="199" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">Local-first feedback &amp; alias engine</text>

  <path d="M243 116 L243 145" stroke="var(--rule-strong)" stroke-width="1.1" stroke-dasharray="3 2" marker-end="url(#io-arr)"/>
  <path d="M418 116 L418 145" stroke="var(--rule-strong)" stroke-width="1.1" stroke-dasharray="3 2" marker-end="url(#io-arr)"/>
</svg>
<figcaption>Fig. 01 — Iwe Oja voice-to-ledger architecture, non-hallucination confidence gate, WER evaluation harness, and oja-prices companion feed.</figcaption>
</figure>

## 03 / Never-Hallucinate Extraction & Two-Phone Sync

The strictest invariant in `server/app/models.py` is that **a field the speaker did not say stays `null`—it is never guessed.** When two shop phones edit offline and sync later, the merge contract (`MergeRequest` / `MergeDecision`) distinguishes three explicit outcomes: **same sale (merged)**, **two distinct sales**, or **unsure (ask a human—never carry an unverified merge)**.

<figure class="figure">
<svg viewBox="0 0 640 135" role="img" aria-label="Two-phone offline sync conflict decision algorithm: compare Phone A and Phone B entries -> Same Sale (auto-merge), Distinct Sales (keep both), or Unsure (flag human review with no silent merge).">
  <defs>
    <marker id="im-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--ink)"/>
    </marker>
    <marker id="im-acc" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)"/>
    </marker>
  </defs>

  <rect x="14" y="42" width="136" height="48" rx="4" fill="var(--surface, #fff)" stroke="var(--ink)" stroke-width="1.2"/>
  <text x="82" y="62" text-anchor="middle" fill="var(--ink)" font-family="ui-monospace, monospace" font-size="9.5" font-weight="600">Phone A + Phone B</text>
  <text x="82" y="77" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">Rejects same device_id</text>

  <rect x="186" y="42" width="136" height="48" rx="4" fill="var(--surface, #fff)" stroke="var(--ink)" stroke-width="1.3"/>
  <text x="254" y="62" text-anchor="middle" fill="var(--ink)" font-family="ui-monospace, monospace" font-size="9.5" font-weight="600">Merge Classifier</text>
  <text x="254" y="77" text-anchor="middle" fill="var(--faint)" font-family="ui-monospace, monospace" font-size="8">Item · Time · Amount</text>

  <rect x="372" y="10" width="250" height="30" rx="4" fill="var(--surface, #fff)" stroke="var(--ink)" stroke-width="1.1"/>
  <text x="497" y="29" text-anchor="middle" fill="var(--ink)" font-family="ui-monospace, monospace" font-size="9">SAME → merged_entry required</text>

  <rect x="372" y="51" width="250" height="30" rx="4" fill="var(--surface, #fff)" stroke="var(--ink)" stroke-width="1.1"/>
  <text x="497" y="70" text-anchor="middle" fill="var(--ink)" font-family="ui-monospace, monospace" font-size="9">DIFFERENT → keep both ledger rows</text>

  <rect x="372" y="92" width="250" height="30" rx="4" fill="var(--surface, #fff)" stroke="var(--accent)" stroke-width="1.3"/>
  <text x="497" y="111" text-anchor="middle" fill="var(--accent)" font-family="ui-monospace, monospace" font-size="9" font-weight="600">UNSURE → merged_entry=null · Ask Human</text>

  <line x1="150" y1="66" x2="183" y2="66" stroke="var(--ink)" stroke-width="1.2" marker-end="url(#im-arr)"/>
  <path d="M322 54 L348 54 L348 25 L369 25" fill="none" stroke="var(--ink)" stroke-width="1.1" marker-end="url(#im-arr)"/>
  <line x1="322" y1="66" x2="369" y2="66" stroke="var(--ink)" stroke-width="1.1" marker-end="url(#im-arr)"/>
  <path d="M322 78 L348 78 L348 107 L369 107" fill="none" stroke="var(--accent)" stroke-width="1.2" marker-end="url(#im-acc)"/>
</svg>
<figcaption>Fig. 02 — Offline two-phone merge contract enforced by Pydantic validators (<code>test_models.py</code>): unsure conflicts never silently merge.</figcaption>
</figure>

## 04 / Evidence

| Property | State | Basis |
| :--- | :--- | :--- |
| FastAPI `/parse` + Pydantic extraction & merge invariants | Implemented | 26/26 `unittest` passing (`0.049s`) |
| 10-clip EN / Pidgin / Yoruba WER harness | Implemented | `eval/phrases.json`, `transcribe.py`, `score.mjs` |
| `oja-prices` open Nigerian commodity price feed | Implemented | Live at `ojaprices.intitech.dev` |
| `KoraLoop` local-first feedback & alias engine | Implemented | `github.com/intisor/koraloop` |
| Live market audio benchmark report (`eval/report.md`) | <span class="target">Target</span> | Field audio recording pending |

## 05 / Limits & Trade-offs

- **Rule-based extraction as a floor, not the ceiling:** Starting with deterministic regex/number extraction in `extract.py` establishes an honest accuracy baseline before spending tokens on an LLM fallback.
- **Stateless AI server first:** Keeping `iwe-oja/server` stateless during risk testing prevented building premature database schemas before verifying Whisper accuracy on Yoruba/Pidgin speech.

## 06 / Links

- Live PWA & API: [iweoja.intitech.dev ↗](https://iweoja.intitech.dev)
- Live commodity feed: [ojaprices.intitech.dev ↗](https://ojaprices.intitech.dev)
- Repositories: [intisor/iwe-oja ↗](https://github.com/intisor/iwe-oja), [intisor/oja-prices ↗](https://github.com/intisor/oja-prices), [intisor/koraloop ↗](https://github.com/intisor/koraloop)
