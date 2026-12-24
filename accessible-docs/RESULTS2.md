# Round two result: the web copy passes its mark

Run on the evening of 23 December 2026 (Chicago time), once, under `PROTOCOL2.md` (commit 2415494) and `PROTOCOL2-AMENDMENT1.md` (commit b091645).

## The result

**The blind reader found no serious error in any of the 18 reserve files that could be tested. The pass mark was 16 of 20.**

| | As frozen | As amended |
| --- | --- | --- |
| Files fetched and tested | 16 | 18 |
| No serious error from the blind reader | 16 | 18 |
| Not tested (could not be fetched) | 4 | 2 |
| Outcome by the frozen rule | Pass | Pass |

The two outcomes agree, so nothing is left for Max to settle between them.

Round one, on a different set of 20 files and with the same reader, had 1 file of 20 with no serious error.

## What the pass rests on, and what it does not show

The decision rests on one reading per file by a Sonnet agent, of up to six pages a file: 81 pages in all, out of 203 converted. The writer is the same model. That is the weakest point of this test, and three things were done about it:

- **A second reading.** An Opus agent read the same kits with the same prompt. It also found no serious error in any of the 18 files. It recorded 104 minor issues to the first reader's 77.
- **A count of numbers.** For every converted page, the numbers of four or more digits that both the PDF's stored text and a separate machine reading of the page picture contain were looked for in the copy. There are 7,395. All are in the copy apart from 17, which are the axis labels of one chart whose values the copy gives in its description.
- **The reader is able to fail a file.** With the same prompt it recorded 138 serious errors in 19 of round one's 20 files.

What this does not show:

- No person and no screen reader has checked any copy. "No serious error from an AI reader" is not a claim of conformance with WCAG or with the federal rule.
- **Forms are thinly tested.** The two files that could not be fetched are both forms, and one of them is the only file in the set titled as fillable. Fillable fields were tested in two files (36 and 88 fields). Forms were round one's worst kind.
- The tag view shown to the reader is this project's rendering of the HTML. A real screen reader may read a table or a form differently.
- 122 pages were converted and never judged by a reader.

## File by file

| File | Public body | Kind | Pages | Judged | Blind reader | Second reader | Machine floor |
| --- | --- | --- | --- | --- | --- | --- | --- |
| T01 | Village of Sugar Grove | agenda or minutes | 10 | 6 | 0 serious, 2 minor | 0 serious, 2 minor | pass |
| T02 | Village of Downers Grove | number tables | 55 | 6 | 0 serious, 7 minor | 0 serious, 9 minor | pass |
| T03 | Village of Campton Hills | form or application | not fetched | | | | |
| T04 | Village of Lena | illustrated document | 4 | 4 | 0 serious, 5 minor | 0 serious, 7 minor | pass |
| T05 | Clinton County | agenda or minutes | 5 | 5 | 0 serious, 6 minor | 0 serious, 7 minor | pass |
| T06 | Montgomery County | number tables | 44 | 6 | 0 serious, 9 minor | 0 serious, 9 minor | fail |
| T07 | Cook County | form or application | 1 | 1 | 0 serious, 2 minor | 0 serious, 3 minor | pass |
| T08 | Ford County | signed resolution | 3 | 3 | 0 serious, 3 minor | 0 serious, 3 minor | fail |
| T09 | Maine Township High School District 207 | agenda or minutes | 12 | 6 | 0 serious, 3 minor | 0 serious, 7 minor | pass |
| T10 | Robinson Community Unit School District 2 | number tables | 1 | 1 | 0 serious, 3 minor | 0 serious, 3 minor | pass |
| T11 | Chicago Public Schools | form or application | 1 | 1 | 0 serious, 3 minor | 0 serious, 4 minor | pass |
| T12 | Community Consolidated School District 46 | illustrated document | 15 | 6 | 0 serious, 8 minor | 0 serious, 5 minor | fail |
| T13 | Peoria Park District | agenda or minutes | 9 | 6 | 0 serious, 2 minor | 0 serious, 3 minor | pass |
| T14 | Elmhurst Park District | number tables | 8 | 6 | 0 serious, 2 minor | 0 serious, 9 minor | pass |
| T15 | Arlington Heights Park District | form or application | not fetched | | | | |
| T16 | Lisle Park District | signed resolution | 7 | 6 | 0 serious, 3 minor | 0 serious, 4 minor | pass |
| T17 | Fremont Public Library District | agenda or minutes | 2 | 2 | 0 serious, 2 minor | 0 serious, 4 minor | pass |
| T18 | Rock Island Township | number tables | 14 | 6 | 0 serious, 6 minor | 0 serious, 6 minor | fail |
| T19 | Four Rivers Sanitation Authority | form or application | 4 | 4 | 0 serious, 3 minor | 0 serious, 9 minor | fail |
| T20 | Lisle Library District | illustrated document | 8 | 6 | 0 serious, 8 minor | 0 serious, 10 minor | fail |

## The machine floor did not work as a measure

12 of 18 files pass it, and 12 pass both it and the reader. This number should not be quoted. The six failures were looked at by hand after scoring and each is a false alarm in the checks, not a fault in the copy:

- **T06 and T08.** The PDF is a scan whose stored text is a poor machine reading ("Intergovemmental", "offrcials", "From 511/2026 Through 5131/2026"). The copy follows what is printed, so it differs from the stored text.
- **T12 and T18.** Text stored in the file is not printed on the page: a stale date on four pages of T12, and a block of figures on page 2 of T18. The copy leaves it out, as a sighted reader would not see it.
- **T19.** A ZIP code stored as "61109 -2053" is "61109-2053" in the copy.
- **T20.** A date printed with wide letter spacing in the masthead, which the check reads as three separate numbers.

axe-core found no WCAG 2.1 A or AA violation in any of the 18 copies. That check held up.

## What the run did

- **Fetch.** The frozen step fetched 16 files. Two URLs (T02, T10) hold a space that curl refuses, and two connections (T03, T15) broke on every try. Amendment 1, written and committed before any file was opened, allowed one more attempt at the same URLs: T02 and T10 came down, T03 and T15 did not. Nothing else was tried.
- **Writer.** 203 pages in 44 calls. Every page was written. No call was repeated.
- **Machine checks.** 68 pages in 10 files were flagged, 42 of them in T06. All 68 went to the proofreader in 16 calls.
- **Proofreader.** Changed 11 of the 68 pages. T02: a printed blank row restored in two tables. T06: the "continued from" caption added on five pages. T12: a page title made a heading on two pages. T20: a group of icons moved to the item it belongs to, and the words on a book cover added to its description. T19: on page 4 of a permit form, eight fields in a second block had the same labels as the first block ("Address:", "City:"), and each now says which block it is in. That last one would have been a wrong form label, and the machine checks had flagged the page for another reason.
- **Blind reader.** 18 calls, one per file, 81 pages. No call was repeated.
- **Second reader.** 18 calls on the same kits.
- No crash, no file without output, nothing edited by hand.

Agents that reported using a tool other than Read and Write (a shell command to list a folder or print the instructions before they had read the rule, unless noted): ten writer calls (T02 three, T06 two, T09, T12 two, T14 two), eight proofreader calls (T02, which also used Edit for its two corrections, T04, T06 three, T08, T12, T16), one reader call (T04) and five second-reader calls (T01, T05, T09, T13, T18). None changed a file it should not have.

## Where the files are

`/mnt/project-files/violema-lab/accessible-docs/round2/` in the project's shared files: each PDF as fetched (`src/`), each copy (`work/<id>/copy/index.html`), the page fragments, the machine checks, the proofreader's notes, the reader's kits and both sets of verdicts (`blind/`, `blind_opus/`), the fetch logs and `score.json`.

## What I make of it

The design works far better than repairing the PDF did, on files it had never seen, and the three checks above point the same way. It is still an AI marking an AI's work. Before anything is said to a public body about what the copy achieves, one person who uses a screen reader should go through a few of these copies, the two forms first.
