#!/usr/bin/env node
/**
 * Zero-dependency GitHub issue scout for the Q1 2027 PR-to-Hire Engine.
 * Finds open, unblocked issues matching real-world survival keywords
 * (bug, perf, offline, retry, timeout, security, windows, ux, crash).
 *
 * Usage:
 *   node tools/scout-pr-issues.mjs owner/repo [limit]
 *
 * Requires: `gh` CLI authenticated in PATH.
 */

import { execFileSync } from "node:child_process";

const repo = process.argv[2];
const limit = Number(process.argv[3] || 15);

if (!repo || !repo.includes("/")) {
  console.error("Usage: node tools/scout-pr-issues.mjs <owner/repo> [limit]");
  process.exit(1);
}

const HIGH_SIGNAL = /\b(bug|crash|retry|offline|sync|timeout|perf|performance|slow|memory|leak|security|xss|csrf|injection|windows|android|mobile|ux|friction|error|race|deadlock|wal|sqlite)\b/i;

function ghJson(endpoint) {
  const out = execFileSync("gh", ["api", endpoint], {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });
  return JSON.parse(out);
}

try {
  const raw = ghJson(`repos/${repo}/issues?state=open&sort=updated&direction=desc&per_page=50`);
  const candidates = raw
    .filter((i) => !i.pull_request)
    .map((i) => {
      const labels = (i.labels || []).map((l) => l.name.toLowerCase());
      const text = `${i.title} ${labels.join(" ")}`;
      let score = 0;
      if (HIGH_SIGNAL.test(text)) score += 3;
      if (labels.some((l) => /good first issue|help wanted|easy|starter/.test(l))) score += 2;
      if (labels.some((l) => /bug|perf|security|windows|offline/.test(l))) score += 2;
      if ((i.comments || 0) <= 3) score += 2;
      if (!i.assignee) score += 1;
      return {
        number: i.number,
        score,
        comments: i.comments || 0,
        labels: labels.slice(0, 4).join(", "),
        title: i.title.slice(0, 90),
        url: i.html_url,
      };
    })
    .filter((i) => i.score >= 5)
    .sort((a, b) => b.score - a.score || a.comments - b.comments)
    .slice(0, limit);

  console.log(`\n# Issue Scout: ${repo} (${candidates.length} candidates)\n`);
  for (const c of candidates) {
    console.log(`[score ${c.score}] #${c.number} (${c.comments} comments) ${c.title}`);
    if (c.labels) console.log(`   labels: ${c.labels}`);
    console.log(`   ${c.url}`);
  }
  if (candidates.length === 0) {
    console.log("No high-signal open issues matched. Try checking discussions or running Scrooge against their live app.");
  }
} catch (err) {
  console.error(`Failed to query ${repo}: ${err.message}`);
  process.exit(1);
}
