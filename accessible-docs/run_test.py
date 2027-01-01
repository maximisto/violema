"""Run a whole set of files through the converter and score it by the frozen rules in PROTOCOL.md.

  python run_test.py fetch  MANIFEST.json SRC_DIR            # download the listed PDFs
  python run_test.py tag    MANIFEST.json SRC_DIR OUT_DIR    # step 1 for every file
  python run_test.py finish MANIFEST.json SRC_DIR OUT_DIR    # step 2, machine checks and reader kits
  python run_test.py score  MANIFEST.json OUT_DIR            # one line per file and the totals
"""
from __future__ import annotations
import json, os, subprocess, sys, traceback, warnings
warnings.filterwarnings("ignore")
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)

MAX_PAGES = 100
VISUAL_LIMIT = 8.0      # worst page, mean absolute difference on a 0 to 255 scale at 72 dpi
RECALL_LIMIT = 0.95     # share of the source's letters and digits reachable through the tags


def entries(manifest):
    d = json.load(open(manifest))
    return d["test"] if isinstance(d, dict) else d


def fetch(manifest, src_dir):
    os.makedirs(src_dir, exist_ok=True)
    for e in entries(manifest):
        out = os.path.join(src_dir, e["id"] + ".pdf")
        r = subprocess.run(["curl", "-sS", "-L", "-m", "120", "-o", out, "-w", "%{http_code}", e["url"]],
                           capture_output=True, text=True)
        ok = os.path.exists(out) and open(out, "rb").read(5) == b"%PDF-"
        print(e["id"], r.stdout.strip(), "pdf" if ok else "NOT A PDF", os.path.getsize(out) if os.path.exists(out) else 0)
        if not ok and os.path.exists(out):
            os.rename(out, out + ".bad")


def tag(manifest, src_dir, out_dir):
    import convert, pymupdf
    for e in entries(manifest):
        src, out = os.path.join(src_dir, e["id"] + ".pdf"), os.path.join(out_dir, e["id"])
        os.makedirs(out, exist_ok=True)
        status = {"id": e["id"]}
        try:
            if not os.path.exists(src):
                status["dropped"] = "could not be downloaded as a PDF"
            else:
                n = len(pymupdf.open(src))
                if n > MAX_PAGES:
                    status["dropped"] = f"{n} pages, over the {MAX_PAGES} page limit"
                else:
                    rep = convert.step_tag(src, out)
                    status.update(pages=n, pending=len(rep["figures"]["pending"]), seconds=rep["seconds_tag"])
        except Exception as ex:
            status["crashed"] = f"{type(ex).__name__}: {ex}"[:300]
            traceback.print_exc(limit=2)
        json.dump(status, open(os.path.join(out, "status.json"), "w"))
        print(json.dumps(status), flush=True)


def finish(manifest, src_dir, out_dir):
    import convert, checks, reader_kit
    for e in entries(manifest):
        src, out = os.path.join(src_dir, e["id"] + ".pdf"), os.path.join(out_dir, e["id"])
        status = json.load(open(os.path.join(out, "status.json")))
        if "dropped" in status or "crashed" in status:
            continue
        try:
            rep = convert.step_final(out, os.path.join(out, "answers.json"))
            chk = checks.run(src, out)
            reader_kit.build(src, out)
            status.update(verapdf=rep["verapdf_ua1"]["compliant"], undecided=len(rep["figures_undecided"]))
            status.pop("crashed_final", None)
        except Exception as ex:
            status["crashed_final"] = f"{type(ex).__name__}: {ex}"[:300]
            traceback.print_exc(limit=2)
        json.dump(status, open(os.path.join(out, "status.json"), "w"))
        print(json.dumps(status), flush=True)


def score_one(out):
    status = json.load(open(os.path.join(out, "status.json")))
    row = {"id": status["id"], "tested": True, "machine": False, "fidelity": False, "reader": None, "strict": False, "why": []}
    if "dropped" in status:
        row.update(tested=False, why=[status["dropped"]])
        return row
    if "crashed" in status or "crashed_final" in status:
        row["why"].append("converter crashed: " + (status.get("crashed") or status.get("crashed_final")))
        return row
    rep = json.load(open(os.path.join(out, "report.json")))
    chk = json.load(open(os.path.join(out, "checks.json")))
    s, v = chk["structure"], rep["verapdf_ua1"]
    row["machine"] = bool(v["compliant"]) and not rep["figures_undecided"] and s["placeholder_alts"] == 0 and s["figures_without_alt"] == 0
    if not v["compliant"]:
        row["why"].append("veraPDF: " + ", ".join(f"{r['clause']}-{r['test']} x{r['failed']}" for r in v["rules"][:4]) + (v.get("error") or ""))
    if rep["figures_undecided"] or s["placeholder_alts"] or s["figures_without_alt"]:
        row["why"].append("pictures without a real description")
    vis, txt = chk["visual"], chk["text"]
    fid = [vis.get("same_page_count", False), vis.get("worst", 255) <= VISUAL_LIMIT, txt["recall"] >= RECALL_LIMIT,
           s["widgets"] == chk["source_widgets"], s["widgets_without_label"] == 0, s["links"] >= chk["source_links"]]
    row["fidelity"] = all(fid)
    if not row["fidelity"]:
        names = ["page count changed", f"pages look different ({vis.get('worst')})", f"text reachable {txt['recall']}",
                 f"form fields {s['widgets']} of {chk['source_widgets']}", f"{s['widgets_without_label']} fields unlabelled",
                 f"links {s['links']} of {chk['source_links']}"]
        row["why"] += [n for n, ok in zip(names, fid) if not ok]
    vp = os.path.join(out, "reader", "verdict.json")
    if os.path.exists(vp):
        verdict = json.load(open(vp))
        n = sum(len(p.get("serious", [])) for p in verdict.get("pages", []))
        row["reader"] = n == 0
        row["serious"] = n
        if n:
            codes = {}
            for p in verdict["pages"]:
                for x in p.get("serious", []):
                    codes[x["code"]] = codes.get(x["code"], 0) + 1
            row["why"].append("reader: " + ", ".join(f"{k} x{c}" for k, c in sorted(codes.items())))
    row["strict"] = bool(row["machine"] and row["fidelity"] and row["reader"])
    return row


def score(manifest, out_dir):
    rows = [score_one(os.path.join(out_dir, e["id"])) for e in entries(manifest)]
    tested = [r for r in rows if r["tested"]]
    for r in rows:
        flags = "".join("Y" if r[k] else ("-" if r[k] is None else "n") for k in ("machine", "fidelity", "reader", "strict"))
        print(r["id"], flags if r["tested"] else "dropped", "|", "; ".join(r["why"])[:150])
    tot = {k: sum(1 for r in tested if r[k]) for k in ("machine", "fidelity", "reader", "strict")}
    print(f"tested {len(tested)} of {len(rows)} | machine checker {tot['machine']} | fidelity {tot['fidelity']} | reader {tot['reader']} | all three {tot['strict']}")
    json.dump({"rows": rows, "totals": tot, "tested": len(tested)}, open(os.path.join(out_dir, "score.json"), "w"), indent=1)


if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else ""
    if cmd == "fetch":
        fetch(sys.argv[2], sys.argv[3])
    elif cmd == "tag":
        tag(sys.argv[2], sys.argv[3], sys.argv[4])
    elif cmd == "finish":
        finish(sys.argv[2], sys.argv[3], sys.argv[4])
    elif cmd == "score":
        score(sys.argv[2], sys.argv[3])
    else:
        print(__doc__)
