"""Step 3 of the web copy: clean the page fragments a vision model wrote, join them into one
HTML document, and print what a screen reader is given for each page.

  python assemble.py WORKDIR            # reads WORKDIR/prep and WORKDIR/pages, writes WORKDIR/copy and WORKDIR/view
"""
from __future__ import annotations

import html
import json
import os
import re
import sys

import pymupdf
from bs4 import BeautifulSoup, Comment, NavigableString, Tag

BLOCK = {"h1", "h2", "h3", "h4", "h5", "h6", "p", "ul", "ol", "li", "table", "caption", "thead", "tbody", "tfoot", "tr",
         "th", "td", "figure", "figcaption", "blockquote", "fieldset", "legend", "div", "section", "hr", "pre", "dl", "dt", "dd"}
INLINE = {"a", "strong", "em", "b", "i", "u", "sup", "sub", "br", "span", "label", "img", "input", "select", "option",
          "textarea", "abbr", "small", "s", "mark", "code"}
ALLOWED = BLOCK | INLINE
DROP_WITH_CONTENT = {"script", "style", "head", "title", "meta", "link", "iframe", "object", "embed", "svg", "canvas", "button", "noscript", "template"}
ATTRS = {"*": {"id", "class", "lang", "aria-label", "aria-labelledby", "aria-describedby", "role"},
         "a": {"href"}, "img": {"alt", "data-img"}, "th": {"scope", "colspan", "rowspan"}, "td": {"colspan", "rowspan"},
         "label": {"for"}, "input": {"type", "name", "value", "checked"}, "select": {"name"}, "option": {"value", "selected"},
         "textarea": {"name", "rows"}, "ol": {"start", "type"}}
CONTROLS = {"input", "select", "textarea"}
STYLE = """
body{font:17px/1.55 system-ui,-apple-system,"Segoe UI",Arial,sans-serif;color:#111;background:#fff;margin:0}
main{max-width:60rem;margin:0 auto;padding:1rem 1.25rem 4rem}
section.page{border-top:1px solid #767676;padding:1rem 0 2rem}
h1{font-size:1.6rem}h2{font-size:1.35rem}h3{font-size:1.15rem}h4,h5,h6{font-size:1rem}
table{border-collapse:collapse;margin:1rem 0;font-size:.9rem}
th,td{border:1px solid #595959;padding:.3rem .5rem;text-align:left;vertical-align:top}
th{background:#eee}caption{text-align:left;font-weight:600;padding:.3rem 0}
ol.as-printed,ul.as-printed{list-style:none;padding-left:1.2rem}
.furniture{color:#595959;font-size:.85rem}
.pic{display:inline-block;border:1px solid #767676;padding:.2rem .4rem;font-style:italic}
img{max-width:100%;height:auto}
input[type=text],textarea,select{font:inherit;border:1px solid #595959;padding:.2rem;min-width:12rem;max-width:100%}
fieldset{border:1px solid #767676;margin:.6rem 0}label{margin-right:.6rem}
a{color:#0b3d91}
"""


def read_fragment(path: str) -> Tag:
    raw = open(path, encoding="utf-8", errors="replace").read()
    raw = re.sub(r"^\s*```[a-zA-Z]*\s*\n", "", raw)
    raw = re.sub(r"\n```\s*$", "", raw)
    soup = BeautifulSoup(raw, "html5lib")
    return soup.body


def clean(body: Tag, pno: int, pics: dict, fields: dict, soup_factory) -> Tag:
    for c in body.find_all(string=lambda s: isinstance(s, Comment)):
        c.extract()
    for el in list(body.find_all(True)):
        if el.name in DROP_WITH_CONTENT:
            el.decompose()
    for el in list(body.find_all(True)):
        if el.name not in ALLOWED:
            el.unwrap()
            continue
        ok = ATTRS["*"] | ATTRS.get(el.name, set())
        for a in list(el.attrs):
            if a not in ok:
                del el[a]
        if el.get("role") not in (None, "img", "group", "radiogroup", "presentation", "none"):
            del el["role"]
        if el.name == "a":
            href = (el.get("href") or "").strip()
            if not re.match(r"^(https?:|mailto:|tel:|#)", href, re.I):
                el.unwrap()
    pre = f"p{pno}-"
    ids = {el["id"] for el in body.find_all(id=True)}
    for el in body.find_all(True):
        if el.get("id"):
            if el.name in CONTROLS and el["id"] in fields:
                el["data-field"] = el["id"]
            el["id"] = pre + el["id"]
        for a in ("for", "aria-labelledby", "aria-describedby"):
            if el.get(a):
                el[a] = " ".join(pre + v for v in el[a].split() if v in ids)
                if not el[a]:
                    del el[a]
        if el.name == "a" and el.get("href", "").startswith("#"):
            el["href"] = "#" + pre + el["href"][1:]
        if el.name == "input" and el.get("type") in ("radio",) and el.get("name"):
            el["name"] = pre + el["name"]
    for img in list(body.find_all("img")):
        alt = " ".join((img.get("alt") or "").split())
        if not alt:
            img.decompose()
            continue
        key = img.get("data-img", "")
        if key in pics:
            img["src"] = pics[key]
            img["alt"] = alt
        else:
            span = soup_factory.new_tag("span")
            span["class"] = "pic"
            span["role"] = "img"
            span["aria-label"] = alt
            span.string = f"[Picture: {alt}]"
            img.replace_with(span)
    for el in body.find_all(class_="furniture"):
        el["aria-hidden"] = "true"
    return body


# ---------- what a screen reader is given ----------

def txt(s: str) -> str:
    return " ".join(s.split())


def is_furniture(el) -> bool:
    return isinstance(el, Tag) and "furniture" in (el.get("class") or [])


def own_text(el: Tag) -> str:
    """Text of an element as read aloud, leaving out pictures, fields and nested blocks (they get their own lines)."""
    out = []
    for ch in el.children:
        if isinstance(ch, NavigableString):
            out.append(str(ch))
        elif isinstance(ch, Tag):
            if is_furniture(ch) or ch.name in BLOCK or ch.name in CONTROLS or ch.name == "img" or ch.get("role") == "img":
                out.append(" ")
            elif ch.name == "br":
                out.append(" ")
            else:
                out.append(own_text(ch))
    return "".join(out)


def text_of_ids(root: Tag, ids: str) -> str:
    parts = []
    for i in ids.split():
        t = root.find(id=i)
        if t is not None:
            parts.append(txt(t.get_text(" ")))
    return " ".join(p for p in parts if p)


def control_name(el: Tag, root: Tag) -> str:
    name = ""
    if el.get("aria-labelledby"):
        name = text_of_ids(root, el["aria-labelledby"])
    if not name and el.get("aria-label"):
        name = txt(el["aria-label"])
    if not name and el.name == "input" and (el.get("type") or "").lower() in ("button", "submit", "reset"):
        name = txt(el.get("value", ""))
    if not name and el.get("id"):
        labs = [txt(own_text(l)) for l in root.find_all("label") if l.get("for") == el["id"]]
        name = " ".join(l for l in labs if l)
    if not name:
        lab = el.find_parent("label")
        if lab is not None:
            name = txt(own_text(lab))
    group = []
    for fs in el.find_parents("fieldset"):
        lg = fs.find("legend")
        if lg is not None and lg.find_parent("fieldset") is fs:
            g = txt(lg.get_text(" "))
            if g and g.lower() not in name.lower():
                group.insert(0, g)
    return ", ".join(group + [name]) if name else ""


def control_kind(el: Tag) -> str:
    if el.name == "select":
        return "drop-down list"
    if el.name == "textarea":
        return "multi-line text field"
    t = (el.get("type") or "text").lower()
    kind = {"checkbox": "checkbox", "radio": "radio button", "date": "date field", "button": "button", "submit": "button",
            "reset": "button"}.get(t, "text field")
    if el.has_attr("checked"):
        kind += ", checked"
    return kind


def table_grid(table: Tag):
    rows = [tr for tr in table.find_all("tr") if tr.find_parent("table") is table]
    grid, cells = {}, []
    for r, tr in enumerate(rows):
        c = 0
        for cell in tr.find_all(["th", "td"], recursive=False):
            while (r, c) in grid:
                c += 1
            try:
                cs, rs = max(1, int(cell.get("colspan", 1))), max(1, int(cell.get("rowspan", 1)))
            except ValueError:
                cs, rs = 1, 1
            rs = min(rs, len(rows) - r)
            info = {"el": cell, "r": r, "c": c, "cs": cs, "rs": rs, "th": cell.name == "th"}
            cells.append(info)
            for dr in range(rs):
                for dc in range(cs):
                    grid[(r + dr, c + dc)] = info
            c += cs
    ncols = 1 + max((c for _, c in grid), default=-1)
    for info in cells:
        if not info["th"]:
            continue
        scope = (info["el"].get("scope") or "").lower()
        if scope in ("col", "colgroup"):
            info["kind"] = "col"
        elif scope in ("row", "rowgroup"):
            info["kind"] = "row"
        else:
            row_has_td = any(not grid[(info["r"], c)]["th"] for c in range(ncols) if (info["r"], c) in grid)
            info["kind"] = "row" if row_has_td else "col"
    return rows, grid, cells, ncols


def cell_headers(info, grid) -> str:
    """Header cells read with a data cell, by the HTML rule: going up its columns and left along its rows,
    the nearest header of each position and width; a nearer one of the same position and width hides a farther one."""
    cols, seen = [], set()
    for c in range(info["c"], info["c"] + info["cs"]):
        for r in range(info["r"] - 1, -1, -1):
            h = grid.get((r, c))
            if h is None or not h["th"] or h is info or h.get("kind") != "col":
                continue
            key = (h["c"], h["cs"])
            if key in seen:
                continue
            seen.add(key)
            cols.append(h)
    cols.sort(key=lambda h: (h["r"], h["c"]))
    rows_, seen = [], set()
    for r in range(info["r"], info["r"] + info["rs"]):
        for c in range(info["c"] - 1, -1, -1):
            h = grid.get((r, c))
            if h is None or not h["th"] or h is info or h.get("kind") != "row":
                continue
            key = (h["r"], h["rs"])
            if key in seen:
                continue
            seen.add(key)
            rows_.append(h)
    rows_.sort(key=lambda h: (h["c"], h["r"]))
    names, out = [], []
    for h in cols + rows_:
        if id(h) in names:
            continue
        names.append(id(h))
        t = txt(h["el"].get_text(" "))
        if t:
            out.append(t)
    return " | ".join(out)


class View:
    def __init__(self, root: Tag, pno: int):
        self.root, self.p, self.lines, self.outside, self.controls = root, f"p{pno}", [], [], []
        self.walk_children(root, 0)

    def line(self, depth: int, tag: str, text: str = "", attrs: str = ""):
        self.lines.append(f'{"  " * depth}<{tag}{attrs}> {self.p} {txt(text)}'.rstrip())

    def inline_extras(self, el: Tag, depth: int):
        """Pictures, links and fields that sit inside a line of text, each on its own line under it."""
        for d in el.find_all(True):
            if any(is_furniture(x) for x in [d] + list(d.parents)):
                continue
            self.extra(d, depth)

    def extra(self, d: Tag, depth: int):
        if d.name == "img":
            self.line(depth, "Figure", "", f' alt="{txt(d.get("alt", ""))}"')
        elif d.get("role") == "img":
            self.line(depth, "Figure", "", f' alt="{txt(d.get("aria-label", ""))}"')
        elif d.name == "a" and d.get("href"):
            self.line(depth, "Link", d.get_text(" "), f' alt="{d["href"]}"')
        elif d.name in CONTROLS:
            name = control_name(d, self.root)
            self.controls.append({"field": d.get("data-field", ""), "name": name, "kind": control_kind(d)})
            val = txt(d.get("value", "")) if d.name == "input" and (d.get("type") or "text").lower() in ("text", "date", "email", "tel", "number") else ""
            if d.name == "textarea":
                val = txt(d.get_text(" "))
            self.line(depth, "Form", "", f' label="{name}" kind="{control_kind(d)}"' + (f' value="{val}"' if val else ""))

    def walk_children(self, el: Tag, depth: int):
        run = []

        def flush():
            if not run:
                return
            text = "".join(str(x) if isinstance(x, NavigableString) else own_text(x) if x.name not in CONTROLS and x.name != "img" and x.get("role") != "img" else " " for x in run)
            has_extra = any(isinstance(x, Tag) for x in run)
            if txt(text) or has_extra:
                self.line(depth, "P", text)
                for x in run:
                    if isinstance(x, Tag):
                        self.extra(x, depth + 1)
                        self.inline_extras(x, depth + 1)
            run.clear()

        for ch in el.children:
            if isinstance(ch, NavigableString):
                run.append(ch)
            elif isinstance(ch, Tag):
                if is_furniture(ch):
                    flush()
                    t = txt(ch.get_text(" "))
                    if t:
                        self.outside.append(t)
                elif ch.name in BLOCK:
                    flush()
                    self.block(ch, depth)
                else:
                    run.append(ch)
        flush()

    def text_block(self, el: Tag, depth: int, tag: str, attrs: str = ""):
        """An element that holds text and perhaps nested blocks."""
        has_block = any(isinstance(c, Tag) and c.name in BLOCK and not is_furniture(c) for c in el.children)
        if not has_block:
            self.line(depth, tag, own_text(el), attrs)
            self.inline_extras(el, depth + 1)
        else:
            self.line(depth, tag, "", attrs)
            self.walk_children(el, depth + 1)

    def block(self, el: Tag, depth: int):
        n = el.name
        if re.fullmatch(r"h[1-6]", n):
            self.text_block(el, depth, n.upper())
        elif n in ("p", "pre", "dt", "dd"):
            self.text_block(el, depth, "P")
        elif n == "blockquote":
            self.line(depth, "BlockQuote")
            self.walk_children(el, depth + 1)
        elif n in ("ul", "ol"):
            printed = "as-printed" in (el.get("class") or [])
            num = "None" if printed else ("Disc" if n == "ul" else "Decimal")
            self.line(depth, "L", "", f" ListNumbering={num}")
            k = int(el.get("start", 1)) if str(el.get("start", "1")).lstrip("-").isdigit() else 1
            for li in el.find_all("li", recursive=False):
                self.line(depth + 1, "LI")
                if not printed:
                    self.line(depth + 2, "Lbl", "•" if n == "ul" else f"{k}.")
                    k += 1
                self.text_block(li, depth + 2, "LBody")
            for other in el.find_all(True, recursive=False):
                if other.name != "li" and other.name in BLOCK:
                    self.block(other, depth + 1)
        elif n == "table":
            self.line(depth, "Table")
            cap = el.find("caption")
            if cap is not None and cap.find_parent("table") is el:
                self.text_block(cap, depth + 1, "Caption")
            rows, grid, cells, _ = table_grid(el)
            for r, tr in enumerate(rows):
                self.line(depth + 1, "TR")
                for info in (c for c in cells if c["r"] == r):
                    a = ""
                    if info["th"]:
                        a += " Scope=" + ("Column" if info["kind"] == "col" else "Row")
                    if info["rs"] > 1:
                        a += f" RowSpan={info['rs']}"
                    if info["cs"] > 1:
                        a += f" ColSpan={info['cs']}"
                    hd = cell_headers(info, grid)
                    if hd and not info["th"]:
                        a += f' Headers="{hd}"'
                    self.text_block(info["el"], depth + 2, "TH" if info["th"] else "TD", a)
        elif n == "fieldset":
            self.line(depth, "Div")
            self.walk_children(el, depth + 1)
        elif n == "legend":
            self.text_block(el, depth, "P")
        elif n == "figcaption":
            self.text_block(el, depth, "Caption")
        elif n == "hr":
            pass
        else:  # div, section, figure, dl, thead and the like: no tag of their own
            self.walk_children(el, depth)


def build(work: str) -> dict:
    prep = os.path.join(work, "prep")
    man = json.load(open(os.path.join(prep, "manifest.json")))
    copy, view = os.path.join(work, "copy"), os.path.join(work, "view")
    os.makedirs(os.path.join(copy, "img"), exist_ok=True)
    os.makedirs(view, exist_ok=True)
    meta = {"title": "", "language": "en-US"}
    mp = os.path.join(work, "pages", "meta.json")
    if os.path.exists(mp):
        try:
            meta.update({k: v for k, v in json.load(open(mp)).items() if isinstance(v, str) and v.strip()})
        except Exception:
            pass
    src = pymupdf.open(os.path.join(work, "source.pdf")) if os.path.exists(os.path.join(work, "source.pdf")) else None
    out = BeautifulSoup(f'<!DOCTYPE html><html lang="{html.escape(meta["language"])}"><head><meta charset="utf-8">'
                        f'<meta name="viewport" content="width=device-width, initial-scale=1"><title></title>'
                        f'<style>{STYLE}</style></head><body><main></main></body></html>', "html5lib")
    out.title.string = meta["title"] or "Untitled document"
    report = {"pages": [], "missing_pages": [], "title": meta["title"], "language": meta["language"]}
    for pno in man["pages_converted"]:
        info = json.load(open(os.path.join(prep, f"p{pno:03d}.json")))
        frag = os.path.join(work, "pages", f"p{pno:03d}.html")
        sec = out.new_tag("section")
        sec["class"], sec["id"], sec["aria-label"] = "page", f"page-{pno}", f"Page {pno}"
        pics = {}
        if os.path.exists(frag) and os.path.getsize(frag) > 0:
            body = read_fragment(frag)
            wanted = {i.get("data-img") for i in body.find_all("img")}
            if src is not None:
                page = src[pno - 1]
                if info.get("turned"):
                    page.set_rotation((page.rotation + info["turned"]) % 360)
                if page.rotation:
                    page.remove_rotation()
                for p in info["pictures"]:
                    if p["id"] in wanted:
                        name = f"p{pno:03d}_{p['id']}.png"
                        page.get_pixmap(clip=pymupdf.Rect(p["x0"], p["y0"], p["x1"], p["y1"]), dpi=130, alpha=False).save(os.path.join(copy, "img", name))
                        pics[p["id"]] = "img/" + name
            body = clean(body, pno, pics, {f["id"] for f in info["fields"]}, out)
            for ch in list(body.children):
                sec.append(ch.extract())
        else:
            report["missing_pages"].append(pno)
        out.main.append(sec)
        v = View(sec, pno)
        open(os.path.join(view, f"tags_p{pno:03d}.txt"), "w").write("\n".join(v.lines) + "\n")
        open(os.path.join(view, f"outside_p{pno:03d}.txt"), "w").write("\n".join(v.outside) + "\n")
        by_field = {}
        for c in v.controls:
            by_field.setdefault(c["field"], []).append(c)
        rows = []
        for f in info["fields"]:
            got = by_field.get(f["id"], [])
            rows.append({"id": f["id"], "type": f["type"], "x": f.get("shown_x", f["x0"]), "y": f.get("shown_y", f["y0"]),
                         "label": got[0]["name"] if got else "", "controls": len(got), "kind": got[0]["kind"] if got else ""})
        json.dump({"fields": rows, "controls_without_field": [c for c in v.controls if not c["field"]]},
                  open(os.path.join(view, f"fields_p{pno:03d}.json"), "w"), indent=1)
        report["pages"].append({"page": pno, "lines": len(v.lines), "fields": len(rows),
                                "tables": sum(1 for l in v.lines if l.lstrip().startswith("<Table>")),
                                "figures": sum(1 for l in v.lines if l.lstrip().startswith("<Figure")),
                                "headings": sum(1 for l in v.lines if re.match(r"\s*<H[1-6]>", l))})
    if man.get("cut_at_page_limit"):
        note = out.new_tag("p")
        note["class"] = "furniture"
        note.string = f"This web copy covers pages 1 to {man['pages_converted'][-1]} of {man['pages_in_document']}."
        out.main.append(note)
    open(os.path.join(copy, "index.html"), "w", encoding="utf-8").write(str(out))
    json.dump(report, open(os.path.join(work, "assemble.json"), "w"), indent=1)
    return report


if __name__ == "__main__":
    r = build(sys.argv[1])
    print(json.dumps({"pages": len(r["pages"]), "missing_pages": r["missing_pages"], "title": r["title"]}))
