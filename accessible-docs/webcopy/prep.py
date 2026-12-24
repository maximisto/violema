"""Step 1 of the web copy: lay out for a vision model what each page of a PDF holds.

  python prep.py SOURCE.pdf WORKDIR [first-last]

Writes WORKDIR/prep/: a picture of every page, two enlarged halves, the page's stored
text with positions (or machine-read text when the page is a scan or its stored text is
broken), its fillable fields, links and pictures, and manifest.json.
Nothing here decides structure. That is the writer's job (prompts/writer.md).
"""
from __future__ import annotations

import collections
import csv
import io
import json
import os
import re
import statistics
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor

import pymupdf

MAX_PAGES = 100          # a longer file is converted up to this page and the copy says so
LONG_EDGE = 1568         # pixels, the most a vision model takes in without shrinking
OCR_DPI = 250
TOKEN = re.compile(r"[A-Za-z0-9]+")


def tokens(text: str) -> list[str]:
    return [t.lower() for t in TOKEN.findall(text)]


def _lines(words: list[dict]) -> list[list[dict]]:
    """Group words into printed lines by vertical position, each line left to right."""
    lines: list[list[dict]] = []
    for w in sorted(words, key=lambda w: ((w["y0"] + w["y1"]) / 2, w["x0"])):
        yc, h = (w["y0"] + w["y1"]) / 2, max(1.0, w["y1"] - w["y0"])
        if lines:
            last = lines[-1]
            lyc = statistics.mean((v["y0"] + v["y1"]) / 2 for v in last)
            lh = statistics.median(max(1.0, v["y1"] - v["y0"]) for v in last)
            if abs(yc - lyc) <= 0.45 * min(h, lh):
                last.append(w)
                continue
        lines.append([w])
    for ln in lines:
        ln.sort(key=lambda w: w["x0"])
    return lines


def _chunks(line: list[dict]) -> list[dict]:
    """Join the words of a line into chunks; a wide gap starts a new chunk (a new column or cell)."""
    out: list[dict] = []
    for w in line:
        h = max(1.0, w["y1"] - w["y0"])
        if out and w["x0"] - out[-1]["x1"] <= 0.5 * min(h, out[-1]["h"]) + 0.5:
            c = out[-1]
            c["text"] += " " + w["text"]
            c["x1"] = max(c["x1"], w["x1"])
            c["y0"], c["y1"] = min(c["y0"], w["y0"]), max(c["y1"], w["y1"])
        else:
            out.append({"text": w["text"], "x0": w["x0"], "x1": w["x1"], "y0": w["y0"], "y1": w["y1"], "h": h,
                        "size": w.get("size", 0), "bold": w.get("bold", False)})
    return out


def layer_words(page) -> list[dict]:
    spans = []
    for b in page.get_text("dict", flags=pymupdf.TEXT_PRESERVE_WHITESPACE)["blocks"]:
        for ln in b.get("lines", []):
            for sp in ln.get("spans", []):
                spans.append((pymupdf.Rect(sp["bbox"]), sp["size"], bool(sp["flags"] & 16) or "bold" in sp["font"].lower()))
    out, seen = [], set()
    for x0, y0, x1, y1, text, *_ in page.get_text("words"):
        if not text.strip():
            continue
        cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
        size, bold = 0.0, False
        for r, s, b in spans:
            if r.x0 - 1 <= cx <= r.x1 + 1 and r.y0 - 1 <= cy <= r.y1 + 1:
                size, bold = s, b
                break
        # A word drawn twice on the same spot (a drop shadow or imitation bold) is one printed word.
        if (text, round(x0 / 2), round(y0 / 2)) in seen or any(
                o["text"] == text and abs(o["x0"] - x0) < 1.5 and abs(o["y0"] - y0) < 1.5 and abs(o["x1"] - x1) < 1.5 for o in out[-400:]):
            continue
        seen.add((text, round(x0 / 2), round(y0 / 2)))
        out.append({"text": text, "x0": x0, "y0": y0, "x1": x1, "y1": y1, "size": round(size, 1), "bold": bold})
    return out


def ocr_words(page) -> list[dict]:
    """Machine-read words of the page picture (Tesseract), in page points."""
    pix = page.get_pixmap(dpi=OCR_DPI, colorspace=pymupdf.csGRAY, alpha=False)
    try:
        r = subprocess.run(["tesseract", "stdin", "stdout", "--psm", "3", "tsv"], input=pix.tobytes("png"),
                           capture_output=True, timeout=240, env=dict(os.environ, OMP_THREAD_LIMIT="1"))
    except Exception:
        return []
    k = 72.0 / OCR_DPI
    out = []
    rows = csv.reader(io.StringIO(r.stdout.decode("utf-8", "replace")), delimiter="\t", quoting=csv.QUOTE_NONE)
    for row in rows:
        if len(row) < 12 or row[0] != "5":
            continue
        text = row[11].strip()
        try:
            conf = float(row[10])
        except ValueError:
            continue
        if not text or conf < 30:
            continue
        x, y, w, h = (int(v) for v in row[6:10])
        out.append({"text": text, "x0": x * k, "y0": y * k, "x1": (x + w) * k, "y1": (y + h) * k, "conf": round(conf)})
    return out


def upright(page) -> int:
    """Turn a page whose text runs sideways so that it reads upright. Returns the quarter turns applied."""
    if page.rotation:
        page.remove_rotation()
    score = collections.Counter()
    for b in page.get_text("dict")["blocks"]:
        for ln in b.get("lines", []):
            dx, dy = ln["dir"]
            key = (round(dx), round(dy))
            score[key] += sum(len(sp["text"].strip()) for sp in ln["spans"])
    total = sum(score.values())
    if total < 40:
        return 0
    key, n = score.most_common(1)[0]
    if key == (1, 0) or n < 0.7 * total:
        return 0
    turn = {(0, -1): 90, (0, 1): 270, (-1, 0): 180}.get(key, 0)
    if turn:
        page.set_rotation(turn)
        page.remove_rotation()
    return turn


def render(page, path: str, clip=None) -> None:
    r = clip or page.rect
    zoom = LONG_EDGE / max(r.width, r.height)
    page.get_pixmap(matrix=pymupdf.Matrix(zoom, zoom), clip=clip, alpha=False).save(path)


def fields(page) -> list[dict]:
    """Fillable fields a sighted person can see and use. Hidden ones are left out."""
    out = []
    for w in page.widgets():
        r = w.rect
        if r.width < 1 or r.height < 1 or getattr(w, "field_display", 0) in (1, 3):
            continue
        f = {"type": w.field_type_string, "name": w.field_name or "", "tooltip": w.field_label or "",
             "x0": r.x0, "y0": r.y0, "x1": r.x1, "y1": r.y1, "value": str(w.field_value or "")}
        if w.field_type_string in ("CheckBox", "RadioButton"):
            try:
                f["choice"] = str(w.on_state() or "")
            except Exception:
                f["choice"] = ""
        if w.field_type_string in ("ComboBox", "ListBox"):
            f["options"] = [o if isinstance(o, str) else o[1] for o in (w.choice_values or [])]
        if w.field_type_string == "Button":
            f["caption"] = str(getattr(w, "button_caption", "") or "")
        out.append(f)
    out.sort(key=lambda f: (round(f["y0"] / 6), f["x0"]))
    for i, f in enumerate(out, 1):
        f["id"] = f"F{i}"
    return out


def links(page) -> list[dict]:
    out = []
    for i, ln in enumerate((l for l in page.get_links() if l.get("uri")), 1):
        r = pymupdf.Rect(ln["from"])
        out.append({"id": f"L{i}", "url": ln["uri"], "text": " ".join(page.get_textbox(r).split()), "x0": r.x0, "y0": r.y0})
    return out


def pictures(page) -> list[dict]:
    area = abs(page.rect)
    out, seen = [], []
    for info in page.get_image_info():
        r = pymupdf.Rect(info["bbox"]) & page.rect
        if r.is_empty or r.width < 18 or r.height < 18:
            continue
        if any(abs(r & s) > 0.9 * abs(r) for s in seen):
            continue
        seen.append(r)
        out.append({"x0": r.x0, "y0": r.y0, "x1": r.x1, "y1": r.y1, "share": round(abs(r) / area, 3)})
    out.sort(key=lambda p: (round(p["y0"] / 10), p["x0"]))
    for i, p in enumerate(out, 1):
        p["id"] = f"IMG{i}"
    return out


def fmt_lines(words: list[dict], with_style: bool) -> list[str]:
    rows = []
    sizes = [w["size"] for w in words if w.get("size")]
    body = statistics.median(sizes) if sizes else 0
    for line in _lines(words):
        chunks = _chunks(line)
        y = round(statistics.mean((c["y0"] + c["y1"]) / 2 for c in chunks))
        parts = []
        for c in chunks:
            style = ""
            if with_style and c["size"]:
                if c["size"] >= body + 1.5:
                    style += f" size{c['size']:.0f}"
                if c["bold"]:
                    style += " bold"
            parts.append(f"[x{c['x0']:.0f}-{c['x1']:.0f}{style}] {c['text']}")
        rows.append(f"y{y} | " + " | ".join(parts))
    return rows


def prep_page(doc, i: int, out: str) -> dict:
    page = doc[i]
    turn = upright(page)
    pno = i + 1
    stem = os.path.join(out, f"p{pno:03d}")
    render(page, stem + ".png")
    R = page.rect
    if R.height >= R.width:
        a, b = pymupdf.Rect(R.x0, R.y0, R.x1, R.y0 + 0.56 * R.height), pymupdf.Rect(R.x0, R.y0 + 0.44 * R.height, R.x1, R.y1)
        halves = "top and bottom"
    else:
        a, b = pymupdf.Rect(R.x0, R.y0, R.x0 + 0.56 * R.width, R.y1), pymupdf.Rect(R.x0 + 0.44 * R.width, R.y0, R.x1, R.y1)
        halves = "left and right"
    render(page, stem + "_a.png", a)
    render(page, stem + "_b.png", b)

    lw = layer_words(page)
    ow = ocr_words(page)
    lt, ot = tokens(" ".join(w["text"] for w in lw)), tokens(" ".join(w["text"] for w in ow))
    oset, lset = set(ot), set(lt)
    long_l = [t for t in lt if len(t) >= 3]
    agree = sum(1 for t in long_l if t in oset) / len(long_l) if long_l else 0.0
    pics = pictures(page)
    full_scan = any(p["share"] > 0.7 for p in pics)
    broken = len(long_l) >= 15 and len(ot) >= 15 and agree < 0.6   # stored text does not match what is printed
    use_stored = bool(lw) and not broken
    # words the machine reader saw that the stored text does not hold (text inside pictures, scans)
    extra = [w for w in ow if not use_stored or (tokens(w["text"]) and not all(x in lset for x in tokens(w["text"])) and w["conf"] >= 50)]
    n_extra = sum(len(tokens(w["text"])) for w in extra)
    if not use_stored:
        mode = "machine-read"
    elif n_extra > max(8, 0.2 * len(lt)):
        mode = "mixed"
    else:
        mode = "stored"

    fl, lk = fields(page), links(page)
    for f in fl:   # where the field sits on the page as posted (before any turn), for the reader's kit
        x, y = f["x0"], f["y0"]
        if turn == 90:
            x, y = f["y0"], R.width - f["x1"]
        elif turn == 270:
            x, y = R.height - f["y1"], f["x0"]
        elif turn == 180:
            x, y = R.width - f["x1"], R.height - f["y1"]
        f["shown_x"], f["shown_y"] = x, y
    txt = [f"PAGE {pno} of {len(doc)}. Page size {R.width:.0f} x {R.height:.0f} points. Positions are in points: x from the left edge, y from the top.",
           f"Enlarged halves ({halves}): p{pno:03d}_a.png and p{pno:03d}_b.png.", ""]
    if use_stored:
        txt += ["TEXT STORED IN THE PDF (exact characters; one printed line per row; a new [x...] chunk starts at each wide gap):"]
        txt += fmt_lines(lw, True)
        if extra:
            txt += ["", "WORDS A MACHINE READ ON THE PAGE THAT THE STORED TEXT DOES NOT HOLD, for example inside pictures (may contain mistakes and may miss words; the picture is the authority):"]
            txt += fmt_lines(extra, False)
    else:
        why = "the text stored in the PDF does not match what is printed, so it is not shown" if broken else "this page is a scan"
        txt += [f"MACHINE-READ TEXT ({why}). It MAY CONTAIN MISTAKES and may miss words: the picture is the authority, this list is only a second opinion:"]
        txt += fmt_lines(ow, False) or ["(nothing read)"]
    if fl:
        txt += ["", f"FILLABLE FIELDS ({len(fl)}), also drawn as numbered red boxes on p{pno:03d}_fields.png:"]
        for f in fl:
            more = ""
            if f.get("choice"):
                more += f' choice="{f["choice"]}"' + (" ticked" if f["value"] and f["value"] == f["choice"] else "")
            if f.get("options"):
                more += f' options={f["options"]}'
            if f.get("caption"):
                more += f' caption="{f["caption"]}"'
            if f["value"] and f["type"] == "Text":
                more += f' filled_in_with="{f["value"][:80]}"'
            if f["tooltip"]:
                more += f' tooltip_in_pdf="{f["tooltip"]}"'
            txt.append(f'{f["id"]} {f["type"]} at x{f["x0"]:.0f}-{f["x1"]:.0f} y{f["y0"]:.0f}-{f["y1"]:.0f} group_in_pdf="{f["name"]}"{more}')
        shape = page.new_shape()
        for f in fl:
            r = pymupdf.Rect(f["x0"], f["y0"], f["x1"], f["y1"])
            shape.draw_rect(r)
            shape.finish(color=(1, 0, 0), width=0.8)
            shape.insert_text((r.x0 + 1, r.y0 - 1.5), f["id"], fontsize=6.5, color=(1, 0, 0))
        shape.commit()
        render(page, stem + "_fields.png")
    if lk:
        txt += ["", f"LINKS ({len(lk)}):"]
        txt += [f'{l["id"]} url="{l["url"]}" on the words "{l["text"]}" at x{l["x0"]:.0f} y{l["y0"]:.0f}' for l in lk]
    if pics:
        txt += ["", f"PICTURES PLACED ON THE PAGE ({len(pics)}):"]
        txt += [f'{p["id"]} at x{p["x0"]:.0f}-{p["x1"]:.0f} y{p["y0"]:.0f}-{p["y1"]:.0f}' + (" (covers the page: a scan)" if p["share"] > 0.7 else "") for p in pics]
    open(stem + ".txt", "w").write("\n".join(txt) + "\n")
    json.dump({"page": pno, "mode": mode, "use_stored": use_stored, "turned": turn, "size": [R.width, R.height], "layer_words": lw, "ocr_words": ow,
               "fields": fl, "links": lk, "pictures": pics, "agree": round(agree, 3)}, open(stem + ".json", "w"))
    return {"page": pno, "mode": mode, "fields": len(fl), "links": len(lk), "pictures": len(pics), "turned": turn,
            "stored_tokens": len(lt), "read_tokens": len(ot)}


def prep(src: str, work: str, first: int = 1, last: int = 0) -> dict:
    out = os.path.join(work, "prep")
    os.makedirs(out, exist_ok=True)
    total = len(pymupdf.open(src))
    last = min(last or total, total, MAX_PAGES)
    todo = list(range(first - 1, last))

    def one(i):
        return prep_page(pymupdf.open(src), i, out)   # one document handle per thread

    with ThreadPoolExecutor(max_workers=4) as ex:
        pages = list(ex.map(one, todo))
    man = {"source": os.path.basename(src), "pages_in_document": total, "pages_converted": [p["page"] for p in pages],
           "cut_at_page_limit": total > MAX_PAGES, "pages": pages}
    json.dump(man, open(os.path.join(out, "manifest.json"), "w"), indent=1)
    return man


if __name__ == "__main__":
    a, b = 1, 0
    if len(sys.argv) > 3:
        a, b = (int(v) for v in sys.argv[3].split("-"))
    m = prep(sys.argv[1], sys.argv[2], a, b)
    print(json.dumps({k: v for k, v in m.items() if k != "pages"}))
    print(" ".join(f"{p['page']}:{p['mode'][:2]}" for p in m["pages"]))
