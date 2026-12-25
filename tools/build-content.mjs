#!/usr/bin/env node
/**
 * build-content.mjs — Zero-dependency Markdown + inline SVG -> Static HTML compiler for intitech.dev
 * Reads content/work/*.md and writes work/<slug>.html using the exact INTITECH editorial layout.
 */
import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const CONTENT_DIR = join(ROOT, "content", "work");
const OUT_DIR = join(ROOT, "work");

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function parseFrontmatter(raw) {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!match) throw new Error("Missing YAML frontmatter block");
  const yamlBlock = match[1];
  const body = match[2].trim();

  const meta = {};
  let currentListKey = null;

  for (const rawLine of yamlBlock.split(/\r?\n/)) {
    const line = rawLine.trimEnd();
    if (!line.trim() || line.trim().startsWith("#")) continue;

    const listMatch = line.match(/^\s*-\s+(.*)$/);
    if (listMatch && currentListKey) {
      meta[currentListKey].push(listMatch[1].trim().replace(/^["']|["']$/g, ""));
      continue;
    }

    const kvMatch = line.match(/^([a-zA-Z0-9_]+):\s*(.*)$/);
    if (kvMatch) {
      const key = kvMatch[1];
      const val = kvMatch[2].trim();
      if (val === "") {
        meta[key] = [];
        currentListKey = key;
      } else {
        meta[key] = val.replace(/^["']|["']$/g, "");
        currentListKey = null;
      }
    }
  }
  return { meta, body };
}

function inlineMd(text) {
  let out = text;
  // Inline code
  out = out.replace(/`([^`]+)`/g, (_, code) => `<code>${escapeHtml(code)}</code>`);
  // Bold
  out = out.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  // Italic
  out = out.replace(/(?<!\*)\*([^*\n]+)\*(?!\*)/g, "<em>$1</em>");
  // Links [label](url)
  out = out.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, url) => {
    const ext = /^https?:\/\//.test(url);
    return ext
      ? `<a href="${url}" target="_blank" rel="noopener">${label}</a>`
      : `<a href="${url}">${label}</a>`;
  });
  return out;
}

function renderMarkdownBlocks(md) {
  const lines = md.split(/\r?\n/);
  const html = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Skip blank lines
    if (!line.trim()) {
      i++;
      continue;
    }

    // Raw HTML figure / SVG block passthrough
    if (line.trim().startsWith("<figure")) {
      const buf = [];
      while (i < lines.length) {
        buf.push(lines[i]);
        if (lines[i].includes("</figure>")) {
          i++;
          break;
        }
        i++;
      }
      html.push(buf.join("\n"));
      continue;
    }

    // Fenced code block
    if (line.trim().startsWith("```")) {
      const lang = line.trim().slice(3).trim();
      i++;
      const buf = [];
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        buf.push(lines[i]);
        i++;
      }
      i++; // consume closing ```
      html.push(
        `<pre class="code-block"><code${lang ? ` class="lang-${escapeHtml(lang)}"` : ""}>${escapeHtml(
          buf.join("\n")
        )}</code></pre>`
      );
      continue;
    }

    // Markdown Table -> <table class="evidence">
    if (line.trim().startsWith("|") && i + 1 < lines.length && /^\|\s*[-:]+/.test(lines[i + 1].trim())) {
      const headerCells = line
        .trim()
        .slice(1, -1)
        .split("|")
        .map((c) => c.trim());
      i += 2; // skip header + separator
      const rows = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        const cells = lines[i]
          .trim()
          .slice(1, -1)
          .split("|")
          .map((c) => c.trim());
        rows.push(cells);
        i++;
      }
      html.push(
        `<table class="evidence">\n<thead><tr>${headerCells
          .map((h) => `<th scope="col">${inlineMd(h)}</th>`)
          .join("")}</tr></thead>\n<tbody>${rows
          .map((r) => `<tr>${r.map((c) => `<td>${inlineMd(c)}</td>`).join("")}</tr>`)
          .join("\n")}</tbody>\n</table>`
      );
      continue;
    }

    // Blockquote / Note paragraph (> ...)
    if (line.trim().startsWith("> ")) {
      const buf = [];
      while (i < lines.length && lines[i].trim().startsWith("> ")) {
        buf.push(lines[i].trim().slice(2));
        i++;
      }
      html.push(`<p class="note">${inlineMd(buf.join(" "))}</p>`);
      continue;
    }

    // Unordered list
    if (/^\s*[-*]\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        items.push(`<li>${inlineMd(lines[i].replace(/^\s*[-*]\s+/, "").trim())}</li>`);
        i++;
      }
      html.push(`<ul>\n${items.join("\n")}\n</ul>`);
      continue;
    }

    // Subheading ###
    if (line.trim().startsWith("### ")) {
      html.push(`<h3>${inlineMd(line.trim().slice(4))}</h3>`);
      i++;
      continue;
    }

    // Regular paragraph
    const pBuf = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !lines[i].trim().startsWith("<figure") &&
      !lines[i].trim().startsWith("```") &&
      !lines[i].trim().startsWith("|") &&
      !lines[i].trim().startsWith("> ") &&
      !lines[i].trim().startsWith("### ") &&
      !/^\s*[-*]\s+/.test(lines[i])
    ) {
      pBuf.push(lines[i].trim());
      i++;
    }
    html.push(`<p>${inlineMd(pBuf.join(" "))}</p>`);
  }

  return html.join("\n\n");
}

function renderSections(body) {
  const parts = body.split(/^##\s+/m).filter((s) => s.trim());
  return parts
    .map((part) => {
      const nl = part.indexOf("\n");
      const heading = nl === -1 ? part.trim() : part.slice(0, nl).trim();
      const content = nl === -1 ? "" : part.slice(nl + 1).trim();
      return `            <section class="case-section">
                <h2>${escapeHtml(heading)}</h2>
                <div class="prose">
${renderMarkdownBlocks(content)}
                </div>
            </section>`;
    })
    .join("\n\n");
}

function renderPage(meta, body) {
  const slug = meta.slug;
  const canonical = `https://intitech.dev/work/${slug}.html`;
  const ogImg = meta.ogImage
    ? `https://intitech.dev/assets/og/${meta.ogImage.replace(/^.*\//, "")}`
    : `https://intitech.dev/assets/og/work.png`;
  const constraintsHtml = (meta.constraints || [])
    .map((c) => `                <span>${escapeHtml(c)}</span>`)
    .join("\n");

  const statusHtml = `<span class="status status--${escapeHtml(meta.statusClass || "built")}">${escapeHtml(
    meta.statusLabel || "Built"
  )}</span>${meta.statusNote ? ` ${inlineMd(meta.statusNote)}` : ""}`;

  const prevLink = meta.prevSlug
    ? `<a href="${escapeHtml(meta.prevSlug)}.html">← ${escapeHtml(meta.prevTitle || meta.prevSlug)}</a>`
    : `<a href="index.html">← All systems</a>`;
  const nextLink = meta.nextSlug
    ? `<a href="${escapeHtml(meta.nextSlug)}.html">Next: ${escapeHtml(meta.nextTitle || meta.nextSlug)} →</a>`
    : `<a href="index.html">All systems →</a>`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">

    <title>${escapeHtml(meta.seoTitle || `${meta.title} · INTITECH`)}</title>
    <meta name="description" content="${escapeHtml(meta.description || "")}">
    <link rel="canonical" href="${canonical}">
    <meta name="color-scheme" content="light">
    <meta name="theme-color" content="#faf9f5">

    <meta property="og:type" content="article">
    <meta property="og:site_name" content="INTITECH">
    <meta property="og:title" content="${escapeHtml(meta.seoTitle || meta.title)}">
    <meta property="og:description" content="${escapeHtml(meta.description || "")}">
    <meta property="og:url" content="${canonical}">
    <meta property="og:image" content="${ogImg}">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:site" content="@intitechdev">
    <meta name="twitter:image" content="${ogImg}">

    <link rel="icon" href="/favicon.ico" sizes="any">
    <link rel="icon" type="image/svg+xml" href="/favicon.svg">
    <link rel="icon" type="image/png" sizes="48x48" href="/favicon-48x48.png">
    <link rel="icon" type="image/png" sizes="96x96" href="/favicon-96x96.png">
    <link rel="icon" type="image/png" sizes="192x192" href="/favicon-192x192.png">
    <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">
    <link rel="preload" href="../fonts/inter-latin.woff2" as="font" type="font/woff2" crossorigin>
    <link rel="stylesheet" href="../style.css">
</head>
<body>

    <a class="skip-link" href="#main">Skip to content</a>

    <svg xmlns="http://www.w3.org/2000/svg" class="sprite" aria-hidden="true" focusable="false">
        <symbol id="mark" viewBox="0 0 24 24">
            <path d="M4.6 20.4 3.9 7.4A1.6 1.6 0 0 1 5.5 5.7h13a1.6 1.6 0 0 1 1.6 1.7l-.7 13" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>
            <path d="M5.2 8.2c1.8-1 4.2-1.6 6.8-1.6s5 .6 6.8 1.6" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>
            <path d="M12 6.8v12.9" stroke="currentColor" stroke-width="1" stroke-dasharray="1.6 1.6"/>
        </symbol>
    </svg>

    <header class="site-header">
        <div class="wrap header-inner">
            <a class="brand" href="../index.html">
                <svg class="mark" aria-hidden="true"><use href="#mark"/></svg>
                <span class="brand-name">INTITECH</span>
                <span class="brand-sub">Systems</span>
            </a>
            <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="site-nav">Menu</button>
            <nav class="site-nav" id="site-nav" aria-label="Primary">
                <a href="../work/index.html">Systems</a>
                <a href="../paperless.html">Paperless</a>
                <a href="../notes/">Notes</a>
                <a class="nav-cta" href="../paperless.html#audit">Work with me</a>
            </nav>
        </div>
    </header>

    <main id="main">
        <div class="wrap page-head">
            <p class="breadcrumb"><a href="../index.html">INTITECH</a> / <a href="index.html">Systems</a> / ${escapeHtml(meta.title)}</p>
            <h1>${escapeHtml(meta.headline)}</h1>
            <p class="lede">${inlineMd(meta.lede)}</p>

            <p class="constraint-line">
                <span class="constraint-label">Constraints</span>
${constraintsHtml}
            </p>

            <dl class="case-meta">
                <div><dt>Role</dt><dd>${escapeHtml(meta.role)}</dd></div>
                <div><dt>Surface</dt><dd>${escapeHtml(meta.surface)}</dd></div>
                <div><dt>Data</dt><dd>${escapeHtml(meta.data)}</dd></div>
                <div><dt>Status</dt><dd>${statusHtml}</dd></div>
            </dl>
        </div>

        <div class="wrap case-body">

${renderSections(body)}

            <nav class="article-nav" aria-label="Case study navigation">
                ${prevLink}
                ${nextLink}
            </nav>
        </div>
    </main>

    <footer class="site-footer">
        <div class="wrap">
            <div class="footer-grid">
                <div>
                    <a class="footer-brand" href="../index.html">
                        <svg class="mark" aria-hidden="true"><use href="#mark"/></svg>
                        <span class="brand-name">INTITECH</span>
                    </a>
                    <p class="footer-tagline">Software that survives the real world.</p>
                    <p class="presence">
                        <span class="presence-label">Akure</span>
                        <span id="clock">--:--</span><span class="presence-zone">WAT</span>
                    </p>
                </div>
                <div>
                    <p class="footer-col-title">Elsewhere</p>
                    <div class="footer-links">
                        <a href="https://github.com/intisor" target="_blank" rel="noopener">GitHub ↗</a>
                        <a href="https://x.com/intitechdev" target="_blank" rel="noopener">X / Twitter ↗</a>
                        <a href="https://linkedin.com/in/intitechdev" target="_blank" rel="noopener">LinkedIn ↗</a>
                        <a href="https://intitech.substack.com" target="_blank" rel="noopener">Substack ↗</a>
                    </div>
                </div>
                <div>
                    <p class="footer-col-title">Site</p>
                    <div class="footer-links">
                        <a href="../work/index.html">Systems</a>
                        <a href="../paperless.html">Paperless</a>
                        <a href="../cv/">CV</a>
                        <a href="../approach/index.html">Approach</a>
                        <a href="../notes/">Notes</a>
                        <a href="../lab/">Lab</a>
                        <a href="../privacy.html">Privacy</a>
                        <a href="mailto:abdulawwalintisor777@gmail.com">Email</a>
                    </div>
                </div>
            </div>
            <div class="colophon">
                <span>© 2026 Abdulawwal Intisor Mawupego</span>
                <span>Generated from Markdown · Static HTML · zero trackers</span>
            </div>
        </div>
    </footer>

    <script src="../script.js" defer></script>
</body>
</html>
`;
}

if (!existsSync(CONTENT_DIR)) {
  mkdirSync(CONTENT_DIR, { recursive: true });
}

const files = readdirSync(CONTENT_DIR).filter((f) => f.endsWith(".md")).sort();
let built = 0;

for (const file of files) {
  const full = join(CONTENT_DIR, file);
  const raw = readFileSync(full, "utf8");
  const { meta, body } = parseFrontmatter(raw);
  if (!meta.slug) throw new Error(`${file}: missing 'slug' in frontmatter`);
  const outHtml = renderPage(meta, body);
  const dest = join(OUT_DIR, `${meta.slug}.html`);
  writeFileSync(dest, outHtml, "utf8");
  built++;
  console.log(`Built work/${meta.slug}.html from content/work/${file}`);
}

console.log(`Done: compiled ${built} Markdown case study file(s).`);
