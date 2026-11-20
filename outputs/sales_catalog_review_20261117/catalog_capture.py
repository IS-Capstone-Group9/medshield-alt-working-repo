"""Capture public generic-name reference pages; all sales joins stay local."""

from argparse import ArgumentParser
from collections import Counter
from concurrent.futures import ThreadPoolExecutor, as_completed
import csv
from datetime import datetime, timezone
import hashlib
from html import unescape
import json
from pathlib import Path
import re
from threading import Event, Lock
import time
from urllib.error import HTTPError
from urllib.request import Request, urlopen

DIR = Path(__file__).resolve().parent
ROOT = DIR.parents[1]
BASE = "https://www.renalcarematters.com/drugs/"
INDEX = BASE + "search-index.json"
FAMILY = ROOT / "outputs/product_family_draft_20261111/family_mapping_v1_1_candidate.csv"


def normalize(text):
    return re.sub(r"[^a-z0-9]", "", str(text).casefold())


def get(url):
    request = Request(url, headers={"User-Agent": "Mozilla/5.0", "Referer": BASE})
    with urlopen(request, timeout=10) as response:
        if not response.geturl().startswith(BASE):
            raise ValueError("public drug-index redirect left expected path")
        return response.read()


def table_rows(html):
    def clean(value):
        return " ".join(unescape(re.sub(r"<[^>]+>", " ", value)).split())

    table = re.search(r'<table\b[^>]+id="dd-products"[^>]*>(.*?)</table>', html, re.S)
    if not table:
        return []
    rows = []
    for tr in re.findall(r"<tr\b[^>]*>(.*?)</tr>", table[1], re.S):
        td = re.findall(r"<td\b[^>]*>(.*?)</td>", tr, re.S)
        if len(td) != 8:
            continue
        brand = re.search(r'<span class="dd-brand">(.*?)</span>', td[0], re.S)
        generic = re.search(r'<span class="dd-sub">(.*?)</span>', td[0], re.S)
        if not (brand and generic):
            continue
        pack = re.search(r'<span class="dd-sub">(.*?)</span>', td[1], re.S)
        presentation = re.split(r'<span class="dd-sub">', td[1])[0]
        rows.append({
            "brand": clean(brand[1]),
            "generic": clean(generic[1]),
            "presentation": clean(presentation),
            "package": clean(pack[1]) if pack else "",
            "registration": clean(td[5]),
        })
    return rows


def main():
    cli = ArgumentParser(description=__doc__)
    cli.add_argument("--max-pages", type=int, default=300)
    args = cli.parse_args()
    raw_index = get(INDEX)
    index = json.loads(raw_index)
    retrieved_at = datetime.now(timezone.utc).astimezone().isoformat(timespec="seconds")
    official_index = {
        "url": INDEX,
        "retrieved_at": retrieved_at,
        "sha256": hashlib.sha256(raw_index).hexdigest(),
        "entries": [{
            "slug": item["s"], "generic": item["n"],
            "brands": item.get("b", []),
            "forms": item.get("f", []),
        } for item in index],
    }
    (DIR / "public_generic_index.json").write_text(
        json.dumps(official_index, ensure_ascii=False, separators=(",", ":")),
        encoding="utf-8",
    )
    with FAMILY.open(encoding="utf-8-sig", newline="") as f:
        seeds = Counter(normalize(x["family_v1"]) for x in csv.DictReader(f))
    page_priority = Counter()
    for item in official_index["entries"]:
        brand_keys = {normalize(brand) for brand in item["brands"] if len(normalize(brand)) >= 4}
        generic_key = normalize(item["generic"])
        if len(generic_key) >= 5:
            brand_keys.add(generic_key)
        page_priority[item["slug"]] = sum(seeds.get(key, 0) for key in brand_keys)
    selected = [slug for slug, hits in page_priority.most_common(args.max_pages) if hits]
    output = DIR / "public_presentation_capture.jsonl"
    rate_limited = Event()
    rate_lock = Lock()
    previous_start = 0.0

    def capture(slug):
        nonlocal previous_start
        url = BASE + slug + "/"
        with rate_lock:
            if rate_limited.is_set():
                return {"slug": slug, "url": url, "status": "skipped_after_http_429"}
            pending_delay = 0.42 - (time.monotonic() - previous_start)
            if pending_delay > 0:
                time.sleep(pending_delay)
            previous_start = time.monotonic()
        try:
            raw = get(url)
            rows = table_rows(raw.decode("utf-8"))
            return {
                "slug": slug, "url": url, "status": "ok" if rows else "no_table_rows",
                "sha256": hashlib.sha256(raw).hexdigest(), "rows": rows,
            }
        except HTTPError as e:
            if e.code == 429:
                rate_limited.set()
            return {"slug": slug, "url": url, "status": f"http_{e.code}"}
        except (OSError, ValueError) as e:
            return {"slug": slug, "url": url, "status": type(e).__name__}

    counts = Counter()
    with output.open("w", encoding="utf-8", newline="\n") as dest:
        with ThreadPoolExecutor(max_workers=3) as pool:
            for future in as_completed([pool.submit(capture, slug) for slug in selected]):
                result = future.result()
                dest.write(json.dumps(result, ensure_ascii=False, separators=(",", ":")) + "\n")
                dest.flush()
                counts[result["status"]] += 1
                if sum(counts.values()) % 50 == 0:
                    print(f"Captured {sum(counts.values())} of {len(selected)} pages", flush=True)
    print(json.dumps({"public_generic_entries": len(index), "detail_pages_requested": len(selected), "results": counts}))


if __name__ == "__main__":
    main()
