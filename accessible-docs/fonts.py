"""Font repairs that PDF/UA needs and that taggers leave alone.

1. Embed a metric-compatible font program where a simple font is not embedded
   (Type 1 -> URW base35, TrueType -> Liberation, Carlito or Caladea).
2. Drop CIDSet and CharSet entries, which PDF/UA only allows when complete.

Everything is done in place with pikepdf, so tags, links and form fields stay.
"""
from __future__ import annotations

import glob
import io
import os
import re

import pikepdf
from pikepdf import Array, Dictionary, Name, Stream

URW_DIR = "/usr/share/fonts/type1/urw-base35"
TTF_DIRS = ["/usr/share/fonts/truetype/liberation2", "/usr/share/fonts/truetype/liberation",
            "/usr/share/fonts/truetype/crosextra"]

# family -> (regular, bold, italic, bolditalic)
URW = {
    "sans": ("NimbusSans-Regular", "NimbusSans-Bold", "NimbusSans-Italic", "NimbusSans-BoldItalic"),
    "sansnarrow": ("NimbusSansNarrow-Regular", "NimbusSansNarrow-Bold", "NimbusSansNarrow-Oblique",
                   "NimbusSansNarrow-BoldOblique"),
    "serif": ("NimbusRoman-Regular", "NimbusRoman-Bold", "NimbusRoman-Italic", "NimbusRoman-BoldItalic"),
    "mono": ("NimbusMonoPS-Regular", "NimbusMonoPS-Bold", "NimbusMonoPS-Italic", "NimbusMonoPS-BoldItalic"),
    "symbol": ("StandardSymbolsPS",) * 4,
    "dingbats": ("D050000L",) * 4,
}
TTF = {
    "sans": ("LiberationSans-Regular", "LiberationSans-Bold", "LiberationSans-Italic", "LiberationSans-BoldItalic"),
    "serif": ("LiberationSerif-Regular", "LiberationSerif-Bold", "LiberationSerif-Italic",
              "LiberationSerif-BoldItalic"),
    "mono": ("LiberationMono-Regular", "LiberationMono-Bold", "LiberationMono-Italic", "LiberationMono-BoldItalic"),
    "carlito": ("Carlito-Regular", "Carlito-Bold", "Carlito-Italic", "Carlito-BoldItalic"),
    "caladea": ("Caladea-Regular", "Caladea-Bold", "Caladea-Italic", "Caladea-BoldItalic"),
}


def _find_ttf(name: str) -> str | None:
    for d in TTF_DIRS:
        p = os.path.join(d, name + ".ttf")
        if os.path.exists(p):
            return p
    hits = glob.glob(f"/usr/share/fonts/**/{name}.ttf", recursive=True)
    return hits[0] if hits else None


def classify(basefont: str, flags: int = 0, stemv: float = 0.0):
    """Return (family, style index, metric_compatible)."""
    n = re.sub(r"^[A-Z]{6}\+", "", basefont)
    n = re.sub(r"[^a-z0-9]", "", n.lower())
    bold = any(k in n for k in ("bold", "black", "heavy", "demi")) or n.endswith("bd") or stemv >= 130
    italic = any(k in n for k in ("italic", "oblique")) or n.endswith("it") or bool(flags & 64)
    style = (1 if bold else 0) + (2 if italic else 0)
    if "zapfdingbats" in n or n in ("zadb", "dingbats") or "itczapfdingbats" in n:
        return "dingbats", 0, True
    if n.startswith("symbol"):
        return "symbol", 0, True
    if "arialnarrow" in n or "helveticanarrow" in n:
        return "sansnarrow", style, True
    if "arial" in n or "helvetica" in n or n in ("helv", "hebo", "heob", "hebo"):
        return "sans", style, True
    if "timesnewroman" in n or n.startswith("times") or n in ("tiro", "tibo", "tiit", "tibi"):
        return "serif", style, True
    if "courier" in n or n in ("cour", "cobo", "coob"):
        return "mono", style, True
    if "calibri" in n:
        return "carlito", style, True
    if "cambria" in n:
        return "caladea", style, True
    if flags & 1:
        return "mono", style, False
    if flags & 2 or any(k in n for k in ("garamond", "georgia", "bookantiqua", "palatino", "century", "roman")):
        return "serif", style, False
    return "sans", style, False


# ---------------------------------------------------------------- Type 1 (URW)
def _read_type1(path: str):
    """Return (data, len1, len2, len3) for a PFB or PFA file."""
    raw = open(path, "rb").read()
    if raw[:1] == b"\x80":
        segs, i = [], 0
        while i < len(raw) and raw[i] == 0x80:
            kind = raw[i + 1]
            if kind == 3:
                break
            ln = int.from_bytes(raw[i + 2:i + 6], "little")
            segs.append((kind, raw[i + 6:i + 6 + ln]))
            i += 6 + ln
        clear = b"".join(s for k, s in segs[:1])
        binary = b"".join(s for k, s in segs[1:] if k == 2)
        trailer = b"".join(s for k, s in segs[1:] if k == 1)
        return clear + binary + trailer, len(clear), len(binary), len(trailer)
    # No segment headers: clear text, then the encrypted part (hex or raw binary), then the zeros trailer.
    m = re.search(rb"currentfile\s+eexec(\r\n|\r|\n| )", raw)
    if not m:
        raise ValueError("not a Type 1 font: " + path)
    clear = raw[:m.end()]
    rest = raw[m.end():]
    zs = list(re.finditer(rb"(0{64}\s+){8}", rest))
    cut = zs[-1].start() if zs else len(rest)
    body, trailer = rest[:cut], rest[cut:]
    if re.fullmatch(rb"[0-9A-Fa-f\s]+", body[:64]):
        body = bytes.fromhex(re.sub(rb"\s+", b"", body).decode("ascii"))
    return clear + body + trailer, len(clear), len(body), len(trailer)


def _read_afm(path: str):
    info = {"widths": {}, "builtin": {}, "bbox": [0, -250, 1000, 900], "italic": 0.0,
            "ascender": 750, "descender": -250, "capheight": 700, "fontname": ""}
    for line in open(path, encoding="latin-1"):
        if line.startswith("FontName"):
            info["fontname"] = line.split()[1]
        elif line.startswith("FontBBox"):
            info["bbox"] = [int(float(x)) for x in line.split()[1:5]]
        elif line.startswith("ItalicAngle"):
            info["italic"] = float(line.split()[1])
        elif line.startswith("Ascender"):
            info["ascender"] = int(float(line.split()[1]))
        elif line.startswith("Descender"):
            info["descender"] = int(float(line.split()[1]))
        elif line.startswith("CapHeight"):
            info["capheight"] = int(float(line.split()[1]))
        elif line.startswith("C "):
            parts = dict(p.strip().split(" ", 1) for p in line.split(";") if " " in p.strip())
            code, wx, name = int(parts.get("C", "-1")), float(parts.get("WX", "0")), parts.get("N", "").strip()
            if name:
                info["widths"][name] = wx
                if code >= 0:
                    info["builtin"][code] = name
    return info


def _winansi_names():
    from fontTools.agl import UV2AGL
    names = {}
    for code in range(32, 256):
        try:
            ch = bytes([code]).decode("cp1252")
        except UnicodeDecodeError:
            continue
        nm = UV2AGL.get(ord(ch))
        if nm:
            names[code] = nm[0] if isinstance(nm, (list, tuple)) else nm
    names[0x27] = "quotesingle"; names[0x60] = "grave"; names[0xA0] = "space"; names[0xAD] = "hyphen"
    return names


def _macroman_names():
    from fontTools.agl import UV2AGL
    names = {}
    for code in range(32, 256):
        try:
            ch = bytes([code]).decode("mac_roman")
        except UnicodeDecodeError:
            continue
        nm = UV2AGL.get(ord(ch))
        if nm:
            names[code] = nm[0] if isinstance(nm, (list, tuple)) else nm
    return names


def _effective_names(font: Dictionary, builtin: dict[int, str]) -> dict[int, str]:
    """Code -> glyph name for a simple font, following the PDF encoding rules."""
    enc = font.get("/Encoding")
    names = dict(builtin)
    diffs = None
    if isinstance(enc, Name):
        if enc == Name.WinAnsiEncoding:
            names = _winansi_names()
        elif enc == Name.MacRomanEncoding:
            names = _macroman_names()
    elif isinstance(enc, Dictionary):
        base = enc.get("/BaseEncoding")
        if base == Name.WinAnsiEncoding:
            names = _winansi_names()
        elif base == Name.MacRomanEncoding:
            names = _macroman_names()
        diffs = enc.get("/Differences")
    if diffs is not None:
        code = 0
        for item in diffs:
            if isinstance(item, Name):
                names[code] = str(item)[1:]
                code += 1
            else:
                code = int(item)
    return names


def _embed_type1(pdf: pikepdf.Pdf, font: Dictionary, family: str, style: int) -> str:
    fam = family if family in URW else "sans"
    stem = URW[fam][style]
    t1 = os.path.join(URW_DIR, stem + ".t1")
    afm = _read_afm(os.path.join(URW_DIR, stem + ".afm"))
    data, l1, l2, l3 = _read_type1(t1)
    ff = Stream(pdf, data)
    ff["/Length1"], ff["/Length2"], ff["/Length3"] = l1, l2, l3
    symbolic = fam in ("symbol", "dingbats")
    if symbolic and isinstance(font.get("/Encoding"), Name):
        # A Latin encoding on a symbol font points every code at a glyph the font does not have.
        del font["/Encoding"]
    names = _effective_names(font, afm["builtin"])
    widths = [int(round(afm["widths"].get(names.get(c, ""), 0))) for c in range(256)]
    flags = (4 if symbolic else 32) | (1 if fam == "mono" else 0) | (2 if fam == "serif" else 0) | (64 if style & 2 else 0)
    old = font.get("/FontDescriptor")
    basefont = font.get("/BaseFont", Name("/" + afm["fontname"]))
    desc = Dictionary(
        Type=Name.FontDescriptor, FontName=basefont, Flags=flags,
        FontBBox=Array(afm["bbox"]), ItalicAngle=afm["italic"], Ascent=afm["ascender"],
        Descent=afm["descender"], CapHeight=afm["capheight"], StemV=140 if style & 1 else 80,
        FontFile=ff)
    if isinstance(old, Dictionary) and "/MissingWidth" in old:
        desc["/MissingWidth"] = old["/MissingWidth"]
    font["/FontDescriptor"] = pdf.make_indirect(desc)
    font["/Subtype"] = Name.Type1
    font["/FirstChar"], font["/LastChar"] = 0, 255
    font["/Widths"] = Array(widths)
    if fam == "dingbats":
        font["/ToUnicode"] = _dingbats_tounicode(pdf, names)
    return stem


def _dingbats_tounicode(pdf: pikepdf.Pdf, names: dict[int, str]) -> Stream:
    from fontTools.ttLib import TTFont
    otf = glob.glob("/usr/share/fonts/opentype/urw-base35/D050000L.otf")
    rev = {}
    if otf:
        cmap = TTFont(otf[0], lazy=True).getBestCmap()
        rev = {g: u for u, g in cmap.items()}
    lines = []
    for code, nm in sorted(names.items()):
        u = rev.get(nm)
        if u and 0 <= code < 256:
            lines.append(f"<{code:02X}> <{u:04X}>")
    body = ["/CIDInit /ProcSet findresource begin", "12 dict begin", "begincmap",
            "/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def",
            "/CMapName /Adobe-Identity-UCS def", "/CMapType 2 def",
            "1 begincodespacerange", "<00> <FF>", "endcodespacerange"]
    for i in range(0, len(lines), 100):
        chunk = lines[i:i + 100]
        body += [f"{len(chunk)} beginbfchar", *chunk, "endbfchar"]
    body += ["endcmap", "CMapName currentdict /CMap defineresource pop", "end", "end"]
    return Stream(pdf, "\n".join(body).encode("ascii"))


# ------------------------------------------------------------------- TrueType
_SUBSET_CACHE: dict[str, tuple[bytes, dict]] = {}


def _subset_ttf(path: str):
    """Return (ttf bytes, metrics) limited to Latin text, keeping the Unicode cmap."""
    if path in _SUBSET_CACHE:
        return _SUBSET_CACHE[path]
    from fontTools import subset
    from fontTools.ttLib import TTFont
    opts = subset.Options()
    opts.layout_features = []
    opts.name_IDs = [1, 2, 3, 4, 6]
    opts.notdef_outline = True
    opts.glyph_names = False
    opts.hinting = False
    opts.legacy_cmap = True
    opts.symbol_cmap = False
    font = TTFont(path)
    unicodes = set(range(0x20, 0x180)) | set(range(0x2010, 0x2045)) | {
        0x192, 0x2C6, 0x2C7, 0x2D8, 0x2D9, 0x2DA, 0x2DB, 0x2DC, 0x2DD, 0x20AC, 0x2122, 0x2212, 0x2215,
        0x2219, 0x25CF, 0x25A0, 0x25AA, 0x2022, 0x2026, 0xFB01, 0xFB02, 0x3A9, 0x3C0, 0x2202, 0x2206,
        0x220F, 0x2211, 0x221A, 0x221E, 0x222B, 0x2248, 0x2260, 0x2264, 0x2265, 0x25CA, 0xF8FF}
    sub = subset.Subsetter(opts)
    sub.populate(unicodes=unicodes)
    sub.subset(font)
    buf = io.BytesIO()
    font.save(buf)
    upm = font["head"].unitsPerEm
    k = 1000.0 / upm
    cmap = font.getBestCmap()
    hmtx = font["hmtx"]
    os2 = font["OS/2"] if "OS/2" in font else None
    metrics = {
        "bbox": [int(font["head"].xMin * k), int(font["head"].yMin * k), int(font["head"].xMax * k),
                 int(font["head"].yMax * k)],
        "ascent": int(font["hhea"].ascent * k), "descent": int(font["hhea"].descent * k),
        "capheight": int((getattr(os2, "sCapHeight", 0) or font["hhea"].ascent * 0.7) * k),
        "italic": float(font["post"].italicAngle),
        "uni_width": {u: hmtx[g][0] * k for u, g in cmap.items()},
    }
    _SUBSET_CACHE[path] = (buf.getvalue(), metrics)
    return _SUBSET_CACHE[path]


def _names_to_unicode(names: dict[int, str]) -> dict[int, int]:
    from fontTools.agl import toUnicode
    out = {}
    for code, nm in names.items():
        try:
            u = toUnicode(nm)
        except Exception:
            u = ""
        if len(u) == 1:
            out[code] = ord(u)
    return out


def _embed_truetype(pdf: pikepdf.Pdf, font: Dictionary, family: str, style: int, exact: bool) -> str | None:
    fam = family if family in TTF else {"sansnarrow": "sans"}.get(family, "sans")
    stem = TTF[fam][style]
    path = _find_ttf(stem)
    if not path:
        return None
    data, m = _subset_ttf(path)
    ff = Stream(pdf, data)
    ff["/Length1"] = len(data)
    enc = font.get("/Encoding")
    has_std_enc = (isinstance(enc, Name) and enc in (Name.WinAnsiEncoding, Name.MacRomanEncoding)) or (
        isinstance(enc, Dictionary) and enc.get("/BaseEncoding") in (Name.WinAnsiEncoding, Name.MacRomanEncoding))
    if not has_std_enc:
        if isinstance(enc, Dictionary):
            enc["/BaseEncoding"] = Name.WinAnsiEncoding
        else:
            font["/Encoding"] = Name.WinAnsiEncoding
    desc = font.get("/FontDescriptor")
    if not isinstance(desc, Dictionary):
        desc = pdf.make_indirect(Dictionary(Type=Name.FontDescriptor,
                                            FontName=font.get("/BaseFont", Name("/" + stem)), StemV=80))
        font["/FontDescriptor"] = desc
    flags = int(desc.get("/Flags", 32))
    flags = (flags | 32) & ~4
    desc["/Flags"] = flags
    desc["/FontBBox"] = Array(m["bbox"])
    desc["/Ascent"], desc["/Descent"], desc["/CapHeight"] = m["ascent"], m["descent"], m["capheight"]
    desc["/ItalicAngle"] = m["italic"]
    if "/StemV" not in desc:
        desc["/StemV"] = 140 if style & 1 else 80
    desc["/FontFile2"] = ff
    font["/Subtype"] = Name.TrueType
    have_widths = "/Widths" in font and "/FirstChar" in font
    if not exact or not have_widths:
        names = _effective_names(font, _winansi_names())
        cu = _names_to_unicode(names)
        font["/FirstChar"], font["/LastChar"] = 0, 255
        font["/Widths"] = Array([int(round(m["uni_width"].get(cu.get(c, -1), 0))) for c in range(256)])
    else:
        # Metric-compatible: keep the file's widths, but correct any that disagree with the program.
        names = _effective_names(font, _winansi_names())
        cu = _names_to_unicode(names)
        first = int(font["/FirstChar"])
        ws = list(font["/Widths"])
        changed = False
        for i, w in enumerate(ws):
            real = m["uni_width"].get(cu.get(first + i, -1))
            if real is not None and abs(float(w) - real) > 1.0:
                ws[i] = int(round(real)); changed = True
        if changed:
            font["/Widths"] = Array(ws)
    return stem


# ------------------------------------------------------------------- entry
def _is_embedded(desc) -> bool:
    return isinstance(desc, Dictionary) and any(k in desc for k in ("/FontFile", "/FontFile2", "/FontFile3"))


def repair_fonts(pdf: pikepdf.Pdf) -> dict:
    """Embed missing simple fonts and drop CIDSet/CharSet. Returns what was done."""
    done = {"embedded": [], "unsupported": [], "cidset_removed": 0, "charset_removed": 0, "inexact": []}
    for obj in pdf.objects:
        if not isinstance(obj, Dictionary):
            continue
        typ = obj.get("/Type")
        if typ == Name.FontDescriptor:
            if "/CIDSet" in obj:
                del obj["/CIDSet"]; done["cidset_removed"] += 1
            if "/CharSet" in obj:
                del obj["/CharSet"]; done["charset_removed"] += 1
            continue
        sub = obj.get("/Subtype")
        if typ != Name.Font and not (sub in (Name.Type1, Name.TrueType, Name.MMType1) and "/BaseFont" in obj):
            continue
        base = str(obj.get("/BaseFont", "/Unknown"))[1:]
        if sub in (Name.Type1, Name.MMType1, Name.TrueType):
            desc = obj.get("/FontDescriptor")
            if _is_embedded(desc):
                continue
            flags = int(desc.get("/Flags", 0)) if isinstance(desc, Dictionary) else 0
            stemv = float(desc.get("/StemV", 0)) if isinstance(desc, Dictionary) else 0.0
            family, style, exact = classify(base, flags, stemv)
            try:
                if sub == Name.TrueType and family not in ("symbol", "dingbats"):
                    used = _embed_truetype(pdf, obj, family, style, exact)
                else:
                    used = _embed_type1(pdf, obj, family, style)
            except Exception as e:  # keep going; the checker will report what is left
                used = None
                done["unsupported"].append(f"{base}: {type(e).__name__} {e}"[:120])
            if used:
                done["embedded"].append(f"{base} -> {used}")
                if not exact:
                    done["inexact"].append(base)
        elif sub == Name.Type0:
            try:
                d0 = obj["/DescendantFonts"][0]
                if not _is_embedded(d0.get("/FontDescriptor")):
                    done["unsupported"].append(f"{base}: composite font not embedded")
            except Exception:
                pass
    return done


if __name__ == "__main__":
    import sys
    with pikepdf.open(sys.argv[1]) as pdf:
        print(repair_fonts(pdf))
        pdf.save(sys.argv[2])
