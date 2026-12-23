"""Dump a tagged PDF the way a screen reader meets it: tags in reading order with their text."""
from __future__ import annotations
import sys, json, collections, warnings, logging
warnings.filterwarnings("ignore")
logging.getLogger("pdfminer").setLevel(logging.ERROR)
import pdfplumber


def _mcid_text(pdf):
    """(page number, mcid) -> text, built from the characters pdfplumber attributes to each marked-content id."""
    out = collections.defaultdict(list)
    for page in pdf.pages:
        for ch in page.chars:
            m = ch.get("mcid")
            if m is not None:
                out[(page.page_number, m)].append(ch)
    text = {}
    for key, chars in out.items():
        s, prev = [], None
        for c in chars:
            if prev is not None:
                gap = c["x0"] - prev["x1"]
                if abs(c["top"] - prev["top"]) > 3 or gap > max(1.0, 0.25 * c.get("size", 10)):
                    s.append(" ")
            s.append(c["text"]); prev = c
        text[key] = "".join(s)
    return text


def dump(path: str, max_chars: int = 0):
    lines, stats = [], collections.Counter()
    with pdfplumber.open(path) as pdf:
        text = _mcid_text(pdf)
        tagged_keys = set()
        try:
            tree = pdf.structure_tree
        except Exception as e:
            return [f"(no readable structure tree: {e})"], stats, 0, 0

        def walk(node, depth, page_hint=None):
            typ = node.get("type", "?")
            stats[typ] += 1
            pg = node.get("page_number", page_hint)
            own = []
            for m in node.get("mcids", []) or []:
                key = (pg, m)
                tagged_keys.add(key)
                own.append(text.get(key, ""))
            extra = ""
            alt = node.get("alt_text") or node.get("alt")
            if alt:
                extra += f' alt="{alt}"'
            if node.get("actual_text"):
                extra += f' actual="{node["actual_text"]}"'
            attr = node.get("attributes") or {}
            for k in ("Scope", "RowSpan", "ColSpan", "ListNumbering"):
                if k in attr:
                    extra += f" {k}={attr[k]}"
            body = " ".join(t for t in own if t).strip()
            if max_chars and len(body) > max_chars:
                body = body[:max_chars] + "…"
            if alt and typ == "Figure" and body:
                body = f"[text inside the figure, replaced by the description when read aloud: {body}]"
            lines.append(f'{"  " * depth}<{typ}{extra}> p{pg if pg else "-"} {body}'.rstrip())
            for ch in node.get("children", []) or []:
                walk(ch, depth + 1, pg)

        for root in tree:
            walk(root, 0)
        all_chars = sum(len(v) for v in text.values())
        tagged_chars = sum(len(text[k]) for k in tagged_keys if k in text)
    return lines, stats, tagged_chars, all_chars


if __name__ == "__main__":
    lines, stats, tagged, allc = dump(sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 0)
    print("\n".join(lines))
    print("\n# tag counts:", dict(stats), file=sys.stderr)
