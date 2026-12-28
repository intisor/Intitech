# INTITECH SEO & GEO Playbook (Verified Log & Blockers)

Last updated: **December 28, 2026**  
Owner: **Abdulawwal Intisor Mawupego** (`INTITECH` · `https://intitech.dev`)

---

## 1. Current Verified Scoreboard

| Engine / Tool | Query / Metric | Before | Latest Verified | Notes |
|---|---|---|---|---|
| **Google Search** | `intitech` | — | **#1 organic + #1 AI Overview** | 3 of top 9 slots (`intitech.dev/`, `africoders.com`, `intitech.dev/work/`) |
| **Google Search** | `intisor` | — | **#1 organic + #1 AI Overview** | AI Overview cites `intitech.dev/intisor.html` directly for Arabic root `ن-ص-ر` / `intiṣār` |
| **Bing Search** | `intitech` | #5 | **#3** (in <18 hrs) | Behind `inti-tech.com` (Chile solar robotics) & `intitech.us` |
| **Ahrefs Site Audit** | Health Score | `79` (Good) | **`92` (Excellent)** | Errors `47 → 7` (`-40`), Warnings `81 → 20` (`-61`), Total Issues `331 → 171` (`-160`) |
| **Ahrefs Site Explorer** | DR / Backlinks | — | **DR `11`** · `562` live backlinks | `512` referring domains (`54` followed), `62` followed backlinks |
| **Bing Webmaster** | Referring Domains | — | **`3`** (`dev.to`, `aetherkernel.com`, `extensionauditor.com`) | Main gap vs `inti-tech.com` (`6` Bing-indexed domains) — Bing hasn't crawled the full graph yet |
| **Bing Sitemaps** | `sitemap.xml` | — | **`Success`** (`28` URLs, `0` errors) | Last crawled `12/25/2026` |
| **Cloudflare AI Crawlers** | `robots.txt` / `Google-Extended` | Blocked | **Unblocked (`200 OK`)** | Disabled managed `robots.txt`, `ai_training`, `ai_user` on `intitech.dev` and `zikfash.com` |

---

## 2. Everything Shipped (Chronological Log)

1. **Entity & Schema Foundation:**
   - Added `Person` JSON-LD (`Abdulawwal Intisor Mawupego`, `alternateName`: `Intisor Abdulawwal`, `INTITECH`, `IntitechDev`) + `Organization` JSON-LD node (`@id: https://intitech.dev/#organization`) with `WebSite.publisher` linked.
   - Frontloaded `INTITECH` in `index.html` `<title>`, `og:title`, and `twitter:title` (`INTITECH · Intisor · Software that survives the real world`).
   - Built **9 native `/about` pages** matching each project's real design tokens (`Zikfash Technologies`, `RC-9755589`).
2. **Retrieval-Engineered Linguistics Page (`intisor.html`):**
   - Covers Arabic root `ن-ص-ر`, Form VIII conjugation, emphatic *ṣād* phonology, synonym matrix, Quranic stems (`54:10`, `42:39`, `42:41`), 8-Q `FAQPage`, and entity disambiguation.
   - **Result:** directly cited by Google's AI Overview for `intisor`.
3. **4-Tier Portfolio Rebuild (`work/index.html`):**
   - Grouped by engineering weight (`Flagship` → `Offline & Consumer` → `Systems & Edge` → `Tools & OSS`) with monochrome `2px` editorial filters and honest `.status` dots.
   - Fixed duplicate `06` index, ChatLasso repo URL (`github.com/intisor/ChatLasso`), dead `i.intitech.dev` link on `SmallURL`, and updated ChatLasso status to **`Live · Edge & Firefox`**.
4. **Cloudflare & Technical Fixes (Ahrefs `79 → 92`):**
   - Disabled Cloudflare **`email_obfuscation`** on `intitech.dev` (cleared **65** `/cdn-cgi/l/email-protection` `404` issues immediately).
   - Cleaned `sitemap.xml` (removed non-canonical `work/ujify.html`, `zikfash/`; added `work/eloni.html`, `work/tazun.html`, `work/iwe-oja.html`, `work/lendloop.html`).
   - Fixed 4 `308` redirect hops in `about.html` (`ojaprices`, `kilanje`, `owomida`, `musta` → `/about`).
   - Fixed `zikfash/privacy.html` (canonical, OG/Twitter tags, `Zikfash Technologies (RC-9755589)`, single `<h1>`).
   - Added OG/Twitter tags to `cv/index.html` and `OWOMIDA` (`INTImonie/index.html`).
   - Trimmed long `<title>` / meta description on `intisor.html`, `work/sitepulse.html`, `work/lendloop.html`, and `notes/cloudflare-blocked-my-ai-search.html`.
   - Fixed canonical internal links (`work/` and `chatlasso/` instead of `index.html`).
   - Removed outer box border from all PNG/ICO favicons (transparent Karakul cap).
5. **External Authority & Indexing:**
   - **IndexNow** key (`a5a05bc2b439ffc9c9c620bab57b0601.txt`) deployed across 8 sibling repos.
   - **Bing Webmaster Tools** imported (4 sites); **Ahrefs Webmaster Tools** verified via Cloudflare DNS TXT (`ID: 10956538`, weekly Monday crawl).
   - **8/8 Wave 1 & 2 GEO articles live** on DEV.to + Substack.
   - **ChatLasso v2.6.0** approved on both **Firefox Add-ons** and **Microsoft Edge Add-ons** (2 high-trust referring domains linking back to `intitech.dev`).
   - **Domain cost optimization:** `intitech.dev` transfer initiated from Name.com (`$28.32/yr`) to Cloudflare Registrar (`$12.20/yr`).

---

## 3. Documented Blockers & Remaining Items

| Item | Root Cause / Status | Action Needed |
|---|---|---|
| **`iweoja.intitech.dev`** | **Back online (`HTTP 200` verified live)** — tunnel `42b75075-d0b7-4434-994c-3d54c0cf9fa5.cfargotunnel.com` | Re-check in next Ahrefs crawl (should clear `robots.txt` error automatically) |
| **`poultry.intitech.dev` (`HTTP 530`)** | Cloudflare Tunnel `17914cb3-9b93-4c91-b042-50d528b30169.cfargotunnel.com` origin is offline | Start host + `cloudflared`, or point to a static Cloudflare Pages showcase |
| **`i.intitech.dev` (Timeout)** | No DNS record present (SmallURL offline) | Re-deploy SmallURL or remove remaining references |
| **`digitance.intitech.dev` (Timeout)** | Points to `digitance-api.onrender.com` (Render cold-start) | **Ignored intentionally** per owner |
| **`Canonical points to redirect` (5 URLs)** | `ojaprices`, `eloni`, `musta`, `kilanje`, `owomida` `/about` pages list `.../about.html` as canonical while Cloudflare Pages 308-redirects `.html` → clean URL | Update `<link rel="canonical">` in each sibling repo to drop `.html` |
| **`Multiple meta description tags` (1–2 URLs)** | `kilanje.intitech.dev/` and `owomida.intitech.dev/` served 2 description tags in prior crawl | Redeploy sibling repos & re-check in next Monday Ahrefs crawl |
| **Ahrefs `Machine readability` (`25`)** | Driven by `Structured data has Google rich results validation error` (`10` notices), `Article` schema/dates missing on `notes/` (`3`), and `Organization` schema missing on sibling subdomains (`5`) | Add `Article` JSON-LD + `datePublished` to notes, validate `intitech.dev` in Google Rich Results Test |
| **Bing #3 → #1 (`intitech`)** | Bing only sees `3` referring domains (`0` with anchor text `"INTITECH"`) | Use `"INTITECH"` as anchor text on new links (store listings, GitHub, DEV.to, Substack, LinkedIn) |
| **Knowledge Panel (`"Intisor Abdulawwal"`)** | Single-word `intisor` panel belongs to Malaysian nasyid band (music feeds) | Target uncontested **`"Intisor Abdulawwal"`**; upload 2–3 short 60s demos to YouTube and add to `Person.sameAs` |
| **`Name.com` transfer pending** | Waiting on transfer-out approval email | Approve email in Gmail so `intitech.dev` completes transfer today |
| **Reddit `u/intisor`** | Post `1yud5pm` hit automated reputation filter | Modmail `r/CloudFlare`, verify email, build karma with link-free comments |

---

## 4. Checklist for Every Future INTITECH Site

1. Single `<meta name="description">` (120–155 chars), `<title>` (≤60 chars, brand-frontloaded).
2. `<link rel="canonical">` matching the **final non-redirecting URL** (no `.html` on Cloudflare Pages!).
3. One `<h1>` per page, full Open Graph + Twitter `summary_large_image` tags (`1200x630`).
4. `robots.txt` (`Allow: /` + `Sitemap:` line) + `llms.txt` + IndexNow key file.
5. `email_obfuscation: off` on Cloudflare zones to prevent `/cdn-cgi/l/email-protection` `404`s.
6. `Person` / `Organization` / `Article` JSON-LD validated against Google Rich Results Test.
7. Internal links always point directly to canonical trailing-`/` paths (`work/`, `chatlasso/`, `/about`).
