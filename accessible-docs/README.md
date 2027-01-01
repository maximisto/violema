# Accessible documents converter (prototype)

A test bench for one business idea: making the PDFs that public bodies post meet the accessibility rules (WCAG 2.1 AA, PDF/UA) without redoing them by hand. Nothing here is deployed, sold or published. Max chose this idea for testing on 23 December 2026; the research behind it is in the vault note `Claude/Inbox/2026-12-22 Violema - A Business That Can Scale.md`.

## What it does

`convert.py` keeps every page as it is and adds what a screen reader needs:

1. Recognises the text of scanned pages (OCRmyPDF, Tesseract).
2. Tags headings, paragraphs, lists, tables and pictures (opendataloader-pdf 2.5.25, run through the pdf_a11y pipeline; both Apache 2.0).
3. Repairs what the tagger leaves: fonts that are not embedded (`fonts.py`), links without a description, tables that run over a page, grids of labels wrongly tagged as tables, page scans left as pictures.
4. Cuts out each picture and waits for a vision model to describe it or call it decorative. It never keeps a placeholder.
5. Checks the result with veraPDF and with its own checks that nothing was lost (`checks.py`).

```
python convert.py tag   SOURCE.pdf OUTDIR
# a vision model reads OUTDIR/needs.json and writes OUTDIR/answers.json (see prompts/describer.md)
python convert.py final OUTDIR OUTDIR/answers.json
python checks.py SOURCE.pdf OUTDIR
```

## What it needs

Python 3.11 or later with `requirements.txt`, Java 11 or later, Tesseract, veraPDF 1.30.4 (path in the `VERAPDF` variable), and the URW base35, Liberation, Carlito and Caladea fonts.

## The test

`PROTOCOL.md` holds the rules, frozen before any test file was opened. `run_test.py` runs a set and scores it. Results are not kept in this repository.

## What is not ours

The tagging engine and most repairs to its output are open source and free to anyone. This folder adds the font repair, the picture step, the table repairs, the checks and the test.
