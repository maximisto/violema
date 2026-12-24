"""Step 6 of the web copy: build the folder the blind reader judges.

  python kit.py WORKDIR BLIND_DIR      # writes BLIND_DIR/reader/

Same layout and wording as round one's kit (reader_kit.py), so that prompts/reader.md is used
unchanged: a picture of each judged page as the public body posted it, what a screen reader is
given for that page, the text it skips, and the label read aloud for each fillable field.
The folder holds nothing else: no HTML, no checker results, nothing about how the copy was made.
"""
from __future__ import annotations

import json
import os
import re
import shutil
import sys

import pymupdf

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
from reader_kit import sample_pages  # noqa: E402  (the same page sampling as round one)


def build(work: str, blind: str) -> dict:
    man = json.load(open(os.path.join(work, "prep", "manifest.json")))
    asm = json.load(open(os.path.join(work, "assemble.json")))
    conv = man["pages_converted"]
    kit = os.path.join(blind, "reader")
    shutil.rmtree(kit, ignore_errors=True)
    os.makedirs(kit)
    by_page = {p["page"]: p for p in asm["pages"]}
    pos = {p: i + 1 for i, p in enumerate(conv)}
    table_pages = [pos[p] for p in conv if by_page[p]["tables"]]
    figure_pages = [pos[p] for p in conv if by_page[p]["figures"]]
    form_pages = [pos[p] for p in conv if by_page[p]["fields"]]
    pages = [conv[i - 1] for i in sample_pages(len(conv), table_pages, figure_pages, form_pages)]
    doc = pymupdf.open(os.path.join(work, "source.pdf"))
    for pno in pages:
        doc[pno - 1].get_pixmap(dpi=100, alpha=False).save(os.path.join(kit, f"page{pno:03d}.png"))
        shutil.copy(os.path.join(work, "view", f"tags_p{pno:03d}.txt"), os.path.join(kit, f"tags_page{pno:03d}.txt"))
        shutil.copy(os.path.join(work, "view", f"outside_p{pno:03d}.txt"), os.path.join(kit, f"outside_tags_page{pno:03d}.txt"))
        fj = json.load(open(os.path.join(work, "view", f"fields_p{pno:03d}.json")))
        rows = [f'{f["type"]} | label read aloud: "{f["label"]}" | position x={f["x"]:.0f} y={f["y"]:.0f} (points from top-left)'
                for f in fj["fields"]]
        if rows:
            open(os.path.join(kit, f"form_fields_page{pno:03d}.txt"), "w").write("\n".join(rows) + "\n")
    info = {"pages_in_document": man["pages_in_document"], "pages_to_judge": pages, "document_title_read_aloud": asm["title"],
            "files_per_page": ["pageNNN.png (the document as posted)", "tags_pageNNN.txt (what a screen reader is given, in order)",
                               "outside_tags_pageNNN.txt (text the screen reader skips)", "form_fields_pageNNN.txt (only if the page has fields)"]}
    json.dump(info, open(os.path.join(kit, "kit.json"), "w"), indent=1)
    return info


if __name__ == "__main__":
    print(json.dumps(build(sys.argv[1], sys.argv[2])))
