---
title: Parsing Nigerian Bank Statement PDFs in the Browser with Integer Kobo Math (Zero Server Uploads)
published: true
tags: typescript, fintech, privacy, react
canonical_url: https://owomida.intitech.dev/
---

Nobody wants to upload six months of raw bank statements to a random startup server just to see where their money went.

That was the first constraint when I built **[Owomida](https://owomida.intitech.dev/)** (**Intisor Abdulawwal (INTITECH)**): **zero PDF bytes ever leave the user's device.**

## Architecture: Local Worker + Integer Kobo Ledger

1. **On-device PDF parsing:** Uses `pdfjs-dist` directly inside the browser to parse Nigerian bank statement PDFs (OPay, GTBank, UBA) with zero backend upload endpoints.
2. **Integer kobo arithmetic:** Floating-point money math (`0.1 + 0.2 !== 0.3`) silently introduces rounding drift across hundreds of transfers. Every inflow, outflow, fee, and balance in Owomida is stored and summed in integer kobo.
3. **NIP self-transfer deduplication:** Moving money from your own GTBank account to your own OPay wallet inflates both "income" and "expenses" in naive trackers. Owomida detects matching transfer pairs via NIP references and nets them out so your real monthly cashflow stays honest.
4. **Zero-cost static hosting:** Deployed as a static Vite/React bundle on Cloudflare Pages with zero database server to breach or pay for.

## Why Local-First Beats "Trust Our Privacy Policy"

Saying "we delete your files after parsing" still asks users to trust your infrastructure, logs, and backup buckets. When there is no upload endpoint in the first place, privacy is an architectural fact rather than a promise.

Try Owomida: [owomida.intitech.dev](https://owomida.intitech.dev/) | Portfolio: [intitech.dev](https://intitech.dev/) | Source: [github.com/intisor/owomida](https://github.com/intisor/owomida)
