"""Make a public PDF accessible, in place: same pages, same look, tags added.

Two steps, both unattended:

  python convert.py tag   SOURCE.pdf OUTDIR     # OCR if scanned, tag, repair, list what needs describing
  python convert.py final OUTDIR [answers.json]  # apply picture descriptions and title, repair, check

Between the two steps a vision model looks at OUTDIR/figures/*.png and writes answers.json:
  {"title": "...", "figures": {"f001": {"alt": "..."} | {"decorative": true}, ...}}
Without answers.json nothing is guessed: pictures that still need words make the file fail.
"""
from __future__ import annotations

import contextlib
import copy
import io
import json
import os
import re
import shutil
import subprocess
import sys
import time
import warnings

warnings.filterwarnings("ignore")

import pikepdf
import pymupdf
import yaml
from pikepdf import Array, Dictionary, Name, String

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import fonts  # noqa: E402
import vera  # noqa: E402

PLACEHOLDER = re.compile(r"^\s*(image|figure|picture|graphic)?\s*\d*\s*$", re.I)
VERSION = "0.1"
# Options passed to the opendataloader-pdf tagger for every file.
TAGGER_OPTIONS = json.loads(os.environ.get("TAGGER_OPTIONS", '{"table_method": "cluster"}'))


# ----------------------------------------------------------------- inspect
def inspect(path: str) -> dict:
    doc = pymupdf.open(path)
    pages, scanned = [], []
    for i, pg in enumerate(doc):
        chars = len(pg.get_text().strip())
        area = abs(pg.rect) or 1.0
        img_area = 0.0
        for info in pg.get_image_info():
            r = pymupdf.Rect(info["bbox"]) & pg.rect
            img_area = max(img_area, abs(r) / area)
        is_scan = chars < 25 and img_area > 0.5
        pages.append({"chars": chars, "image_cover": round(img_area, 2), "scan": is_scan})
        if is_scan:
            scanned.append(i + 1)
    cat = doc.xref_object(doc.pdf_catalog())
    widgets = sum(1 for pg in doc for _ in pg.widgets())
    links = sum(len(pg.get_links()) for pg in doc)
    return {"pages": len(doc), "scanned_pages": scanned, "already_tagged": "StructTreeRoot" in cat,
            "form_fields": widgets, "links": links, "encrypted": bool(doc.is_encrypted or doc.needs_pass),
            "page_info": pages}


# --------------------------------------------------------------------- OCR
def ocr(src: str, dst: str) -> str:
    env = dict(os.environ)
    env.pop("JAVA_TOOL_OPTIONS", None)
    cmd = [sys.executable, "-m", "ocrmypdf", "--skip-text", "--output-type", "pdf", "--optimize", "0",
           "--rotate-pages", "--deskew", "-l", "eng", "--quiet", src, dst]
    r = subprocess.run(cmd, capture_output=True, text=True, env=env, timeout=3600)
    if r.returncode != 0 or not os.path.exists(dst):
        # deskew and rotate re-render the page; retry plain before giving up
        cmd = [c for c in cmd if c not in ("--rotate-pages", "--deskew")]
        r = subprocess.run(cmd, capture_output=True, text=True, env=env, timeout=3600)
    if r.returncode != 0 or not os.path.exists(dst):
        raise RuntimeError("OCR failed: " + (r.stderr or "")[-300:])
    return dst


# ----------------------------------------------------------------- tagging
def run_tagger(src: str, workdir: str) -> str:
    from pdf_a11y.config import Config
    from pdf_a11y.pipeline import RemediationPipeline
    raw = copy.deepcopy(yaml.safe_load(open(os.path.join(HERE, "base_config.yaml"))))
    raw["output"]["directory"] = workdir
    cfg = Config(raw=raw)
    cfg._validate()
    buf = io.StringIO()
    import opendataloader_pdf
    original = opendataloader_pdf.convert
    extra = dict(TAGGER_OPTIONS)

    def convert_with_options(**kw):
        for k, v in extra.items():
            kw.setdefault(k, v)
        return original(**kw)

    opendataloader_pdf.convert = convert_with_options
    try:
        with contextlib.redirect_stdout(buf):
            RemediationPipeline(cfg).run(src)
    finally:
        opendataloader_pdf.convert = original
    out = os.path.join(workdir, os.path.splitext(os.path.basename(src))[0] + "_a11y.pdf")
    if not os.path.exists(out):
        raise RuntimeError("tagger wrote no file: " + buf.getvalue()[-300:])
    return out


# ------------------------------------------------------- structure helpers
def _kids(elem):
    k = elem.get("/K")
    if k is None:
        return []
    return list(k) if isinstance(k, Array) else [k]


def walk_struct(pdf):
    """Yield (element, parent) for every structure element, in reading order."""
    root = pdf.Root.get("/StructTreeRoot")
    if root is None:
        return
    stack = [(k, root) for k in reversed(_kids(root))]
    seen = set()
    while stack:
        el, parent = stack.pop()
        if not isinstance(el, Dictionary) or "/S" not in el:
            continue
        key = el.objgen if el.is_indirect else id(el)
        if key in seen:
            continue
        seen.add(key)
        yield el, parent
        for k in reversed(_kids(el)):
            if isinstance(k, Dictionary) and "/S" in k:
                stack.append((k, el))


def _page_index(pdf):
    return {p.objgen: i for i, p in enumerate(pdf.pages)}


def _mcids(el, default_pg=None):
    """All (page objgen, mcid) pairs under an element, and whether it holds object references."""
    out, has_objr = [], False
    pg = el.get("/Pg", default_pg)
    for k in _kids(el):
        if isinstance(k, Dictionary):
            t = k.get("/Type")
            if t == Name.MCR:
                p = k.get("/Pg", pg)
                out.append((p.objgen if p is not None else None, int(k.MCID)))
            elif t == Name.OBJR:
                has_objr = True
            elif "/S" in k:
                sub, o = _mcids(k, pg)
                out += sub
                has_objr = has_objr or o
        else:
            try:
                out.append((pg.objgen if pg is not None else None, int(k)))
            except Exception:
                pass
    return out, has_objr


def _attr_bbox(el):
    a = el.get("/A")
    items = list(a) if isinstance(a, Array) else [a]
    for it in items:
        if isinstance(it, Dictionary) and "/BBox" in it:
            return [float(x) for x in it["/BBox"]]
    return None


def list_figures(pdf) -> list[dict]:
    pidx = _page_index(pdf)
    figs = []
    for el, parent in walk_struct(pdf):
        if el.get("/S") != Name.Figure:
            continue
        mc, has_objr = _mcids(el)
        pg = el.get("/Pg")
        page_no = pidx.get(pg.objgen) if pg is not None else (pidx.get(mc[0][0]) if mc and mc[0][0] else None)
        figs.append({"id": f"f{len(figs) + 1:03d}", "el": el, "parent": parent, "page": page_no,
                     "bbox": _attr_bbox(el), "mcids": mc, "has_objr": has_objr,
                     "alt": str(el.get("/Alt", "")), "children": sum(1 for k in _kids(el) if isinstance(k, Dictionary) and "/S" in k)})
    return figs


def _fig_rect(doc, fig):
    """Figure box in MuPDF page coordinates, or None."""
    if fig["page"] is None or fig["bbox"] is None:
        return None
    pg = doc[fig["page"]]
    x0, y0, x1, y1 = fig["bbox"]
    r = pymupdf.Rect(min(x0, x1), min(y0, y1), max(x0, x1), max(y0, y1)) * pg.transformation_matrix
    r.normalize()
    return r & pg.rect


def demote_to_artifact(pdf, fig) -> bool:
    """Turn a figure into an artifact: retag its marked content and drop it from the tree."""
    if fig["has_objr"] or not fig["mcids"] or fig["page"] is None:
        return False
    page = pdf.pages[fig["page"]]
    want = {m for p, m in fig["mcids"] if p is None or p == page.objgen}
    if len(want) != len(fig["mcids"]):
        return False
    ops = list(pikepdf.parse_content_stream(page))
    hit = set()
    new = []
    for operands, operator in ops:
        if str(operator) == "BDC" and len(operands) == 2 and isinstance(operands[1], Dictionary) \
                and "/MCID" in operands[1] and int(operands[1].MCID) in want:
            hit.add(int(operands[1].MCID))
            new.append(([Name.Artifact], pikepdf.Operator("BMC")))
        else:
            new.append((operands, operator))
    if hit != want:
        return False
    page.Contents = pdf.make_stream(pikepdf.unparse_content_stream(new))
    # drop from the parent tree, then from the structure tree
    sp = page.get("/StructParents")
    try:
        nt = pikepdf.NumberTree(pdf.Root.StructTreeRoot.ParentTree)
        if sp is not None and int(sp) in nt:
            arr = nt[int(sp)]
            for m in want:
                if m < len(arr):
                    arr[m] = None
    except Exception:
        pass
    parent = fig["parent"]
    k = parent.get("/K")
    if isinstance(k, Array):
        for i, child in enumerate(list(k)):
            if isinstance(child, Dictionary) and child.is_indirect and fig["el"].is_indirect \
                    and child.objgen == fig["el"].objgen:
                del k[i]
                break
    elif isinstance(k, Dictionary):
        del parent["/K"]
    return True


# -------------------------------------------------------------- metadata
BAD_TITLE = re.compile(r"^(microsoft word|untitled|document\d*|scan|\.tmp|slide \d+)|\.(docx?|pdf|pub|xlsx?|pptx?|indd)$|^[\w\-]{0,4}$",
                       re.I)


def guess_title(pdf, src_name: str) -> tuple[str, str]:
    cur = str(pdf.docinfo.get("/Title", "")).strip() if pdf.docinfo is not None else ""
    stem = os.path.splitext(os.path.basename(src_name))[0]
    if cur and not BAD_TITLE.search(cur) and cur.lower() != stem.lower() and not cur.startswith(".working"):
        return cur, "existing"
    return "", "none"


def set_title(pdf, title: str):
    title = re.sub(r"\s+", " ", title).strip()[:200]
    with pdf.open_metadata() as meta:
        meta["dc:title"] = title
        meta["pdfuaid:part"] = "1"
    pdf.docinfo["/Title"] = String(title)
    if "/ViewerPreferences" not in pdf.Root:
        pdf.Root.ViewerPreferences = Dictionary()
    pdf.Root.ViewerPreferences.DisplayDocTitle = True


def first_heading(tag_lines: list[str]) -> str:
    for ln in tag_lines:
        m = re.match(r"\s*<(H\d?|Title)[^>]*> p\S+ (.+)", ln)
        if m and len(m.group(2).strip()) >= 4:
            return m.group(2).strip()
    return ""


# ------------------------------------------------------------ generic fixes
def fix_annotations(pdf) -> int:
    """Every link needs a description; pages with annotations follow structure order."""
    n = 0
    for page in pdf.pages:
        annots = page.get("/Annots")
        if not annots:
            continue
        page["/Tabs"] = Name.S
        for a in annots:
            if not isinstance(a, Dictionary):
                continue
            if a.get("/Subtype") == Name.Link and not str(a.get("/Contents", "")).strip():
                act = a.get("/A")
                uri = str(act.get("/URI", "")) if isinstance(act, Dictionary) else ""
                a["/Contents"] = String(("Link to " + uri) if uri else "Link within this document")
                n += 1
    return n


def fix_table_scope(pdf) -> int:
    n = 0
    for el, _ in walk_struct(pdf):
        if el.get("/S") == Name.TH:
            a = el.get("/A")
            items = list(a) if isinstance(a, Array) else ([a] if a is not None else [])
            if any(isinstance(it, Dictionary) and "/Scope" in it for it in items):
                continue
            tbl = Dictionary(O=Name.Table, Scope=Name.Column)
            el["/A"] = Array(items + [tbl]) if items else tbl
            n += 1
    return n


# ---------------------------------------------------------------- tables
NUMLIKE = re.compile(r"^\(?-?\$?\s?[\d,]+(\.\d+)?\)?%?$")


def _plumber_tables(path: str):
    """Top-level tables in reading order: rows of (cell type, text, page)."""
    import logging
    import pdfplumber
    import tagdump
    logging.getLogger("pdfminer").setLevel(logging.ERROR)
    out = []
    with pdfplumber.open(path) as pl:
        text = tagdump._mcid_text(pl)

        def node_text(n, pg):
            pg = n.get("page_number", pg)
            parts = [text.get((pg, m), "") for m in n.get("mcids", []) or []]
            parts += [node_text(c, pg) for c in n.get("children", []) or []]
            return " ".join(x for x in parts if x).strip()

        def rows_of(n, pg, rows):
            pg = n.get("page_number", pg)
            for c in n.get("children", []) or []:
                cpg = c.get("page_number", pg)
                if c.get("type") == "TR":
                    rows.append([(k.get("type"), node_text(k, cpg), k.get("page_number", cpg))
                                 for k in c.get("children", []) or [] if k.get("type") in ("TH", "TD")])
                elif c.get("type") != "Table":
                    rows_of(c, cpg, rows)

        def walk(n, pg):
            pg = n.get("page_number", pg)
            if n.get("type") == "Table":
                rows = []
                rows_of(n, pg, rows)
                out.append(rows)
                return
            for c in n.get("children", []) or []:
                walk(c, pg)

        for root in pl.structure_tree:
            walk(root, None)
    return out


def _top_tables(pdf):
    """(table element, parent) for tables that are not inside another table, in reading order."""
    out = []

    def walk(el, parent):
        if not isinstance(el, Dictionary) or "/S" not in el:
            return
        if el.get("/S") == Name.Table:
            out.append((el, parent))
            return
        for k in _kids(el):
            walk(k, el)

    root = pdf.Root.get("/StructTreeRoot")
    for k in _kids(root) if root is not None else []:
        walk(k, root)
    return out


def _strip_scope(el):
    a = el.get("/A")
    items = list(a) if isinstance(a, Array) else ([a] if a is not None else [])
    keep = []
    for it in items:
        if isinstance(it, Dictionary) and "/Scope" in it:
            rest = {k: v for k, v in it.items() if k not in ("/Scope",)}
            if set(rest) - {"/O"}:
                keep.append(Dictionary(rest))
        else:
            keep.append(it)
    if keep:
        el["/A"] = Array(keep) if len(keep) > 1 else keep[0]
    elif "/A" in el:
        del el["/A"]


def _demote_table(el):
    """A grid of labels is not a data table: keep the text, drop the table roles."""
    stack = [el]
    while stack:
        e = stack.pop()
        s = e.get("/S")
        kids = [k for k in _kids(e) if isinstance(k, Dictionary) and "/S" in k]
        if s in (Name.TH, Name.TD):
            _strip_scope(e)
            if "/A" in e:
                del e["/A"]
            e["/S"] = Name.Div if kids else Name.P
        elif s in (Name.Table, Name.TR, Name.THead, Name.TBody, Name.TFoot):
            if "/A" in e:
                del e["/A"]
            e["/S"] = Name.Div
        elif s == Name.Caption:
            e["/S"] = Name.P
        stack += kids


def fix_tables(pdf, texts) -> dict:
    done = {"label_grids_untabled": 0, "data_rows_unheaded": 0, "continued_tables_joined": 0}
    tables = _top_tables(pdf)
    if len(tables) != len(texts):
        done["skipped"] = f"table count mismatch {len(tables)} vs {len(texts)}"
        return done
    prev = None        # (element, parent, rows) of the last table kept as a table
    for (el, parent), rows in zip(tables, texts):
        cells = [t for row in rows for (_, t, _) in row]
        filled = [t for t in cells if t]
        label_like = sum(1 for t in filled if t.rstrip().endswith(":") or "__" in t)
        if filled and label_like / len(filled) >= 0.5:
            _demote_table(el)
            done["label_grids_untabled"] += 1
            prev = None
            continue
        trs = [k for k in _kids(el) if isinstance(k, Dictionary) and k.get("/S") == Name.TR]
        direct = len(trs) == len(rows) and len(trs) == len([k for k in _kids(el) if isinstance(k, Dictionary) and "/S" in k and k.get("/S") != Name.Caption])
        # a "header" row that is plainly data
        if direct and len(rows) >= 2 and rows[0] and all(t == "TH" for t, _, _ in rows[0]):
            nums0 = [bool(NUMLIKE.match(t)) for _, t, _ in rows[0]]
            nums1 = [bool(NUMLIKE.match(t)) for _, t, _ in rows[1]]
            if any(a and b for a, b in zip(nums0, nums1)):
                for c in _kids(trs[0]):
                    if isinstance(c, Dictionary) and c.get("/S") == Name.TH:
                        c["/S"] = Name.TD
                        _strip_scope(c)
                done["data_rows_unheaded"] += 1
                rows[0] = [("TD", t, pg) for _, t, pg in rows[0]]
        # a table that carries on from the page before
        joined = False
        if prev is not None and direct and rows and rows[0] and prev[2] and prev[2][-1]:
            pel, pparent, prows = prev
            same_parent = pparent.is_indirect and parent.is_indirect and pparent.objgen == parent.objgen
            k = parent.get("/K")
            adjacent = False
            if same_parent and isinstance(k, Array):
                idx = [i for i, c in enumerate(k) if isinstance(c, Dictionary) and c.is_indirect and c.objgen in (pel.objgen, el.objgen)]
                adjacent = len(idx) == 2 and idx[1] - idx[0] == 1
            p_last, p_first = prows[-1][-1][2], rows[0][0][2]
            width = max(len(r) for r in rows)
            pwidth = max(len(r) for r in prows)
            if adjacent and p_last is not None and p_first is not None and p_first == p_last + 1 and width == pwidth \
                    and all(t == "TD" for t, _, _ in rows[0]):
                pk = pel.get("/K")
                if isinstance(pk, Array):
                    for tr in trs:
                        tr["/P"] = pel
                        pk.append(tr)
                    for i, c in enumerate(list(k)):
                        if isinstance(c, Dictionary) and c.is_indirect and c.objgen == el.objgen:
                            del k[i]
                            break
                    prows.extend(rows)
                    done["continued_tables_joined"] += 1
                    joined = True
        if not joined:
            prev = (el, parent, rows) if direct else None
    return done


# ------------------------------------------------------------------- steps
def step_tag(src: str, outdir: str) -> dict:
    t0 = time.time()
    os.makedirs(outdir, exist_ok=True)
    work = os.path.join(outdir, "work")
    shutil.rmtree(work, ignore_errors=True)
    os.makedirs(work)
    figdir = os.path.join(outdir, "figures")
    shutil.rmtree(figdir, ignore_errors=True)
    os.makedirs(figdir)
    rep = {"converter_version": VERSION, "source": os.path.basename(src), "steps": []}

    clean = os.path.join(work, "doc.pdf")
    with pikepdf.open(src) as pdf:
        pdf.save(clean)                       # drops any owner-password encryption, repairs the file table
    info = inspect(clean)
    rep["source_facts"] = {k: v for k, v in info.items() if k != "page_info"}
    current = clean
    if info["scanned_pages"]:
        current = ocr(clean, os.path.join(work, "ocr.pdf"))
        rep["steps"].append(f"OCR on {len(info['scanned_pages'])} scanned page(s)")
    tagged = run_tagger(current, work)
    rep["steps"].append("tagged with opendataloader-pdf through pdf_a11y")

    staged = os.path.join(outdir, "staged.pdf")
    with pikepdf.open(tagged) as pdf:
        rep["fonts"] = fonts.repair_fonts(pdf)
        rep["links_described"] = fix_annotations(pdf)
        rep["th_scope_added"] = fix_table_scope(pdf)
        pdf.save(staged)
    try:
        texts = _plumber_tables(staged)
        with pikepdf.open(staged, allow_overwriting_input=True) as pdf:
            rep["tables"] = fix_tables(pdf, texts)
            if any(v for v in rep["tables"].values() if isinstance(v, int)):
                pdf.save(staged)
    except Exception as e:  # a table repair must never cost the file
        rep["tables"] = {"error": f"{type(e).__name__}: {e}"[:200]}

    # list the figures and decide which need a person-quality description
    doc = pymupdf.open(staged)
    pending, auto = [], []
    with pikepdf.open(staged, allow_overwriting_input=True) as pdf:
        figs = list_figures(pdf)
        changed = False
        for f in figs:
            rect = _fig_rect(doc, f)
            entry = {"id": f["id"], "page": (f["page"] + 1) if f["page"] is not None else None,
                     "bbox": f["bbox"], "has_text_children": f["children"] > 0}
            if rect is None or rect.is_empty:
                entry["status"] = "needs_description"; entry["crop"] = None
                pending.append(entry)
                continue
            pg = doc[f["page"]]
            cover = abs(rect) / (abs(pg.rect) or 1)
            scan_page = (f["page"] + 1) in info["scanned_pages"]
            pix = pg.get_pixmap(clip=rect, dpi=110, alpha=False)
            flat = False
            try:
                import numpy as np
                arr = np.frombuffer(pix.samples, dtype=np.uint8)
                flat = arr.size == 0 or float(arr.std()) < 2.0
            except Exception:
                pass
            tiny = rect.width < 9 or rect.height < 9
            if (scan_page and cover > 0.6) or tiny or flat:
                why = "page scan behind recognised text" if (scan_page and cover > 0.6) else ("tiny" if tiny else "blank")
                if demote_to_artifact(pdf, f):
                    entry["status"] = "artifact"; entry["why"] = why
                    auto.append(entry); changed = True
                    continue
            crop = os.path.join(figdir, f["id"] + ".png")
            pix.save(crop)
            entry["status"] = "needs_description"; entry["crop"] = os.path.relpath(crop, outdir)
            entry["page_cover"] = round(cover, 3)
            pending.append(entry)
        if changed:
            pdf.save(staged)
    # page pictures for whoever describes the figures
    pages_needed = sorted({e["page"] for e in pending if e["page"]})
    for pno in pages_needed[:40]:
        doc[pno - 1].get_pixmap(dpi=60).save(os.path.join(figdir, f"page{pno:03d}.png"))
    doc[0].get_pixmap(dpi=70).save(os.path.join(figdir, "first_page.png"))

    import tagdump
    lines, stats, tagged_chars, all_chars = tagdump.dump(staged, 200)
    with pikepdf.open(staged) as pdf:
        title, how = guess_title(pdf, src)
    rep["title_guess"] = {"title": title, "from": how, "first_heading": first_heading(lines)}
    rep["figures"] = {"pending": pending, "artifact": auto}
    rep["tag_counts"] = dict(stats)
    rep["seconds_tag"] = round(time.time() - t0, 1)
    json.dump(rep, open(os.path.join(outdir, "tag_report.json"), "w"), indent=1)
    need = {"source": rep["source"], "first_page": "figures/first_page.png",
            "title_guess": rep["title_guess"],
            "figures": [{k: e[k] for k in ("id", "page", "crop", "has_text_children") if k in e} for e in pending]}
    json.dump(need, open(os.path.join(outdir, "needs.json"), "w"), indent=1)
    return rep


def step_final(outdir: str, answers_path: str | None = None, src_for_checks: str | None = None) -> dict:
    t0 = time.time()
    rep = json.load(open(os.path.join(outdir, "tag_report.json")))
    answers = json.load(open(answers_path)) if answers_path and os.path.exists(answers_path) else {}
    fig_answers = answers.get("figures", {})
    staged = os.path.join(outdir, "staged.pdf")
    final = os.path.join(outdir, "accessible.pdf")
    undecided, described, made_artifact = [], 0, 0
    with pikepdf.open(staged) as pdf:
        figs = {f["id"]: f for f in list_figures(pdf)}
        pending_ids = [e["id"] for e in rep["figures"]["pending"]]
        # the ids were assigned before artifacts were removed, so map by order of what is left
        left = list(figs.values())
        by_pending = dict(zip(pending_ids, left)) if len(left) == len(pending_ids) else {}
        for fid in pending_ids:
            f = by_pending.get(fid)
            ans = fig_answers.get(fid) or {}
            if f is None:
                undecided.append(fid)
                continue
            alt = re.sub(r"\s+", " ", str(ans.get("alt", ""))).strip()
            if ans.get("decorative") and not alt:
                if f["children"] == 0 and demote_to_artifact(pdf, f):
                    made_artifact += 1
                    continue
                alt = "Decorative graphic"
            if alt and not PLACEHOLDER.match(alt):
                f["el"]["/Alt"] = String(alt[:8000])
                described += 1
            else:
                undecided.append(fid)
        title = re.sub(r"\s+", " ", str(answers.get("title", ""))).strip()
        src_title = "model"
        if not title:
            title, src_title = rep["title_guess"]["title"], rep["title_guess"]["from"]
        if not title:
            title, src_title = rep["title_guess"]["first_heading"], "first heading"
        if not title:
            title, src_title = os.path.splitext(rep["source"])[0].replace("_", " ").replace("-", " "), "file name"
        set_title(pdf, title)
        pdf.Root["/Lang"] = String(answers.get("language") or "en-US")
        pdf.Root.MarkInfo = Dictionary(Marked=True)
        pdf.save(final)
    res = vera.check(final)
    rep.update({"title": title, "title_from": src_title, "figures_described": described,
                "figures_made_artifact": made_artifact + len(rep["figures"]["artifact"]),
                "figures_undecided": undecided,
                "verapdf_ua1": {"compliant": res["compliant"], "failed_rules": res.get("failed_rules"),
                                "failed_checks": res.get("failed_checks"), "rules": res["rules"],
                                "error": res.get("error")},
                "seconds_final": round(time.time() - t0, 1)})
    json.dump(rep, open(os.path.join(outdir, "report.json"), "w"), indent=1)
    return rep


if __name__ == "__main__":
    if len(sys.argv) >= 4 and sys.argv[1] == "tag":
        r = step_tag(sys.argv[2], sys.argv[3])
        print(json.dumps({"pending_figures": len(r["figures"]["pending"]), "artifact": len(r["figures"]["artifact"]),
                          "facts": r["source_facts"], "fonts": r["fonts"], "t": r["seconds_tag"]})[:600])
    elif len(sys.argv) >= 3 and sys.argv[1] == "final":
        r = step_final(sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else None)
        v = r["verapdf_ua1"]
        print("veraPDF PDF/UA-1:", "PASS" if v["compliant"] else "FAIL", v["failed_rules"], v["failed_checks"],
              "| undecided figures:", len(r["figures_undecided"]), "| title:", r["title"][:60], f"({r['title_from']})")
        for x in v["rules"]:
            print(f"   {x['clause']}-{x['test']} x{x['failed']}: {x['desc'][:110]}")
    else:
        print(__doc__)
