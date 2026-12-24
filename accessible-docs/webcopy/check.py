"""Step 4 of the web copy: what a machine can check, page by page.

  python check.py WORKDIR            # reads prep, copy and view; writes WORKDIR/check/issues_pNNN.txt and WORKDIR/check.json

Two uses. The issue lists go to the proofreader (prompts/proofreader.md). The totals are the
machine floor reported beside the blind reading (PROTOCOL2.md).
"""
from __future__ import annotations

import collections
import json
import os
import re
import statistics
import subprocess
import sys
import unicodedata

from bs4 import BeautifulSoup

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import prep as P  # noqa: E402
from assemble import table_grid, txt  # noqa: E402

ALNUM = re.compile(r"[A-Za-z0-9]")
NUM = re.compile(r"\d[\d,./:\-]*\d|\d")
MARKER = re.compile(r"\[(?:blank|x| |illegible|handwritten[^\]]*)\]", re.I)
CONTINUED = re.compile(r"Continued from page \d+\.(?:\s*Column headings repeated from page \d+\.?)?", re.I)
def _axe_path() -> str:
    """axe-core's script: AXE_JS if set, else the copy installed beside this file (npm install in webcopy/)."""
    for p in (os.environ.get("AXE_JS", ""), os.path.join(HERE, "node_modules", "axe-core", "axe.min.js"),
              "/home/user/a11y2/node/node_modules/axe-core/axe.min.js"):
        if p and os.path.exists(p):
            return p
    return ""


AXE = _axe_path()
AXE_RUNNER = os.path.join(HERE, "axe_run.js")


def norm(s: str) -> str:
    """Letters and digits only, lower case, with ligatures such as the single-character "ffi" spelled out."""
    return "".join(c.lower() for c in unicodedata.normalize("NFKC", s) if ALNUM.match(c))


def nums(s: str) -> list[str]:
    return [n.strip(".,:-/") for n in NUM.findall(s)]


def view_text(work: str, pno: int) -> dict:
    """The page as the screen reader view holds it: body text, descriptions and labels, and skipped text."""
    body, alts = [], []
    for ln in open(os.path.join(work, "view", f"tags_p{pno:03d}.txt"), encoding="utf-8"):
        m = re.match(r"\s*<([A-Za-z0-9]+)([^>]*)> p\d+ ?(.*)", ln.rstrip("\n"))
        if not m:
            continue
        tag, attrs, text = m.groups()
        a = re.search(r' (?:alt|label)="(.*?)"(?: kind=|$)', attrs)
        if tag in ("Figure", "Form") and a:
            alts.append(a.group(1))
            v = re.search(r' value="(.*)"$', attrs)
            if v:
                alts.append(v.group(1))
        elif tag == "Link":
            continue
        else:
            body.append(text)
    outside = open(os.path.join(work, "view", f"outside_p{pno:03d}.txt"), encoding="utf-8").read()
    return {"body": "\n".join(body), "alts": "\n".join(alts), "outside": outside}


def text_checks(info: dict, prev: dict | None, vt: dict) -> tuple[list[str], dict, list[str]]:
    """Hard findings, counts, and soft hints (things to look at that are usually fine)."""
    soft = []
    issues, m = [], {"stored_chars": 0, "kept_chars": 0, "copy_words": 0, "invented_words": 0, "numbers": 0, "numbers_short": 0}
    everything = norm(MARKER.sub(" ", vt["body"]) + " " + vt["alts"] + " " + vt["outside"])
    stored = info["layer_words"] if info.get("use_stored") else []
    read = info["ocr_words"]
    # 1. stored text that is not in the copy
    lost = []
    for line in P._lines(stored):
        for ch in P._chunks(line):
            n = norm(ch["text"])
            if not n:
                continue
            m["stored_chars"] += len(n)
            if n in everything:
                m["kept_chars"] += len(n)
                continue
            words = ch["text"].split()
            miss = [w for w in words if norm(w) and norm(w) not in everything]
            pairs = [f"{a} {b}" for a, b in zip(words, words[1:]) if norm(a + b) and norm(a + b) not in everything
                     and norm(a) in everything and norm(b) in everything]
            gone = sum(len(norm(w)) for w in miss)
            m["kept_chars"] += len(n) - gone
            if miss:
                lost.append(f'  at y{(ch["y0"] + ch["y1"]) / 2:.0f} x{ch["x0"]:.0f}, in "{ch["text"][:90]}": not in the copy: {", ".join(miss[:12])}')
            elif len(pairs) == 1 and len(n) > 12:
                # every word is in the copy and one pair is apart: usually a row number or a wrapped line in its own cell
                soft.append(f'At y{(ch["y0"] + ch["y1"]) / 2:.0f} x{ch["x0"]:.0f}, "{ch["text"][:70]}": all the words are in the copy, but "{pairs[0]}" are not next to each other. Check the order.')
            elif pairs and len(n) > 12:
                lost.append(f'  at y{(ch["y0"] + ch["y1"]) / 2:.0f} x{ch["x0"]:.0f}: "{ch["text"][:90]}" is not in the copy as printed (words changed, split or missing near: {"; ".join(pairs[:4])})')
    if lost:
        issues.append("TEXT STORED IN THE PDF THAT IS NOT IN THE COPY (check each; add it, or put it in furniture only if it is a running header, footer or page number):\n" + "\n".join(lost[:60]))
    # 2. numbers: each number as often in the copy as on the page
    if stored:
        src = collections.Counter(nums(" ".join(w["text"] for w in stored)))
        got = collections.Counter(nums(vt["body"] + " " + vt["alts"] + " " + vt["outside"]))
        short = {k: (v, got.get(k, 0)) for k, v in src.items() if got.get(k, 0) < v}
        m["numbers"] = sum(src.values())
        m["numbers_short"] = sum(a - b for a, b in short.values())
        if short:
            rows = [f'  "{k}" is printed {a} time(s), the copy has it {b} time(s)' for k, (a, b) in list(short.items())[:40]]
            issues.append("NUMBERS PRINTED MORE OFTEN THAN THEY APPEAR IN THE COPY (a dropped cell, row or line?):\n" + "\n".join(rows))
    # 3. words in the copy that are nowhere on the page
    source = norm(" ".join(w["text"] for w in stored) + " " + " ".join(w["text"] for w in read))
    if prev:
        source += norm(" ".join(w["text"] for w in prev["layer_words"]) + " " + " ".join(w["text"] for w in prev["ocr_words"]))
    body = MARKER.sub(" ", CONTINUED.sub(" ", vt["body"]))
    words = [w for w in re.findall(r"[A-Za-z0-9][A-Za-z0-9'’.,/:\-]*", body) if norm(w)]
    m["copy_words"] = len(words)
    if stored and info["mode"] == "stored":
        new = [w for w in words if norm(w) not in source]
        m["invented_words"] = len(new)
        if new:
            issues.append("WORDS IN THE COPY THAT ARE NOT ON THE PAGE (retyped wrongly, or added? Only descriptions, labels and the fixed markers may be added):\n  " + ", ".join(dict.fromkeys(new[:60])))
    else:
        # scan or mixed page: compare numbers with the machine reading, as a prompt to look again
        # digits only, so that a decimal point or comma the machine missed does not count as a difference
        all_read = norm(" ".join(w["text"] for w in read) + " " + " ".join(w["text"] for w in stored))
        sure = {norm(k) for k in nums(" ".join(w["text"] for w in read if w.get("conf", 0) >= 85))}
        got = {norm(k) for k in nums(body)}
        got_all = norm(body + " " + vt["alts"])
        a = sorted(k for k in got if len(k) >= 3 and k not in all_read)
        b = sorted(k for k in sure if len(k) >= 3 and k not in got_all)
        m["scan_numbers_differ"] = len(a) + len(b)
        if a or b:
            issues.append("NUMBERS WHERE THE COPY AND THE MACHINE READING DIFFER (the machine may be the one that is wrong; look at the enlarged halves and decide):\n"
                          + (f"  digits in the copy that the machine did not read: {', '.join(a[:40])}\n" if a else "")
                          + (f"  digits the machine read that are not in the copy: {', '.join(b[:40])}" if b else ""))
    return issues, m, soft


def table_checks(sec, info: dict) -> tuple[list[str], dict]:
    issues, m = [], {"tables": 0, "tables_no_headers": 0, "tables_ragged": 0, "cells_misplaced": 0}
    stored = info["layer_words"] if info.get("use_stored") else []
    chunks = [c for line in P._lines(stored) for c in P._chunks(line)]
    by_text = collections.defaultdict(list)
    for c in chunks:
        by_text[norm(c["text"])].append(c)
    for t_no, table in enumerate(sec.find_all("table"), 1):
        if table.find_parent("table") is not None:
            continue
        m["tables"] += 1
        rows, grid, cells, ncols = table_grid(table)
        if not any(c["th"] for c in cells):
            m["tables_no_headers"] += 1
            issues.append(f"TABLE {t_no} HAS NO HEADER CELLS. Mark the column headings as <th scope=\"col\">, or the first cell of each row as <th scope=\"row\">.")
        widths = [sum(1 for c in range(ncols) if (r, c) in grid) for r in range(len(rows))]
        ragged = [r + 1 for r, w in enumerate(widths) if w != ncols]
        if ragged:
            m["tables_ragged"] += 1
            issues.append(f"TABLE {t_no}: rows {ragged[:25]} do not have {ncols} columns like the widest row. Every row needs the same number of columns (empty cells stay as <td></td>, merged cells take colspan).")
        # where each cell is printed: follow each row along its printed line
        placed = []
        for r in range(len(rows)):
            rc = [c for c in cells if c["r"] == r and c["cs"] == 1 and c["rs"] == 1]
            anchors = []
            for c in rc:
                n = norm(c["el"].get_text(" "))
                if n and len(by_text.get(n, [])) == 1:
                    anchors.append((by_text[n][0]["y0"] + by_text[n][0]["y1"]) / 2)
            if not anchors:
                continue
            y = statistics.median(anchors)
            line = sorted((c for c in chunks if abs((c["y0"] + c["y1"]) / 2 - y) <= 0.6 * c["h"]), key=lambda c: c["x0"])
            k = 0
            for c in rc:
                n = norm(c["el"].get_text(" "))
                if not n:
                    continue
                for j in range(k, len(line)):
                    acc, e = "", j
                    while e < len(line) and len(acc) < len(n):
                        acc += norm(line[e]["text"])
                        e += 1
                    if acc == n:
                        placed.append((c, line[j]["x0"], line[e - 1]["x1"]))
                        k = e
                        break
        cols = collections.defaultdict(list)
        for c, x0, x1 in placed:
            cols[c["c"]].append((x0, x1))
        med = {k: (statistics.median(a for a, _ in v), statistics.median(b for _, b in v)) for k, v in cols.items() if len(v) >= 3}
        bad = []
        for c, x0, x1 in placed:
            if c["c"] not in med:
                continue
            m0, m1 = med[c["c"]]
            if min(abs(x0 - m0), abs(x1 - m1)) <= 12:
                continue
            for k2, (n0, n1) in med.items():
                if k2 != c["c"] and min(abs(x0 - n0), abs(x1 - n1)) <= 4:
                    head = txt(grid[(0, k2)]["el"].get_text(" ")) if (0, k2) in grid else ""
                    bad.append(f'  row {c["r"] + 1}: "{txt(c["el"].get_text(" "))[:40]}" is in column {c["c"] + 1} of the copy but is printed in line with column {k2 + 1}' + (f' ("{head[:40]}")' if head else ""))
                    break
        if bad:
            m["cells_misplaced"] += len(bad)
            issues.append(f"TABLE {t_no}: VALUES THAT SEEM TO SIT UNDER THE WRONG HEADING (an empty cell may be missing earlier in the row):\n" + "\n".join(bad[:30]))
    return issues, m


def run_axe(index_html: str) -> list[dict]:
    try:
        r = subprocess.run(["node", AXE_RUNNER, index_html, AXE], capture_output=True, text=True, timeout=300)
        return json.loads(r.stdout)
    except Exception as e:
        return [{"id": "axe-did-not-run", "impact": "serious", "page": "", "help": str(e)[:200], "html": ""}]


def run(work: str) -> dict:
    man = json.load(open(os.path.join(work, "prep", "manifest.json")))
    asm = json.load(open(os.path.join(work, "assemble.json")))
    soup = BeautifulSoup(open(os.path.join(work, "copy", "index.html"), encoding="utf-8").read(), "html5lib")
    out = os.path.join(work, "check")
    os.makedirs(out, exist_ok=True)
    axe = run_axe(os.path.join(work, "copy", "index.html"))
    tot = collections.Counter()
    pages, prev = {}, None
    h1 = len(soup.find_all("h1"))
    for pno in man["pages_converted"]:
        info = json.load(open(os.path.join(work, "prep", f"p{pno:03d}.json")))
        sec = soup.find(id=f"page-{pno}")
        issues = []
        if pno in asm["missing_pages"]:
            issues.append("THIS PAGE HAS NO COPY AT ALL. Write it.")
            tot["missing_pages"] += 1
        vt = view_text(work, pno)
        ti, tm, soft = text_checks(info, prev, vt)
        bi, bm = table_checks(sec, info)
        issues += ti + bi
        tot.update(tm)
        tot.update(bm)
        fj = json.load(open(os.path.join(work, "view", f"fields_p{pno:03d}.json")))
        labels = collections.Counter(f["label"].lower() for f in fj["fields"] if f["label"])
        rows = []
        for f in fj["fields"]:
            tot["fields"] += 1
            if f["controls"] == 0:
                rows.append(f'  {f["id"]} is not in the copy. Add a control with id="{f["id"]}".')
            elif f["controls"] > 1:
                rows.append(f'  {f["id"]} is used {f["controls"]} times. Each field id is used once.')
            elif not f["label"]:
                rows.append(f'  {f["id"]} has no label.')
            elif labels[f["label"].lower()] > 1:
                rows.append(f'  {f["id"]} has the label "{f["label"]}", which another field on this page also has. Make each label specific.')
            else:
                continue
            tot["fields_bad"] += 1
        for c in fj["controls_without_field"]:
            rows.append(f'  a control labelled "{c["name"]}" has no field id from the list. Only listed fields become controls; a printed blank is written as [blank].')
            tot["controls_extra"] += 1
        if rows:
            issues.append("FILLABLE FIELDS:\n" + "\n".join(rows))
        hrefs = {a.get("href", "").rstrip("/").lower() for a in sec.find_all("a")}
        gone = [l for l in info["links"] if l["url"].rstrip("/").lower() not in hrefs]
        tot["links"] += len(info["links"])
        tot["links_lost"] += len(gone)
        if gone:
            issues.append("LINKS NOT IN THE COPY:\n" + "\n".join(f'  {l["url"]} on the words "{l["text"]}"' for l in gone[:20]))
        if pno != man["pages_converted"][0] and sec.find("h1") is not None:
            issues.append("<h1> IS USED ON THIS PAGE. Only page 1 has the document's <h1>; use <h2> or lower here.")
        if pno == man["pages_converted"][0] and sec.find("h1") is None:
            issues.append("PAGE 1 HAS NO <h1>. The document's title must be the <h1>.")
        mine = [v for v in axe if v.get("page") == f"page-{pno}"]
        if mine:
            issues.append("ACCESSIBILITY CHECKER (axe):\n" + "\n".join(f'  {v["id"]}: {v["help"]} | {v["html"][:140]}' for v in mine[:15]))
        hints = soft[:12]
        big = [p for p in info["pictures"] if p["share"] < 0.7 and (p["x1"] - p["x0"]) >= 40 and (p["y1"] - p["y0"]) >= 40]
        figs = len(sec.find_all("img")) + len(sec.find_all(attrs={"role": "img"}))
        if big and not figs:
            hints.append(f"The page has {len(big)} picture(s) and the copy describes none. Check that none of them carries information.")
        if not sec.find(re.compile(r"^h[1-6]$")) and len(vt["body"]) > 400:
            hints.append("The copy has no heading on this page. Check whether a title is printed.")
        hard = len(issues)
        if hints:
            issues.append("TO LOOK AT (may be fine):\n" + "\n".join("  " + h for h in hints))
        open(os.path.join(out, f"issues_p{pno:03d}.txt"), "w").write(("\n\n".join(issues) if issues else "No problems found by the machine checks.") + "\n")
        pages[pno] = hard
        prev = info
    kept = tot["kept_chars"] / tot["stored_chars"] if tot["stored_chars"] else 1.0
    floor = {
        "all_pages_written": tot["missing_pages"] == 0,
        "title": bool(asm["title"].strip()),
        "one_h1": h1 == 1,
        "axe_no_violations": len(axe) == 0,
        "stored_text_kept_98": kept >= 0.98,
        "numbers_kept_99": tot["numbers_short"] <= 0.01 * tot["numbers"],
        "fields_all_labelled": tot["fields_bad"] == 0 and tot["controls_extra"] == 0,
        "links_kept": tot["links_lost"] == 0,
        "tables_have_headers_and_even_rows": tot["tables_no_headers"] == 0 and tot["tables_ragged"] == 0,
    }
    res = {"floor": floor, "floor_pass": all(floor.values()), "kept": round(kept, 4), "totals": dict(tot), "h1": h1,
           "axe": axe, "issues_per_page": pages, "pages_to_proofread": [p for p, n in pages.items() if n]}
    json.dump(res, open(os.path.join(work, "check.json"), "w"), indent=1)
    return res


if __name__ == "__main__":
    r = run(sys.argv[1])
    print(json.dumps({"floor_pass": r["floor_pass"], "failed": [k for k, v in r["floor"].items() if not v], "kept": r["kept"],
                      "axe": len(r["axe"]), "pages_with_issues": sum(1 for v in r["issues_per_page"].values() if v)}))
