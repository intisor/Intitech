# INTITECH: Approach & SEO

**Thesis.** A camel is not a cheaper unicorn. It is the system that keeps its promise when the network, the power, and the paperwork fail. Performance, security, and frictionless UX are how that promise gets proven.

**Rule.** Every claim links to an artifact. No artifact, no claim: label it a target.

---

## Interaction doctrine

- **No images.** SVG, HTML, canvas, real data.
- **No paragraphs.** One label, one control, one consequence line.
- **Click, don't scroll.** The page is something you operate, not something you read.
- **Text stays in the DOM.** Crawlable, selectable, screen-reader safe. Interaction is the presentation, not a replacement for markup.
- **Answer first, then play.** One sentence for the search intent, then the control.

---

## Three proof surfaces

One hub: `/proof/`. Three modules, each a page and a sales asset.

| Module | The control | What it proves | Search target |
|---|---|---|---|
| **Throttle** (extend `/lab/`) | 3G / 2G / offline / cut power → watch the write path | The record lands before the network answers | "offline-first", "works without internet" |
| **Steal** | Toggle "phone stolen" → see what the thief can and cannot read | Encryption at rest, audit trail, NDPR posture | "secure record keeping app" |
| **Tamper** | Edit a row → the hash breaks, the trail flags it | Exports an auditor can verify | "tamper-proof records", "audit trail" |

Existing assets to build on: `lab/` (failure drill) and `paperless.html#calculate` (money-leak sliders). Both already fit the doctrine.

---

## Page inventory

### Fix (no new design)
- 8 case studies: H1 = the problem, not the product.
  - `VIIDII` → "Offline attendance for a 400-student lecture hall"
  - `ZikFash` → "Measurement records for a tailoring shop"
  - Same pattern for the other six.
- Footer NAP: **Akure** everywhere. Remove the "Lagos" mismatch.
- Add `og:image` + `BreadcrumbList` + `Article`/`Service` schema per page.
- **Status 2026-12-06:** done on all 24 public pages. Each carries a 1200×630 card, `summary_large_image`, and alt text; `BreadcrumbList` and page-type schema are on case studies, notes and the commercial pages.

### Build (commercial intent)
Three pages, one job each. H1 is the query. A live demo above the fold. Three proof links. One audit CTA. FAQ inside `<details>`.

| Page | H1 (the query) | Links to |
|---|---|---|
| `/paperless/attendance.html` | Attendance that works without internet | VIIDII case study, `/proof/` |
| `/paperless/tailoring.html` | Measurement and order records for tailors | ZikFash case study, `/proof/` |
| `/paperless/records.html` | Paperless records for a small business | Paperless offer, `/proof/` |

### Consolidate
- Move the useful `blogs.intitech.dev` posts to `/notes/` on-domain. Add to sitemap. Interlink from case studies.
- Fill `field-notes` FN-02 → FN-05, one every two weeks. Each note feeds one commercial page.
- **Status 2026-12-06:** `blogs.intitech.dev` no longer resolves (NXDOMAIN) and has no Wayback snapshots. Rather than leave 40 dead links, `/notes/` now carries three fresh notes drawn from existing case studies; nav and footer point there. `/field-notes/` remains the method page. Recover old posts only if an export surfaces.

---

## SEO moves, ordered by cost

1. Case-study titles + H1s. One afternoon.
2. Three commercial pages with working demos.
3. `/proof/` with real measured runs.
4. Field notes engine, one per fortnight.
5. Blog consolidation to `/notes/`.
6. Schema + OG + sitemap on every new page; IndexNow on publish.
7. Measurement without surveillance: Search Console, Bing Webmaster, server/Cloudflare aggregates. No client-side trackers.

---

## Images: three, all with a job

1. **Social preview card.** Previews can't be clicked, so an image is unavoidable. Generated at build from one template; text varies per page.
2. **`favicon.svg`.** Vector. Stays.
3. **A production capture, as evidence.** Only inside a case study, only with a `<figcaption>` naming the live URL and the pixel size, and only where the claim is "this exists and runs". Two do: `work/viidii.html` Fig. 02 and `work/zikfash.html` Fig. 02. They are evidence, not decoration: they are the artifact a reader would open if the link were clickable.

Everything else is a control. If a claim can be demonstrated with a control, build the control: the proof console, the three demos and the field-note kit exist because a screenshot of a system is weaker than the system itself.

Cards are generated, not drawn. `tools/social_cards.py` reads each page's own `<h1>` and its line from a `SUBS` map, renders the paper-and-ink template in headless Chrome at 1200×630, and writes `assets/og/<slug>.png`. `tools/apply-og-images.py` writes the tags. Re-run both after changing an H1; the card cannot drift from the page because the page is the source.

What a card may show: the wordmark, the page's H1, one consequence line, the URL. No screenshot, no stock photo, no illustration of a product that does not exist. The H1 is the claim; the footer line is the consequence.

---

## Friction instrumentation

**2026-12-07.** One primitive shipped as an artifact, not a claim: post-error coercion detection in `lab/friction-engine.js`, with 16 assertions and a measured 877 bytes minified and gzipped. It stays inert until a field rejects an answer, because the rejection is the only thing that separates a legitimate `"5000"` from a surrendered `"0000"`.

- **Doctrine:** `approach/human-fault-tolerance.md`: three invariants: nothing leaves the device in v1, the sensor has zero write authority, keystrokes are counted and never captured.
- **Contract:** `lab/friction-engine.md`: call-site guards, the 20-session precision/recall plan, and a 30-day deletion criterion.
- **Lab 02:** shipped at `/lab/friction/`: one field, one readout, one verdict. No oscilloscope, no trace plot, no second control. Lighthouse 100 on accessibility, best practices and SEO.
- **Privacy:** `privacy.html` now states that `/lab/` demos compute in memory and send nothing. That is a property of the engine, asserted in `lab/friction-engine.test.mjs`, not a promise in prose.

The remaining five primitives (efficiency, interruption separation, cumulative charge, self-calibration, environmental-noise filtering) stay labelled targets until real sessions exist.

---

## 90-day cadence

- **Weeks 1–2:** titles, H1s, NAP, schema baseline.
- **Weeks 3–5:** three commercial pages + their demos.
- **Weeks 6–8:** `/proof/` modules, first measured numbers.
- **Weeks 9–13:** notes engine, blog migration, interlinking pass.

---

## Anti-unicorn check

Before shipping any page, ask:
- Is there a control, or only copy?
- Does every number have a method and a date?
- Can a person on a £40 Android use it in one thumb?
- Does it still make sense with the network off?

---

## Shipped

- **2026-12-06** · Case-study titles and H1s rewritten problem-first on all eight pages. Sitemap `lastmod` bumped.
- **2026-12-06** · Three commercial pages with clickable demos: `/paperless/attendance.html`, `/paperless/tailoring.html`, `/paperless/records.html`. Linked from `/paperless.html`, listed in the sitemap, each with `Service`, `FAQPage` and `BreadcrumbList` schema.
- **2026-12-06** · NAP fixed site-wide: Akure, not Lagos.
- **2026-12-06** · `/proof/` console shipped: Throttle, Steal, Tamper on one page, plus a live page-weight reading from the Performance API. Linked in every footer, from the homepage failure section and from `/paperless.html`.
- **2026-12-06** · Field-note kit at `/field-notes/kit.html`: six fields, a live sheet in the published note format, device-local draft, print as export. Linked from `/field-notes/` and the sitemap. FN-02–05 stay reserved for consented material: no invented scenes.
- **2026-12-06** · Dead blog link fixed: `blogs.intitech.dev` does not resolve and has no Wayback snapshots, so 40 nav and footer “Notes” links were repointed off the dead host.
- **2026-12-06** · `/notes/` shipped with three posts drawn from working systems: attendance proxies, tailoring measurement records, tamper evidence. Each links to its demo and case study, carries `BlogPosting` + `BreadcrumbList`, and is listed in `/notes/feed.xml`. Nav and footer “Notes” links now point to `/notes/`; `/field-notes/` stays the method surface.
- **2026-12-06** · Accessibility: bare `div` with `aria-label` replaced by `role="group"` on the proof console and ChatLasso ticker; all new pages score 100 on Lighthouse accessibility, best practices and SEO.
- **2026-12-06** · Social cards: 24 pages now carry a generated 1200×630 `og:image` with `summary_large_image`, dimensions and alt text. Cards are rendered from each page's own H1 (`tools/social_cards.py`) and the tags written by `tools/apply-og-images.py`, so they cannot drift. 828 KB total, about 34 KB each.
- **2026-12-07** · Friction engine v1: post-error coercion detection with 16 assertions, 1,677 B minified and 877 B gzipped, zero dependencies. Doctrine split into `approach/human-fault-tolerance.md` and `lab/friction-engine.md`. `privacy.html` now names the lab demos as local-only.
- **2026-12-07** · Lab 02 shipped at `/lab/friction/`: one amount field wired to the real engine, with a readout that shows entropy, step, length and rejection count. Linked from `/lab/`, listed in the sitemap, card at `assets/og/lab-friction.png`. Lighthouse 100/100/100; no request is made by the demo.
- **2026-12-07** · Copy and navigation pass: one anchor ("I build software that survives the real world."), one tagline ("Software that survives the real world."), first person on the pitch pages, every em dash removed from the HTML. Primary nav cut from six items to four; footer cut from fourteen links to eleven. All 26 portfolio pages load with no console errors, no em dashes and a consistent `· INTITECH` title suffix.
- **2026-12-07** · Paperless page rebuilt as a sales page: origin story in the hero, price ranges (free audit, builds from ₦100,000, care from ₦20,000/month), a "what is already running" proof block linking ZikFash, VIIDII and the friction lab, and a WhatsApp audit CTA. Added `outreach/` with the WhatsApp scripts, a printable A5 flyer and a local leads sheet.

