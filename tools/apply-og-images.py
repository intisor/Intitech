#!/usr/bin/env python3
"""Point every page's social meta at the generated card in assets/og/.

Idempotent: re-run after tools/social_cards.py and the tags are rewritten in
place, never duplicated.

    python tools/apply-og-images.py
"""

import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from social_cards import SUBS, clean, slug  # noqa: E402

ROOT = Path(__file__).resolve().parents[1]
BASE = "https://intitech.dev/assets/og"

OG_BLOCK = re.compile(r'^\s*<meta property="og:image[^>]*>\s*\n', re.MULTILINE)


def tags(rel: str, title: str) -> str:
    alt = f"INTITECH — {title}".replace('"', "&quot;")
    return (
        f'<meta property="og:image" content="{BASE}/{slug(rel)}.png">\n'
        f'<meta property="og:image:type" content="image/png">\n'
        f'<meta property="og:image:width" content="1200">\n'
        f'<meta property="og:image:height" content="630">\n'
        f'<meta property="og:image:alt" content="{alt}">\n'
    )


def patch(page: Path, rel: str) -> bool:
    text = page.read_text(encoding="utf-8")
    original = text

    title_match = re.search(r"<h1[^>]*>([\s\S]*?)</h1>", text)
    if not title_match:
        print("  no h1:", rel)
        return False
    title = clean(title_match.group(1)).rstrip(".")

    text = OG_BLOCK.sub("", text)
    text = re.sub(
        r'<meta name="twitter:card" content="summary">',
        '<meta name="twitter:card" content="summary_large_image">',
        text,
    )

    url_line = re.search(r'^(\s*)<meta property="og:url"[^>]*>\s*$', text, re.MULTILINE)
    if not url_line:
        print("  no og:url:", rel)
        return False
    indent = url_line.group(1)
    block = "".join(indent + line + "\n" for line in tags(rel, title).splitlines())
    text = text[: url_line.end()] + "\n" + block.rstrip("\n") + text[url_line.end():]

    if 'name="twitter:image"' in text:
        text = re.sub(
            r'<meta name="twitter:image" content="[^"]*">',
            f'<meta name="twitter:image" content="{BASE}/{slug(rel)}.png">',
            text,
        )
    else:
        anchor = re.search(r'^(\s*)<meta name="twitter:card"[^>]*>$', text, re.MULTILINE)
        if anchor:
            text = (
                text[: anchor.end()]
                + f'\n{anchor.group(1)}<meta name="twitter:image" content="{BASE}/{slug(rel)}.png">'
                + text[anchor.end():]
            )

    if 'name="twitter:site"' not in text:
        anchor = re.search(r'^(\s*)<meta name="twitter:card"[^>]*>$', text, re.MULTILINE)
        if anchor:
            text = (
                text[: anchor.end()]
                + f'\n{anchor.group(1)}<meta name="twitter:site" content="@intitechdev">'
                + text[anchor.end():]
            )

    if text != original:
        page.write_text(text, encoding="utf-8", newline="")
        return True
    return False


def main() -> None:
    changed = []
    for rel in sorted(SUBS):
        page = ROOT / rel
        if not page.exists():
            print("  missing page:", rel)
            continue
        if patch(page, rel):
            changed.append(rel)
    print("\n".join(changed))
    print(f"\n{len(changed)} pages updated")


if __name__ == "__main__":
    main()
