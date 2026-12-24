"""Run a set of PDFs through the web-copy converter and score it by the frozen rules in PROTOCOL2.md.

  python run2.py fetch    MANIFEST.json SRC_DIR              # download the listed PDFs
  python run2.py prep     MANIFEST.json SRC_DIR WORK_DIR     # step 1 for every file, and the list of writer calls
  python run2.py assemble MANIFEST.json WORK_DIR             # steps 3 and 4 for every file (run after the writer, and again after the proofreader)
  python run2.py kits     MANIFEST.json WORK_DIR BLIND_DIR   # the folders the blind reader judges
  python run2.py score    MANIFEST.json WORK_DIR BLIND_DIR   # one line per file and the totals

Steps 2 (writer), 5 (proofreader) and 7 (blind reader) are vision-model calls with the fixed prompts in ../prompts/.
`prep` and `assemble` print the exact calls to make.
"""
from __future__ import annotations

import json
import os
import shutil
import subprocess
import sys
import time
import traceback

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)

PAGES_PER_CALL = 6
PASS_MARK = 16
UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36"


def entries(manifest):
    d = json.load(open(manifest))
    return d["test"] if isinstance(d, dict) else d


def fetch(manifest, src_dir):
    """Three tries per file, following redirects. A file counts as fetched only if it starts as a PDF."""
    os.makedirs(src_dir, exist_ok=True)
    log = []
    for e in entries(manifest):
        out = os.path.join(src_dir, e["id"] + ".pdf")
        row = {"id": e["id"], "url": e["url"], "fetched": False, "tries": []}
        for attempt in range(3):
            r = subprocess.run(["curl", "-sS", "-L", "-m", "180", "-A", UA, "-o", out, "-w", "%{http_code} %{url_effective}", e["url"]],
                               capture_output=True, text=True)
            ok = os.path.exists(out) and open(out, "rb").read(1024).lstrip().startswith(b"%PDF-")
            row["tries"].append({"status": r.stdout.strip()[:300], "error": r.stderr.strip()[:300]})
            if ok:
                row["fetched"] = True
                row["bytes"] = os.path.getsize(out)
                break
            time.sleep(5)
        if not row["fetched"] and os.path.exists(out):
            os.rename(out, out + ".bad")
        log.append(row)
        print(e["id"], "pdf" if row["fetched"] else "NOT FETCHED", row["tries"][-1]["status"][:120], row["tries"][-1]["error"][:120], flush=True)
    json.dump(log, open(os.path.join(src_dir, "fetch_log.json"), "w"), indent=1)


def chunks(pages):
    return [pages[i:i + PAGES_PER_CALL] for i in range(0, len(pages), PAGES_PER_CALL)]


def prep_all(manifest, src_dir, work_dir):
    import prep
    calls = []
    for e in entries(manifest):
        src, work = os.path.join(src_dir, e["id"] + ".pdf"), os.path.join(work_dir, e["id"])
        os.makedirs(os.path.join(work, "pages"), exist_ok=True)
        status = {"id": e["id"]}
        try:
            if not os.path.exists(src):
                status["not_fetched"] = True
            else:
                shutil.copy(src, os.path.join(work, "source.pdf"))
                man = prep.prep(src, work)
                status.update(pages=man["pages_in_document"], converted=len(man["pages_converted"]), cut=man["cut_at_page_limit"],
                              modes="".join({"stored": "s", "mixed": "x", "machine-read": "m"}.get(p["mode"], "?") for p in man["pages"]))
                for c in chunks(man["pages_converted"]):
                    calls.append({"id": e["id"], "folder": os.path.abspath(work), "first": c[0], "last": c[-1]})
        except Exception as ex:
            status["crashed"] = f"{type(ex).__name__}: {ex}"[:300]
            traceback.print_exc(limit=2)
        json.dump(status, open(os.path.join(work, "status.json"), "w"))
        print(json.dumps(status), flush=True)
    json.dump(calls, open(os.path.join(work_dir, "calls.json"), "w"), indent=1)
    print(f"{len(calls)} writer calls listed in {os.path.join(work_dir, 'calls.json')}")


def assemble_all(manifest, work_dir):
    import assemble, check
    proofs = []
    for e in entries(manifest):
        work = os.path.join(work_dir, e["id"])
        status = json.load(open(os.path.join(work, "status.json")))
        if status.get("not_fetched") or status.get("crashed"):
            continue
        try:
            rep = assemble.build(work)
            chk = check.run(work)
            status.update(missing_pages=rep["missing_pages"], floor_pass=chk["floor_pass"],
                          floor_failed=[k for k, v in chk["floor"].items() if not v],
                          pages_to_proofread=chk["pages_to_proofread"])
            status.pop("crashed_assemble", None)
            for c in chunks([p for p in chk["pages_to_proofread"] if p not in rep["missing_pages"]]):
                proofs.append({"id": e["id"], "folder": os.path.abspath(work), "pages": c})
        except Exception as ex:
            status["crashed_assemble"] = f"{type(ex).__name__}: {ex}"[:300]
            traceback.print_exc(limit=2)
        json.dump(status, open(os.path.join(work, "status.json"), "w"))
        print(json.dumps(status), flush=True)
    # The proofreader runs once, on the pages flagged by the first assembly. A second assembly does not list new calls.
    out = os.path.join(work_dir, "proof_calls.json")
    if os.path.exists(out):
        print(f"proofreading was already listed in {out}; pages still flagged after it: {sum(len(c['pages']) for c in proofs)}")
    else:
        json.dump(proofs, open(out, "w"), indent=1)
        print(f"{len(proofs)} proofreader calls listed in {out}")


def kits(manifest, work_dir, blind_dir):
    import kit
    for e in entries(manifest):
        work = os.path.join(work_dir, e["id"])
        status = json.load(open(os.path.join(work, "status.json")))
        if status.get("not_fetched") or status.get("crashed") or status.get("crashed_assemble"):
            continue
        info = kit.build(work, os.path.join(blind_dir, e["id"]))
        print(e["id"], info["pages_to_judge"], flush=True)


def score_one(work, blind):
    status = json.load(open(os.path.join(work, "status.json")))
    row = {"id": status["id"], "tested": True, "reader": False, "floor": False, "serious": None, "why": []}
    if status.get("not_fetched"):
        row.update(tested=False, why=["could not be fetched"])
        return row
    for k in ("crashed", "crashed_assemble"):
        if status.get(k):
            row["why"].append("converter crashed: " + status[k])
            return row
    if status.get("missing_pages"):
        row["why"].append(f"pages with no copy: {status['missing_pages']}")
    row["floor"] = bool(status.get("floor_pass"))
    if not row["floor"]:
        row["why"].append("machine floor: " + ", ".join(status.get("floor_failed", [])))
    vp = os.path.join(blind, "reader", "verdict.json")
    if not os.path.exists(vp):
        row["why"].append("no verdict from the reader")
        return row
    verdict = json.load(open(vp))
    n = sum(len(p.get("serious", [])) for p in verdict.get("pages", []))
    row["serious"] = n
    row["reader"] = n == 0 and not status.get("missing_pages")
    if n:
        codes = {}
        for p in verdict["pages"]:
            for x in p.get("serious", []):
                codes[x["code"]] = codes.get(x["code"], 0) + 1
        row["why"].append("reader: " + ", ".join(f"{k} x{c}" for k, c in sorted(codes.items())))
    return row


def score(manifest, work_dir, blind_dir):
    rows = [score_one(os.path.join(work_dir, e["id"]), os.path.join(blind_dir, e["id"])) for e in entries(manifest)]
    for r in rows:
        print(r["id"], ("reader PASS" if r["reader"] else "reader fail") if r["tested"] else "NOT TESTED",
              "floor ok" if r["floor"] else "floor no", "|", "; ".join(r["why"])[:160])
    tested = [r for r in rows if r["tested"]]
    passes = sum(1 for r in tested if r["reader"])
    fails = len(tested) - passes
    if passes >= PASS_MARK:
        outcome = "PASS"
    elif fails > len(rows) - PASS_MARK:
        outcome = "MISS"
    else:
        outcome = "NOT DECIDED (files could not be fetched; see PROTOCOL2.md)"
    tot = {"files": len(rows), "tested": len(tested), "reader_pass": passes, "reader_fail": fails,
           "floor_pass": sum(1 for r in tested if r["floor"]), "both": sum(1 for r in tested if r["floor"] and r["reader"]),
           "pass_mark": PASS_MARK, "outcome": outcome}
    print(json.dumps(tot))
    json.dump({"rows": rows, "totals": tot}, open(os.path.join(work_dir, "score.json"), "w"), indent=1)


if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else ""
    a = sys.argv[2:]
    if cmd == "fetch":
        fetch(*a)
    elif cmd == "prep":
        prep_all(*a)
    elif cmd == "assemble":
        assemble_all(*a)
    elif cmd == "kits":
        kits(*a)
    elif cmd == "score":
        score(*a)
    else:
        print(__doc__)
