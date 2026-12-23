# Stage 1 test: rules frozen before any test file was opened

Frozen 23 December 2026. The commit that adds this file is the freeze. Nothing in this folder changes between that commit and the scored run.

## The question

Can a converter that one person builds from free parts make real public PDFs accessible, in place, with no repair by hand?

## The files

- **Test set** (`test_set.json`): 20 PDFs from 20 Illinois local public bodies, chosen by a search agent from titles and addresses only. Nobody opened a file to see how hard it was. The grid aimed for five kinds of body and four kinds of document (agenda or minutes, number tables, a form, an illustrated or signed document). The build environment can only reach files hosted on Amazon S3 or Google Cloud Storage, so the set leans to school districts and small municipalities: 9 school districts, 7 municipalities, 2 park districts, 1 county, 1 township. Eight cells were filled by another kind of body.
- **Reserve set** (`reserve_and_practice_sets.json`, `test`): the 20 first chosen, on the bodies' own websites, which the build environment cannot reach. They stay unopened for a second run.
- **Practice set**: 7 public PDFs from other states plus two made from them (a fake scan, a form with fields added). The converter was built on these and only these.

A file is dropped, and not counted, only if it cannot be downloaded as a PDF or has more than 100 pages. The run counts if at least 16 files are tested.

## The run

One command per step, the same settings for every file, no file edited by hand and no setting changed per file.

1. `run_test.py fetch`, then `run_test.py tag`: OCR where a page is a scan, tag, repair fonts, links and tables, cut out each picture.
2. The vision step: a Sonnet agent follows `prompts/describer.md` once per file and writes the title and the picture descriptions. It sees the pictures and page images, not the checker's results.
3. `run_test.py finish`: apply the answers, run veraPDF, run the machine checks, build the reader kits.
4. The blind reading: a separate Sonnet agent follows `prompts/reader.md`. It sees the page as posted and what the tags say, for up to 6 pages a file (page 1, the first page with a table, a picture and a form field, then evenly spaced pages). It is not told how the tags were made and does not see the checker's results.
5. `run_test.py score`.

## What counts as a pass for one file

- **Machine checker:** veraPDF 1.30.4, PDF/UA-1 profile, no failed rule; and no picture left with a placeholder or empty description.
- **Nothing lost:** same number of pages; no page looks different (worst page under 8 on a 0 to 255 scale at 72 dpi); at least 95% of the source's letters and digits can be reached through the tags (running headers and page numbers are left out on purpose); every form field kept and labelled; every link kept.
- **Blind reader:** no serious error on the judged pages. The seven kinds of serious error are defined in `prompts/reader.md`.

A crash counts as a fail.

## The two numbers reported

- **The gate Max was given on 22 December:** at least 16 of 20 pass the free checker with no repair by hand. This is the machine checker line above.
- **The strict count:** files that pass all three lines. Practice showed that the checker alone is easy to pass with free tools while a reader still finds faults, so the strict count is the one that says whether a document is fit to hand to a public body.

## Known limits, stated before the run

- PAC, the other free checker, runs only on Windows and was not run.
- The reader and the describer are AI models, one reading each. Nobody with a screen reader has checked a file.
- The reader judges at most 6 pages of a file.
- The practice run: 9 of 9 files passed the machine checker; a blind reader found a serious error in 8 of 9 (mostly tables without borders and side-by-side blocks read in the wrong order). Two table repairs were added after that reading and were not reread.
