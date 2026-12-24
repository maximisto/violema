"""Amendment 1 to PROTOCOL2.md: a second fetch attempt for files the frozen fetch step could not get.

  python fetch_amendment1.py SRC_DIR

Reads SRC_DIR/fetch_log.json (written by `run2.py fetch`) and, for each file not fetched, asks for the same URL
from the same container with curl:

1. with characters curl refuses in a URL (a space, for example) percent-encoded, as a browser sends them;
2. if every try ends in a connection error (no HTTP status), three more tries over HTTP/1.1.

Nothing else is tried. Writes SRC_DIR/fetch_log_amendment1.json. No frozen file is changed.
"""
from __future__ import annotations

import json
import os
import subprocess
import sys
import time
import urllib.parse

UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36"


def encoded(url: str) -> str:
    """The URL with unsafe characters percent-encoded. Escapes already in it are kept."""
    return urllib.parse.quote(url, safe=":/?#[]@!$&'()*+,;=%~-._")


def tries(url: str, out: str, extra: list[str]) -> tuple[bool, list[dict]]:
    rows = []
    for _ in range(3):
        r = subprocess.run(["curl", "-sS", "-L", "-m", "180", "-A", UA, *extra, "-o", out, "-w", "%{http_code} %{url_effective}", url],
                           capture_output=True, text=True)
        ok = os.path.exists(out) and open(out, "rb").read(1024).lstrip().startswith(b"%PDF-")
        rows.append({"flags": extra, "status": r.stdout.strip()[:300], "error": r.stderr.strip()[:300]})
        if ok:
            return True, rows
        if os.path.exists(out):
            os.remove(out)
        time.sleep(5)
    return False, rows


def main(src_dir: str) -> None:
    log = []
    for row in json.load(open(os.path.join(src_dir, "fetch_log.json"))):
        if row["fetched"]:
            continue
        out = os.path.join(src_dir, row["id"] + ".pdf")
        url = encoded(row["url"])
        new = {"id": row["id"], "url_listed": row["url"], "url_asked": url, "fetched": False, "tries": []}
        if url != row["url"]:
            ok, t = tries(url, out, [])
            new["tries"] += t
        else:
            ok, t = False, row["tries"]  # the frozen step already made these three tries with this URL
        if not ok and all(x["status"].startswith("000") for x in t):
            ok, t2 = tries(url, out, ["--http1.1"])
            new["tries"] += t2
        new["fetched"] = ok
        if ok:
            new["bytes"] = os.path.getsize(out)
        log.append(new)
        print(row["id"], "pdf" if ok else "NOT FETCHED", new["tries"][-1]["status"][:120] if new["tries"] else "", new["tries"][-1]["error"][:120] if new["tries"] else "", flush=True)
    json.dump(log, open(os.path.join(src_dir, "fetch_log_amendment1.json"), "w"), indent=1)


if __name__ == "__main__":
    main(sys.argv[1])
