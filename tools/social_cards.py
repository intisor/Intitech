#!/usr/bin/env python3
"""Render 1200x630 social preview cards from the pages themselves.

Each card pulls its H1 straight out of the HTML, so the card cannot drift from
the page. The sub-line and kicker are editorial and live in SUBS below.

    python tools/social_cards.py            # all cards
    python tools/social_cards.py notes      # only paths containing "notes"

Output: assets/og/<slug>.png. Requires Chrome or Edge. No third-party libs.
"""

import base64
import html
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "assets" / "og"
FONTS = ROOT / "fonts"

CHROME_CANDIDATES = [
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
    "/usr/bin/google-chrome",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
]

# One honest line per page. The H1 comes from the page; this is the consequence.
SUBS = {
    "index.html": "Offline-first systems for places where paper is still the database.",
    "approach/index.html": "Constraints first. Then the smallest system that holds.",
    "paperless.html": "Paper processes, rebuilt as systems that keep working.",
    "paperless/attendance.html": "A live session instead of a signed sheet.",
    "paperless/records.html": "Every edit visible. Every earlier version kept.",
    "paperless/tailoring.html": "Measurements stored on a body, not in a form.",
    "proof/index.html": "Cut the link. Break the record. Watch what holds.",
    "work/index.html": "Eight systems. One constraint: the environment.",
    "work/amsa.html": "One report, one state, an append-only transition log.",
    "work/chatlasso.html": "Messy AI chats out. Clean, portable Markdown in.",
    "work/kilanje.html": "Cook with what is already in the kitchen.",
    "work/sitepulse.html": "Vibration diagnostics with a phone, not a $5,000 analyzer.",
    "work/smallurl.html": "Short links you can print and still own.",
    "work/ujify.html": "Timed lyrics for the songs that have none.",
    "work/viidii.html": "Presence recorded while the lecture is happening.",
    "work/zikfash.html": "Device-first writes. SQLite WAL. Works with no network.",
    "field-notes/index.html": "What paper records actually do, observed on site.",
    "field-notes/kit.html": "Six fields. One sheet. Print is the export.",
    "lab/index.html": "Small experiments that survive a dead network.",
    "lab/friction/index.html": "A rejected field, and the value typed to escape it.",
    "notes/index.html": "The decision, the trade-off, and the open target.",
    "notes/attendance-proxy.html": "The proxy problem, and what a rotating token changes.",
    "notes/measurement-books.html": "Retrieval under pressure, with fabric on the table.",
    "notes/hash-is-a-receipt.html": "A hash proves an edit happened. It cannot stop one.",
    "chatlasso/index.html": "Rope in your AI chats. Export them clean.",
}

# Pages that belong to another site or another job.
SKIP = {"404.html", "privacy.html", "zikfash/index.html"}

NOTE_NUMBERS = {
    "notes/attendance-proxy.html": "N-01",
    "notes/measurement-books.html": "N-02",
    "notes/hash-is-a-receipt.html": "N-03",
}

MARK = (
    '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" '
    'stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" '
    'aria-hidden="true">'
    '<path d="M4.6 20.4 3.9 7.4A1.6 1.6 0 0 1 5.5 5.7h13a1.6 1.6 0 0 1 1.6 1.7l-.7 13"/>'
    '<path d="M5.2 8.2c1.8-1 4.2-1.6 6.8-1.6s5 .6 6.8 1.6" stroke-linecap="round"/>'
    '<path d="M12 6.8v12.9" stroke-width="1" stroke-dasharray="1.6 1.6"/>'
    "</svg>"
)


def browser():
    for candidate in CHROME_CANDIDATES:
        if Path(candidate).exists():
            return candidate
    for name in ("chrome", "msedge", "google-chrome", "chromium"):
        found = shutil.which(name)
        if found:
            return found
    sys.exit("No Chrome or Edge found. Install one, or pass CHROME=... in the environment.")


def slug(rel: str) -> str:
    if rel == "index.html":
        return "home"
    stem = rel[: -len(".html")] if rel.endswith(".html") else rel
    return stem.replace("/index", "").replace("/", "-")


def kicker(rel: str) -> tuple[str, str]:
    """Return (muted prefix, ink suffix) for the top-right label."""
    if rel in NOTE_NUMBERS:
        return "NOTES /", NOTE_NUMBERS[rel]
    if rel == "index.html":
        return "", ""  # the wordmark already says INTITECH; no label needed
    if rel == "paperless.html":
        return "SERVICE /", "PAPERLESS"
    if rel == "lab/index.html":
        return "", "LAB"
    folder, _, name = rel.rpartition("/")
    name = name.replace(".html", "").replace("index", "")
    labels = {
        "approach": ("", "APPROACH"),
        "proof": ("", "PROOF"),
        "work": ("SYSTEMS /", name.upper()),
        "paperless": ("PAPERLESS /", name.upper()),
        "field-notes": ("FIELD NOTES /", name.upper() or "INDEX"),
        "notes": ("NOTES /", "INDEX"),
        "chatlasso": ("", "CHATLASSO"),
        "zikfash": ("", "ZIKFASH"),
    }
    return labels.get(folder, ("", folder.upper()))


def clean(fragment: str) -> str:
    text = re.sub(r"<[^>]+>", " ", fragment)
    text = re.sub(r"\s+", " ", html.unescape(text)).strip()
    return text.replace("'", "\u2019")


def font_face(family: str, file: Path) -> str:
    data = base64.b64encode(file.read_bytes()).decode("ascii")
    return (
        "@font-face{font-family:'%s';font-style:normal;font-weight:400 600;font-display:block;"
        "src:url(data:font/woff2;base64,%s) format('woff2')}" % (family, data)
    )


def size_for(title: str) -> int:
    if len(title) <= 18:
        return 96
    if len(title) <= 30:
        return 84
    if len(title) <= 48:
        return 72
    if len(title) <= 74:
        return 60
    return 52


def card_html(title: str, sub: str, prefix: str, label: str, css_fonts: str) -> str:
    weight = "600"
    kick = ""
    if label:
        lead = f"<span>{prefix}</span> " if prefix else ""
        kick = f'<div class="kick">{lead}<b>{label}</b></div>'
    return f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<style>
{css_fonts}
*{{box-sizing:border-box;margin:0;padding:0}}
html,body{{width:1200px;height:630px}}
body{{
  background:#faf9f5;color:#1a1a14;
  font-family:'Inter',sans-serif;-webkit-font-smoothing:antialiased;
  position:relative;
}}
.frame{{position:absolute;inset:26px;border:1px solid #e2e1d8}}
.card{{
  position:absolute;inset:26px;padding:48px 56px 42px;
  display:flex;flex-direction:column;justify-content:space-between;
}}
.top{{display:flex;align-items:center;justify-content:space-between}}
.brand{{display:flex;align-items:center;gap:11px;color:#1a1a14}}
.brand svg{{display:block}}
.word{{font-size:18px;font-weight:600;letter-spacing:.16em}}
.kick{{font-family:'JetBrains Mono',monospace;font-size:12.5px;letter-spacing:.17em;color:#6e6e65;text-transform:uppercase;white-space:nowrap}}
.kick b{{color:#1a1a14;font-weight:600}}
h1{{
  font-size:{size_for(title)}px;line-height:1.06;letter-spacing:-.028em;font-weight:{weight};
  max-width:960px;text-wrap:balance;margin-top:auto;margin-bottom:auto;padding-right:40px;
}}
.foot{{border-top:1px solid #1a1a14;padding-top:15px;display:flex;justify-content:space-between;align-items:baseline;gap:40px}}
.sub{{font-size:16.5px;line-height:1.35;color:#3a3a31;max-width:780px}}
.url{{font-family:'JetBrains Mono',monospace;font-size:12.5px;color:#6e6e65;white-space:nowrap;display:flex;align-items:center;gap:8px}}
.dot{{width:6px;height:6px;background:#1b4dd8;display:block}}
</style></head>
<body>
  <div class="frame"></div>
  <div class="card">
    <div class="top">
      <div class="brand">{MARK}<span class="word">INTITECH</span></div>
      {kick}
    </div>
    <h1>{html.escape(title)}</h1>
    <div class="foot">
      <div class="sub">{html.escape(sub)}</div>
      <div class="url"><span class="dot"></span>intitech.dev</div>
    </div>
  </div>
</body></html>
"""


def main() -> None:
    needle = sys.argv[1].lower() if len(sys.argv) > 1 else ""
    chrome = browser()
    OUT.mkdir(parents=True, exist_ok=True)
    css_fonts = "\n".join(
        [
            font_face("Inter", FONTS / "inter-latin.woff2"),
            font_face("JetBrains Mono", FONTS / "jetbrains-mono-latin.woff2"),
        ]
    )

    pages = sorted(p for p in ROOT.rglob("*.html") if "Claude-chats" not in p.parts)
    made, missing = [], []

    for page in pages:
        rel = page.relative_to(ROOT).as_posix()
        if rel in SKIP or needle not in rel.lower():
            continue
        title_match = re.search(r"<h1[^>]*>([\s\S]*?)</h1>", page.read_text(encoding="utf-8"))
        sub = SUBS.get(rel)
        if not title_match or not sub:
            missing.append(rel)
            continue
        title = clean(title_match.group(1)).rstrip(".")
        prefix, label = kicker(rel)
        markup = card_html(title, sub, prefix, label, css_fonts)

        with tempfile.TemporaryDirectory() as tmp:
            source = Path(tmp) / f"{slug(rel)}.html"
            source.write_text(markup, encoding="utf-8")
            target = OUT / f"{slug(rel)}.png"
            subprocess.run(
                [
                    chrome,
                    "--headless=new",
                    "--disable-gpu",
                    "--hide-scrollbars",
                    "--force-device-scale-factor=1",
                    "--window-size=1200,630",
                    "--virtual-time-budget=3000",
                    f"--screenshot={target}",
                    source.as_uri(),
                ],
                check=False,
                capture_output=True,
            )
            if not target.exists():
                missing.append(f"{rel} (render failed)")
                continue
        made.append((rel, target.name, target.stat().st_size))

    for rel, name, size in made:
        print(f"{size // 1024:>4} KB  assets/og/{name:<28} {rel}")
    print(f"\n{len(made)} cards written to assets/og/")
    if missing:
        print("SKIPPED (no H1 or no sub-line):")
        for rel in missing:
            print("  ", rel)


if __name__ == "__main__":
    main()
