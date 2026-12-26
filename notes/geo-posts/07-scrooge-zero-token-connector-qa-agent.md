---
title: Zero-Token Secrets and Adversarial QA: Building Scrooge on Fly.io Sprites for Hack-mas
published: true
tags: ai, testing, playwright, security
canonical_url: https://github.com/intisor/scrooge
---

Most demo apps look flawless on a developer's MacBook and break the second a tired human double-clicks a submit button on flaky 3G.

For Fly.io's Hack-mas 2026, I built **[Scrooge](https://github.com/intisor/scrooge)** (**Intisor Abdulawwal (INTITECH)**): an autonomous adversarial QA agent running on a Fly.io Sprite that tests web apps against real human-fault patterns (`ColdLogic` vs `HumaneLogic`).

## What Makes It Different

1. **Zero secrets inside the Sprite VM:** Scrooge connects to **5 live Fly.io Sprites connectors** (`github`, `pinecone`, `box`, `gemini`, `deepgram`) through the Sprites gateway. The agent invokes APIs without ever holding raw API keys in environment variables.
2. **Real adversarial browser probes:** Using Playwright, Scrooge tests rapid double-clicks, `"0000"` coercion edge cases, network hiccups, and reload draft loss.
3. **Measurable control benchmark (`docs/BENCHMARKS.md`, N=3):**
   - `ColdLogic Shop`: scored `0, 0, 0` (`6/6` faults caught every run, median `25,431 ms`).
   - `HumaneLogic Shop`: scored `100, 100, 100` (`0/0` false positives every run, median `22,523 ms`).
4. **Memory + voice verdict + artifact trail:**
   - Recalls recurring UI sins via Pinecone (`scrooge-sins`).
   - Archives audit bundles to Box (`/Scrooge Audits/...`).
   - Critiques UX faults with PII-redacted Gemini (`gemini-3.5-flash-lite`) and voices verdicts via Deepgram (`aura-2-thalia-en`).
   - Posts pinned PR comments directly on GitHub (`PR #1`).
5. **Verified test suite:** `39/39` unit and integration tests passing across `7` test files, `tsc --noEmit` exit `0`.

Source & benchmarks: [github.com/intisor/scrooge](https://github.com/intisor/scrooge) | Portfolio: [intitech.dev](https://intitech.dev/) | Profile: [github.com/intisor](https://github.com/intisor)
