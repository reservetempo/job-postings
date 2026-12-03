"""List Québec emploi job offers that match the job-postings search.

Québec emploi (the Québec government's job board) has no email alerts for job
seekers, so this reads the site the way a search engine does: the public
sitemap that robots.txt points to, then the public page of each offer whose
URL matches the search words, and the schema.org JobPosting data in it. It
changes nothing and sends one request a second.

It prints a JSON list, one object per offer within --km (30) of downtown Montréal,
for Claude to add to jobs.js (see CLAUDE.md). Offers already in jobs.js (same
offer id in a link) are left out.

    python tools/quebec_emploi.py                    # every open offer
    python tools/quebec_emploi.py --since 2026-12-03 # changed since that date
"""

import argparse
import datetime as dt
import html
import json
import math
import re
import sys
import time
import urllib.request
from pathlib import Path

SITE = "https://www.quebecemploi.gouv.qc.ca"
UA = "job-postings-tracker/1.0"
MONTREAL = (45.5017, -73.5673)  # downtown, the centre of the search radius

# Matched against the offer's URL slug (its title and city, without accents).
# The same trades as the Indeed alerts: electromechanics, automation, controls,
# service and maintenance technicians, wiring, mechatronics.
INCLUDE = re.compile(
    r"electromec|automatisation|automaticien|mecatroni|electrotechnic|robot"
    r"|cableu|cablage|controles?-du-batiment"
    r"|technicien\w*-(?:\w+-){0,3}(?:maintenance|service|electri|instrument|regulation"
    r"|mise-en-service|automat)")
EXCLUDE = re.compile(
    r"ingenieu|directeu|directrice|charge-de-projet|chargee|responsable|superviseu"
    r"|contremai|gestionnaire|manager|senior|coordonnat|conseill|vendeu|represent"
    r"|genie|qualite|budget|architect|laboratoire|informatique|comptab|pharmac|dentaire"
    r"|operat")
NIGHT = re.compile(r"\bnuits?\b|\bnight|jour\s*/\s*nuit|rotation", re.I)
# Sentences that ask for years of experience or an electrician's licence.
YEARS = re.compile(r"[^.;\n]*\b\d+\s*(?:à\s*\d+\s*)?(?:ans|années?|years?)\b[^.;\n]*", re.I)
LICENCE = re.compile(r"[^.;\n]*(?:licence\s*C\b|classe\s*C\b|carte\s+de\s+compétence|certificat\s+de\s+qualification)[^.;\n]*", re.I)


def experience_field(page):
    """The offer page's own "Expérience" field: "Aucune expérience", "1 à 2 ans"…"""
    t = re.sub(r"<script.*?</script>|<style.*?</style>", " ", page, flags=re.S)
    lines = [x.strip() for x in html.unescape(re.sub(r"<[^>]+>", "\n", t)).splitlines() if x.strip()]
    for i, line in enumerate(lines[:-1]):
        if line == "Expérience":
            return lines[i + 1]
    return None


def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read().decode("utf-8", "replace")


def km(a, b):
    (la1, lo1), (la2, lo2) = [(math.radians(x), math.radians(y)) for x, y in (a, b)]
    h = math.sin((la2 - la1) / 2) ** 2 + math.cos(la1) * math.cos(la2) * math.sin((lo2 - lo1) / 2) ** 2
    return 6371 * 2 * math.asin(math.sqrt(h))


def text_of(fragment):
    t = re.sub(r"<(br|/p|/li)[^>]*>", "\n", fragment or "", flags=re.I)
    t = html.unescape(re.sub(r"<[^>]+>", " ", t)).replace("\xa0", " ")
    return re.sub(r"[ \t]+", " ", re.sub(r"\n\s*", "\n", t)).strip()


def job_posting(page):
    for m in re.finditer(r'<script[^>]*application/ld\+json[^>]*>(.*?)</script>', page, re.S):
        try:
            d = json.loads(m.group(1))
        except ValueError:
            continue
        for item in d if isinstance(d, list) else [d]:
            if isinstance(item, dict) and item.get("@type") == "JobPosting":
                return item
    return None


def pay_of(jp):
    v = ((jp.get("baseSalary") or {}).get("value")) or {}
    lo, hi, unit = v.get("minValue"), v.get("maxValue"), (v.get("unitText") or "").upper()
    if not lo:
        return None
    per = {"HOUR": "hour", "YEAR": "year"}.get(unit, unit.lower() or "hour")
    return {"min": lo, "max": hi if hi and hi >= lo else None, "per": per}


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("--since", help="only offers changed on or after this date (YYYY-MM-DD)")
    ap.add_argument("--km", type=float, default=30, help="radius around downtown Montréal (default 30)")
    ap.add_argument("--jobs", default=str(Path(__file__).resolve().parent.parent / "jobs.js"),
                    help="jobs.js, to leave out offers already there")
    args = ap.parse_args()

    known = Path(args.jobs).read_text(encoding="utf-8") if Path(args.jobs).exists() else ""
    sitemap = get(SITE + "/sitemap.xml")
    candidates = []
    for url, lastmod in re.findall(r"<loc>([^<]+/visualisation-de-l-offre)</loc>\s*<lastmod>([^<]+)</lastmod>", sitemap):
        slug = url.split("/")[-2]
        offer_id = slug[:36]
        if offer_id in known or not INCLUDE.search(slug) or EXCLUDE.search(slug):
            continue
        if args.since and lastmod[:10] < args.since:
            continue
        candidates.append(url)

    today = dt.date.today().isoformat()
    out, skipped = [], []
    for i, url in enumerate(candidates):
        if i:
            time.sleep(1)
        try:
            page = get(url)
            jp = job_posting(page)
        except Exception as e:  # one bad page shouldn't stop the run
            skipped.append({"url": url, "why": str(e)})
            continue
        if not jp:
            skipped.append({"url": url, "why": "no JobPosting data"})
            continue
        place = (jp.get("jobLocation") or {})
        addr, geo = place.get("address") or {}, place.get("geo") or {}
        if geo.get("latitude") is None:
            skipped.append({"url": url, "why": "no location"})
            continue
        dist = km(MONTREAL, (geo["latitude"], geo["longitude"]))
        if dist > args.km or (jp.get("validThrough") or "9999")[:10] < today:
            continue
        desc = text_of(jp.get("description"))
        night = sorted({m.group(0).lower() for m in NIGHT.finditer(desc)})
        out.append({
            "offer_id": url.split("/")[-2][:36],
            "link": url,
            "title": html.unescape(jp.get("title") or "").strip(),
            "company": (jp.get("hiringOrganization") or {}).get("name"),
            "address": ", ".join(x for x in (addr.get("streetAddress"), addr.get("addressLocality"), addr.get("postalCode")) if x),
            "city": addr.get("addressLocality"),
            "km_from_downtown": round(dist, 1),
            "pay": pay_of(jp),
            "posted": (jp.get("datePosted") or "")[:10],
            "valid_through": (jp.get("validThrough") or "")[:10],
            "hours": jp.get("workHours"),
            "employment_type": jp.get("employmentType"),
            "night_words": night,
            "experience_field": experience_field(page),
            "experience_words": [m.group(0).strip() for m in YEARS.finditer(desc)][:5],
            "licence_words": [m.group(0).strip() for m in LICENCE.finditer(desc)][:3],
            "description": desc[:1500],
        })

    sys.stdout.reconfigure(encoding="utf-8")
    json.dump({"matched_urls": len(candidates), "offers": out, "skipped": skipped},
              sys.stdout, ensure_ascii=False, indent=1)
    print()


if __name__ == "__main__":
    main()
