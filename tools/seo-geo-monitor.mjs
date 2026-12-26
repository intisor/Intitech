import fs from "node:fs";
import path from "node:path";

const SITES = [
  { name: "intitech.dev (Hub)", url: "https://intitech.dev/", hub: true },
  { name: "zikfash.com", url: "https://zikfash.com/" },
  { name: "viidii.app", url: "https://viidii.app/" },
  { name: "iweoja.intitech.dev", url: "https://iweoja.intitech.dev/" },
  { name: "ojaprices.intitech.dev (Eloni)", url: "https://ojaprices.intitech.dev/" },
  { name: "kilanje.intitech.dev", url: "https://kilanje.intitech.dev/" },
  { name: "tazun.intitech.dev", url: "https://tazun.intitech.dev/" },
  { name: "owomida.intitech.dev", url: "https://owomida.intitech.dev/" },
  { name: "musta.intitech.dev", url: "https://musta.intitech.dev/" }
];

async function probe(url, timeoutMs = 10000) {
  const start = Date.now();
  try {
    const res = await fetch(url, {
      redirect: "follow",
      headers: { "User-Agent": "IntitechSEOMonitor/1.0" },
      signal: AbortSignal.timeout(timeoutMs)
    });
    const text = await res.text();
    return { ok: res.ok, status: res.status, ms: Date.now() - start, text };
  } catch (err) {
    return { ok: false, status: 0, ms: Date.now() - start, text: "", error: err.message };
  }
}

async function checkSite(site) {
  const base = site.url.replace(/\/+$/, "");
  const [home, llms, robots, sitemap] = await Promise.all([
    probe(site.url),
    probe(`${base}/llms.txt`),
    probe(`${base}/robots.txt`),
    probe(`${base}/sitemap.xml`)
  ]);

  const html = home.text || "";
  const title = (html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || "").replace(/\s+/g, " ").trim();
  const hasDesc = /<meta[^>]+name=["']description["'][^>]*>/i.test(html);
  const hasCanonical = /<link[^>]+rel=["']canonical["'][^>]*>/i.test(html);
  const hasOgImage = /<meta[^>]+property=["']og:image["'][^>]*>/i.test(html);
  const hasJsonLd = /<script[^>]+type=["']application\/ld\+json["'][^>]*>/i.test(html);
  const hasIntitechLink = site.hub || /href=["']https:\/\/intitech\.dev\/?["']/i.test(html);
  const hasBrandInTitle = /intitech|intisor/i.test(title);
  const sameAsMatches = html.match(/"sameAs"\s*:\s*\[([\s\S]*?)\]/i)?.[1] || "";
  const sameAsCount = (sameAsMatches.match(/https?:\/\//g) || []).length;

  const checks = [
    ["home_200", home.ok, 15],
    ["meta_desc", hasDesc, 10],
    ["canonical", hasCanonical, 10],
    ["og_image", hasOgImage, 10],
    ["json_ld", hasJsonLd, 15],
    ["llms_txt", llms.ok && llms.text.length > 50 && !/^\s*<!doctype|^\s*<html/i.test(llms.text), 15],
    ["robots_txt", robots.ok && !/^\s*<!doctype|^\s*<html/i.test(robots.text), 10],
    ["sitemap_xml", sitemap.ok && (sitemap.text.includes("<urlset") || sitemap.text.includes("<sitemapindex")), 10],
    ["backlink_hub", hasIntitechLink, 5]
  ];

  const score = checks.reduce((sum, [, pass, pts]) => sum + (pass ? pts : 0), 0);
  const missing = checks.filter(([, pass]) => !pass).map(([k]) => k);

  return {
    name: site.name,
    url: site.url,
    status: home.status,
    ttfbMs: home.ms,
    score,
    title,
    hasBrandInTitle,
    sameAsCount,
    llmsBytes: llms.ok && !/^\s*<!doctype|^\s*<html/i.test(llms.text) ? llms.text.length : 0,
    missing
  };
}

async function main() {
  const checkedAt = new Date().toISOString();
  const results = await Promise.all(SITES.map(checkSite));
  const avgScore = Math.round(results.reduce((s, r) => s + r.score, 0) / results.length);

  const lines = [
    "# INTITECH Live SEO & GEO Scorecard",
    "",
    `Measured at: \`${checkedAt}\` · Portfolio average: **${avgScore} / 100** across **${results.length}** live properties.`,
    "",
    "| Property | HTTP | TTFB | Score | `sameAs` | `/llms.txt` | Missing Checks |",
    "| :--- | :---: | :---: | :---: | :---: | :---: | :--- |"
  ];

  for (const r of results) {
    lines.push(
      `| **${r.name}** | \`${r.status}\` | \`${r.ttfbMs}ms\` | **${r.score}/100** | ${r.sameAsCount} | ${r.llmsBytes > 0 ? `${r.llmsBytes}B` : "MISSING"} | ${r.missing.length ? r.missing.map((m) => `\`${m}\``).join(", ") : "None"} |`
    );
  }

  lines.push("");
  lines.push("## Priority Fixes");
  lines.push("");
  const gaps = results.filter((r) => r.missing.length > 0);
  if (gaps.length === 0) {
    lines.push("All checked technical SEO/GEO signals are live.");
  } else {
    for (const g of gaps) {
      lines.push(`- **${g.name}** (${g.score}/100): missing ${g.missing.map((m) => `\`${m}\``).join(", ")}`);
    }
  }
  lines.push("");
  lines.push("Re-run anytime: `node tools/seo-geo-monitor.mjs`");
  lines.push("");

  fs.mkdirSync(path.resolve("notes/seo-geo-snapshots"), { recursive: true });
  fs.writeFileSync(
    path.resolve("notes/seo-geo-snapshots/latest.json"),
    JSON.stringify({ checkedAt, avgScore, results }, null, 2),
    "utf8"
  );
  fs.writeFileSync(path.resolve("notes/seo-geo-scorecard.md"), lines.join("\n"), "utf8");
  console.log(lines.join("\n"));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
