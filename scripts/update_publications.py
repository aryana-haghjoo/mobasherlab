#!/usr/bin/env python3
"""Refresh data/publications.json from NASA ADS.

Usage:
    ADS_TOKEN=... python3 scripts/update_publications.py

Runs weekly in .github/workflows/update-publications.yml (needs the repo
secret ADS_TOKEN; get one at https://ui.adsabs.harvard.edu/user/settings/token).
Standard library only. If ADS fails, the existing JSON is left untouched so the
site never loses its list.
"""
import datetime
import html
import json
import os
import pathlib
import re
import sys
import time
import urllib.parse
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "data" / "publications.json"

# Surname match restricted to the astronomy database: an ORCID-only query
# misses older papers, and the database filter excludes a namesake in
# structural engineering whose papers live in other ADS collections.
QUERY = 'author:"Mobasher, B" property:refereed database:astronomy'
ROWS = 2000  # ADS maximum per request; the full record is ~430 papers
FIELDS = "bibcode,title,author,pub,year,doi,citation_count"


def fetch(token: str) -> dict:
    params = urllib.parse.urlencode(
        {"q": QUERY, "sort": "date desc", "rows": ROWS, "fl": FIELDS}
    )
    req = urllib.request.Request(
        f"https://api.adsabs.harvard.edu/v1/search/query?{params}",
        headers={"Authorization": f"Bearer {token}"},
    )
    last = None
    for attempt in range(3):
        try:
            with urllib.request.urlopen(req, timeout=30) as r:
                return json.load(r)
        except Exception as e:  # network error or HTTP 5xx/429
            last = e
            time.sleep(2 ** attempt)
    raise RuntimeError(f"ADS request failed after 3 attempts: {last}")


def clean(text: str) -> str:
    """ADS titles carry HTML entities and tags such as <SUB>; reduce to plain text."""
    prev = None
    while prev != text:
        prev, text = text, html.unescape(text)
    return re.sub(r"\s+", " ", re.sub(r"</?[A-Za-z][^<>]*>", "", text)).strip()


def short_authors(authors):
    if not authors:
        return ""
    if len(authors) <= 3:
        return "; ".join(authors)
    return "; ".join(authors[:3]) + "; et al."


def main() -> int:
    token = os.environ.get("ADS_TOKEN")
    if not token:
        print("ADS_TOKEN not set; leaving publications.json unchanged.")
        return 0
    resp = fetch(token)["response"]
    papers = [
        {
            "bibcode": d["bibcode"],
            "title": clean((d.get("title") or ["(untitled)"])[0]),
            "authors": short_authors(d.get("author")),
            "first_author": (d.get("author") or [""])[0],
            "pub": clean(d.get("pub", "")),
            "year": d.get("year", ""),
            "citations": d.get("citation_count", 0),
        }
        for d in resp.get("docs", [])
    ]
    if not papers:
        print("ADS returned no papers; leaving publications.json unchanged.")
        return 0
    data = {
        "source": "NASA ADS",
        "query": QUERY,
        "updated": datetime.date.today().isoformat(),
        "total": resp.get("numFound", len(papers)),
        "papers": papers,
    }
    OUT.write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n")
    print(f"Wrote {len(papers)} of {data['total']} papers to {OUT}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
