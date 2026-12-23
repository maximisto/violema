"""Checks a machine can do beyond veraPDF: nothing lost, nothing moved, nothing faked.

  python checks.py SOURCE.pdf OUTDIR      # reads OUTDIR/accessible.pdf, writes OUTDIR/checks.json
"""
from __future__ import annotations

import collections
import json
import os
import re
import sys
import warnings

warnings.filterwarnings("ignore")

import numpy as np
import pikepdf
import pymupdf

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import tagdump  # noqa: E402
from convert import PLACEHOLDER, list_figures, walk_struct  # noqa: E402

ALNUM = re.compile(r"[A-Za-z0-9]")


def _counts(text: str) -> collections.Counter:
    return collections.Counter(c.lower() for c in text if ALNUM.match(c))


def visual_diff(src: str, out: str, dpi: int = 72) -> dict:
    a, b = pymupdf.open(src), pymupdf.open(out)
    if len(a) != len(b):
        return {"same_page_count": False, "pages_src": len(a), "pages_out": len(b), "worst": 255.0, "pages_over": []}
    worst, per = 0.0, []
    for i in range(len(a)):
        pa, pb = a[i].get_pixmap(dpi=dpi, alpha=False), b[i].get_pixmap(dpi=dpi, alpha=False)
        if (pa.width, pa.height) != (pb.width, pb.height):
            per.append(255.0)
            continue
        x = np.frombuffer(pa.samples, dtype=np.uint8).astype(np.int16)
        y = np.frombuffer(pb.samples, dtype=np.uint8).astype(np.int16)
        per.append(float(np.abs(x - y).mean()))
    worst = max(per) if per else 0.0
    return {"same_page_count": True, "worst": round(worst, 2), "mean": round(float(np.mean(per)), 2) if per else 0.0,
            "per_page": [round(p, 2) for p in per]}


def text_recall(reference_pdf: str, out: str) -> dict:
    """Share of the reference's letters and digits that are reachable through the tag tree."""
    ref = pymupdf.open(reference_pdf)
    ref_counts = _counts(" ".join(pg.get_text() for pg in ref))
    lines, stats, _, _ = tagdump.dump(out, 0)
    body = []
    for ln in lines:
        m = re.match(r"\s*<[^>]*> p\S+ ?(.*)", ln)
        if m:
            body.append(m.group(1))
        a = re.search(r' alt="([^"]*)"', ln)
    tag_counts = _counts(" ".join(body))
    total = sum(ref_counts.values())
    kept = sum(min(n, tag_counts.get(c, 0)) for c, n in ref_counts.items())
    return {"reference_chars": total, "reached_chars": kept, "recall": round(kept / total, 4) if total else 1.0,
            "tag_counts": dict(stats)}


def structure_facts(out: str) -> dict:
    facts = {"placeholder_alts": 0, "figures": 0, "figures_without_alt": 0, "headings": 0, "tables": 0,
             "tables_without_th": 0, "lists": 0, "widgets": 0, "widgets_without_label": 0, "links": 0,
             "links_without_contents": 0, "has_title": False, "lang": ""}
    with pikepdf.open(out) as pdf:
        for f in list_figures(pdf):
            facts["figures"] += 1
            alt = f["alt"]
            if not alt.strip():
                facts["figures_without_alt"] += 1
            elif PLACEHOLDER.match(alt):
                facts["placeholder_alts"] += 1
        for el, _ in walk_struct(pdf):
            s = str(el.get("/S"))
            if re.fullmatch(r"/H\d?", s):
                facts["headings"] += 1
            elif s == "/L":
                facts["lists"] += 1
            elif s == "/Table":
                facts["tables"] += 1
                has_th = False
                stack = [el]
                while stack and not has_th:
                    e = stack.pop()
                    k = e.get("/K")
                    for c in (list(k) if isinstance(k, pikepdf.Array) else [k] if k is not None else []):
                        if isinstance(c, pikepdf.Dictionary) and "/S" in c:
                            if c.get("/S") == pikepdf.Name.TH:
                                has_th = True
                                break
                            stack.append(c)
                if not has_th:
                    facts["tables_without_th"] += 1
        for page in pdf.pages:
            for a in page.get("/Annots", []) or []:
                if not isinstance(a, pikepdf.Dictionary):
                    continue
                st = a.get("/Subtype")
                if st == pikepdf.Name.Widget:
                    facts["widgets"] += 1
                    tu = a.get("/TU")
                    par = a.get("/Parent")
                    if tu is None and isinstance(par, pikepdf.Dictionary):
                        tu = par.get("/TU")
                    if tu is None or not str(tu).strip():
                        facts["widgets_without_label"] += 1
                elif st == pikepdf.Name.Link:
                    facts["links"] += 1
                    if not str(a.get("/Contents", "")).strip():
                        facts["links_without_contents"] += 1
        t = str(pdf.docinfo.get("/Title", "")) if pdf.docinfo is not None else ""
        facts["has_title"] = bool(t.strip())
        facts["title"] = t
        facts["lang"] = str(pdf.Root.get("/Lang", ""))
    return facts


def run(src: str, outdir: str) -> dict:
    out = os.path.join(outdir, "accessible.pdf")
    ocr_ref = os.path.join(outdir, "work", "ocr.pdf")
    reference = ocr_ref if os.path.exists(ocr_ref) else src
    src_doc = pymupdf.open(src)
    res = {
        "visual": visual_diff(reference if os.path.exists(ocr_ref) else src, out),
        "visual_vs_original": visual_diff(src, out) if os.path.exists(ocr_ref) else None,
        "text": text_recall(reference, out),
        "structure": structure_facts(out),
        "source_widgets": sum(1 for pg in src_doc for _ in pg.widgets()),
        "source_links": sum(len(pg.get_links()) for pg in src_doc),
    }
    json.dump(res, open(os.path.join(outdir, "checks.json"), "w"), indent=1)
    return res


if __name__ == "__main__":
    r = run(sys.argv[1], sys.argv[2])
    s = r["structure"]
    print(f"visual worst {r['visual']['worst']} mean {r['visual'].get('mean')} | recall {r['text']['recall']} of {r['text']['reference_chars']}"
          f" | fig {s['figures']} placeholder {s['placeholder_alts']} noalt {s['figures_without_alt']} | H {s['headings']} T {s['tables']}"
          f" (noTH {s['tables_without_th']}) L {s['lists']} | widgets {s['widgets']}/{r['source_widgets']} unlabeled {s['widgets_without_label']}"
          f" | links {s['links']}/{r['source_links']}")
