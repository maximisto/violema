# Round two: an accessible web copy. Rules frozen before the test

Written on the evening of 23 December 2026 (Chicago time), before any reserve file was fetched or opened. Round one's rules are in `PROTOCOL.md` and its result in `RESULTS.md`. Nothing in those two files is changed.

## The question

Round one repaired the PDF itself and missed its mark: 1 of 20 files read correctly. Round two tries a different design once. A vision model reads each page of the PDF and writes an accessible web (HTML) copy to sit beside it.

**Pass mark: at least 16 of the 20 reserve files have no serious error from the blind reader.** The reader, its prompt, its seven kinds of serious error and its limit of six pages a file are round one's, unchanged. One run. If it misses, the idea is dropped.

## The test set

`reserve_and_practice_sets.json`, key `test`: T01 to T20, the 20 files first chosen on 23 December by title, on public bodies' own websites. None has been fetched or opened by anyone working on this. They are fetched only after this file is committed.

Round one's 20 files (R01 to R20, `test_set.json`) were the practice set for this round.

## The steps

Code is in `webcopy/`. `run2.py` runs each step for the whole set.

1. **Fetch** (`run2.py fetch`). Each URL is requested with curl from the build container, following redirects, with a browser's User-Agent, up to three times. A file counts as fetched only if it begins as a PDF.
2. **Prepare** (`prep.py`). For each page, up to page 100: a picture, two enlarged halves, the text stored in the PDF with positions, a machine reading of the picture (Tesseract), the fillable fields with numbered boxes drawn on the page, the links and the placed pictures. Sideways pages are turned upright.
3. **Write** (`prompts/writer.md`). A Sonnet agent writes one HTML fragment per page, six pages a call.
4. **Assemble and check** (`assemble.py`, `check.py`). Fragments are cleaned against a list of allowed elements and joined into one page of HTML. Machine checks compare the copy with the stored text both ways, count numbers, check tables, fields and links, and run axe-core (WCAG 2.1 A and AA) in Chromium.
5. **Proofread** (`prompts/proofreader.md`). Once. A Sonnet agent looks again at each page on which the machine checks found something definite, and corrects the page if the picture shows it is wrong. Pages with nothing flagged are not proofread.
6. **Assemble and check again.**
7. **Reader's kit** (`kit.py`). For up to six pages a file, chosen by round one's rule (`reader_kit.sample_pages`): the picture of the page as posted, what a screen reader is given for the copy, the text it skips, and the label read aloud for each fillable field.
8. **Blind reading** (`prompts/reader.md`). One Sonnet agent per file. It is given a folder that holds only the kit. It is not told how the copy was made, or that it is a web copy.
9. **Score** (`run2.py score`).

## The fixed calls

Each call is a fresh agent that gets only these words. `FOLDER` is the file's working folder, or for the reader its kit folder.

- Writer: `Read the instructions file <path>/prompts/writer.md and follow it exactly. Folder: FOLDER Pages: A to B`
- Proofreader: `First read the instructions files <path>/prompts/writer.md and <path>/prompts/proofreader.md and follow proofreader.md exactly. Folder: FOLDER Pages: A, B, C`
- Reader: `Read the instructions file <path>/prompts/reader.md and follow it exactly. Document folder: FOLDER`

`reader.md` is byte for byte the file frozen in round one (commit 47cc310). Its SHA-256 is `8dc6b9dd49b295c8a0e5b38f9d3deea87cae690c6beb82c506b838fa06b4e5ca`.

## Rules set for this round

**Page limit.** 100 pages, as in round one. A longer file is converted up to page 100, the copy says that it stops there, and the file is scored on those pages.

**A file that cannot be fetched.** No other route is tried: no scraping service, no cached copy, no search for where the file moved. A redirect to a host the container may not reach counts as not fetched. Such a file is not tested and never counts as a pass. The outcome is then:

- **Pass** if 16 or more files pass anyway.
- **Miss** if more than four tested files fail, since 16 is then out of reach.
- **Not decided** otherwise. Max chooses between counting the missing files as failures and supplying them himself for the same frozen run.

**Fillable forms.** Each fillable field of the PDF becomes one HTML control with a label that says what is entered in it. A filled-in value is kept as the control's value and a ticked box stays ticked. Printed blanks that are not fillable fields are written as `[blank]`, and printed tick boxes as `[ ]` or `[x]`. The kit lists each field with its label and its position on the page, as round one's did.

**No repair by hand.** After the freeze no code, prompt, page, copy, kit or verdict is edited by hand. A file on which the code crashes, or which ends with a page unwritten, fails.

**A call that does not finish.** An agent call that ends without writing all its pages or its verdict (a usage limit, a time-out, a fault in the agent runner) is issued once more with the same words. If the output is still missing, the file fails. Every repeated call is listed in the results.

**Tools.** The prompts tell each agent to use only Read and Write. The runner cannot enforce that, and in practice agents sometimes listed a folder with a shell command before reading the rule. Any departure an agent reports is listed in the results.

## The reader's kit

The same files and layout as round one: `kit.json`, `pageNNN.png`, `tags_pageNNN.txt`, `outside_tags_pageNNN.txt`, `form_fields_pageNNN.txt`. The HTML copy is shown in round one's tag notation: headings as `<H1>` to `<H6>`, paragraphs `<P>`, lists `<L>`, `<LI>`, `<Lbl>`, `<LBody>`, tables `<Table>`, `<TR>`, `<TH>`, `<TD>`, pictures `<Figure alt="...">`, links `<Link>`, controls `<Form label="...">`.

Two differences from round one's kit, both in what the reader is shown, not in how it judges:

- Each `<TD>` carries `Headers="..."`: the header cells a browser associates with it, worked out from the HTML table by the standard rule. Round one's PDFs had no such association to show.
- Long text is not cut at 700 characters.

## What is counted

**Main measure, the only one that decides:** files with no serious error from the blind reader on the judged pages, out of 20. A file with an unwritten page fails.

**Also reported, and decides nothing:**

- **Machine floor.** Every page written; a title; one `<h1>`; no axe-core violation; at least 98% of the stored text kept; at least 99% of printed numbers kept; every fillable field one control with its own label; every link kept; every table with header cells and even rows.
- **Second reading.** An Opus agent reads the same kits with the same prompt. It is there to show how far the result depends on one lenient or strict reader.
- Files that pass both the reader and the floor.

## Practice record

On round one's 20 files, with the Sonnet reader and the same prompt:

- All 20 had no serious error. Round one's converter had 1 of 20 on the same files.
- An earlier wording of one table rule cost one file a serious error (a band heading inside a table was read with every later row). The rule was changed and the file reread clean.
- Four long files (13, 37, 39 and 32 pages) were first written for pages 1 to 6 only. Two of them, the 37-page and 32-page files, were then written in full, proofread and reread: no serious error. The other two were never written past page 6.
- Five files were written under an earlier wording of the writer's rules and were not written again.
- An Opus reader read ten of the kits: no serious error in any.
- The proofreader changed nine pages in five files. The files whose changed pages are among those judged were reread: no serious error.
- Machine floor on the files written in full: 17 of 18 pass. The one failure is a false alarm (a font whose stored characters are scrambled, so the stored text does not match what is printed).

## Limits, known before the run

- The writer, the proofreader and the reader are the same model family, and the reader is the same model as the writer. Agreement between them is weaker evidence than a person's reading. No person and no screen reader has checked any copy.
- The practice score is flattering: the rules were tuned on those 20 files, and the reader found 138 serious errors in them in round one, so they are the faults the rules were written against.
- One reading per file, of at most six pages.
- The tag view is this project's rendering of the HTML, including the header association. A real screen reader may behave differently. axe-core is the only check made on the HTML itself.
- The practice set sat on Amazon and Google storage and leaned to school districts. The reserve set is on bodies' own sites and may hold kinds of document the practice set did not.
- The machine checks produce false alarms on scrambled fonts and on spreadsheet printouts. They only choose which pages are proofread.
