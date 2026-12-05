#!/usr/bin/env python3
"""Copy the nav and footer from index.html into every other page.

The site has no build step, so the shared header and footer are repeated in
each HTML file. Edit them in index.html only, then run:

    python3 scripts/sync_layout.py

Each page marks its slots with the comments <!-- NAV --> and <!-- FOOTER -->
immediately before the <nav ...> / <footer ...> element that gets replaced.
The link to the current page gets aria-current="page" (the gold underline).
"""
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
NAV_RE = re.compile(r'(<!-- NAV[^>]*-->\s*)<nav class="site-nav".*?</nav>|(<!-- NAV[^>]*-->\s*)<nav></nav>', re.S)
FOOT_RE = re.compile(r'(<!-- FOOTER[^>]*-->\s*)<footer.*?</footer>', re.S)


def main() -> int:
    index = (ROOT / "index.html").read_text()
    nav = re.search(r'<nav class="site-nav".*?</nav>', index, re.S).group(0)
    nav = nav.replace(' aria-current="page"', "")
    footer = re.search(r'<footer class="site-footer".*?</footer>', index, re.S).group(0)

    for page in sorted(ROOT.glob("*.html")):
        html = page.read_text()
        this_nav = nav.replace(
            f'<a href="{page.name}">', f'<a href="{page.name}" aria-current="page">', 1
        ) if page.name != "index.html" else nav
        new, n1 = NAV_RE.subn(lambda m: (m.group(1) or m.group(2)) + this_nav, html, count=1)
        new, n2 = FOOT_RE.subn(lambda m: m.group(1) + footer, new, count=1)
        if not (n1 and n2):
            print(f"skip {page.name}: missing <!-- NAV --> or <!-- FOOTER --> marker")
            continue
        if new != html:
            page.write_text(new)
            print(f"updated {page.name}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
