"""Build the folder a blind reader judges: page pictures of the SOURCE and what the tags say.

  python reader_kit.py SOURCE.pdf OUTDIR      # writes OUTDIR/reader/
"""
from __future__ import annotations
import collections, json, logging, os, re, shutil, sys, warnings
warnings.filterwarnings("ignore")
logging.getLogger("pdfminer").setLevel(logging.ERROR)
import pdfplumber, pikepdf, pymupdf
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import tagdump  # noqa: E402

MAX_PAGES = 6


def sample_pages(n: int, table_pages, figure_pages, form_pages) -> list[int]:
    if n <= MAX_PAGES:
        return list(range(1, n + 1))
    picked = [1]
    for group in (table_pages, figure_pages, form_pages):
        for p in group:
            if p not in picked:
                picked.append(p)
                break
    step = (n - 1) / (MAX_PAGES - 1)
    for i in range(1, MAX_PAGES):
        p = int(round(1 + i * step))
        if len(picked) >= MAX_PAGES:
            break
        if p not in picked:
            picked.append(p)
    p = 2
    while len(picked) < MAX_PAGES and p <= n:
        if p not in picked:
            picked.append(p)
        p += 1
    return sorted(picked[:MAX_PAGES])


def build(src: str, outdir: str) -> dict:
    out = os.path.join(outdir, "accessible.pdf")
    kit = os.path.join(outdir, "reader")
    shutil.rmtree(kit, ignore_errors=True)
    os.makedirs(kit)
    lines, stats, _, _ = tagdump.dump(out, 700)
    page_of = []
    for ln in lines:
        m = re.match(r"\s*<([^ >]+)[^>]*> p(\S+)", ln)
        page_of.append((m.group(1), m.group(2)) if m else ("?", "-"))
    table_pages = sorted({int(p) for t, p in page_of if t == "Table" and p.isdigit()})
    figure_pages = sorted({int(p) for t, p in page_of if t == "Figure" and p.isdigit()})
    doc = pymupdf.open(src)
    outdoc = pymupdf.open(out)
    form_pages = [i + 1 for i, pg in enumerate(outdoc) if any(True for _ in pg.widgets())]
    pages = sample_pages(len(doc), table_pages, figure_pages, form_pages)
    # text left outside the tags, per page
    outside = collections.defaultdict(list)
    with pdfplumber.open(out) as pl:
        for pno in pages:
            rows = collections.defaultdict(list)
            for ch in pl.pages[pno - 1].chars:
                if ch.get("mcid") is None or ch.get("tag") == "Artifact":
                    rows[round(ch["top"] / 3)].append(ch)
            for _, chs in sorted(rows.items()):
                chs.sort(key=lambda c: c["x0"])
                s = "".join(c["text"] for c in chs).strip()
                if s:
                    outside[pno].append(s)
    for pno in pages:
        doc[pno - 1].get_pixmap(dpi=100, alpha=False).save(os.path.join(kit, f"page{pno:03d}.png"))
        sel = [ln for ln, (t, p) in zip(lines, page_of) if p == str(pno)]
        open(os.path.join(kit, f"tags_page{pno:03d}.txt"), "w").write("\n".join(sel) + "\n")
        open(os.path.join(kit, f"outside_tags_page{pno:03d}.txt"), "w").write("\n".join(outside.get(pno, [])) + "\n")
        fields = []
        for w in outdoc[pno - 1].widgets():
            r = w.rect
            fields.append(f"{w.field_type_string} | label read aloud: \"{w.field_label or ''}\" | position x={r.x0:.0f} y={r.y0:.0f} (points from top-left)")
        if fields:
            open(os.path.join(kit, f"form_fields_page{pno:03d}.txt"), "w").write("\n".join(fields) + "\n")
    with pikepdf.open(out) as pdf:
        title = str(pdf.docinfo.get("/Title", ""))
    info = {"pages_in_document": len(doc), "pages_to_judge": pages, "document_title_read_aloud": title,
            "files_per_page": ["pageNNN.png (the document as posted)", "tags_pageNNN.txt (what a screen reader is given, in order)",
                               "outside_tags_pageNNN.txt (text the screen reader skips)", "form_fields_pageNNN.txt (only if the page has fields)"]}
    json.dump(info, open(os.path.join(kit, "kit.json"), "w"), indent=1)
    return info


if __name__ == "__main__":
    print(json.dumps(build(sys.argv[1], sys.argv[2])))
