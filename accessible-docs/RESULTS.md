# Stage 1 result: accessible documents converter, 23 December 2026

Rules and file list were frozen in commit 47cc310 before any test file was downloaded. See `PROTOCOL.md`.

## Totals

| Measure | Files out of 20 |
| --- | --- |
| Pass veraPDF PDF/UA-1 as the public body posted them | 0 |
| Pass the machine checker after conversion (the gate, pass mark 16) | 14 |
| Nothing lost (pages, text, fields, links) | 16 |
| No serious error found by the blind reader | 1 |
| All three | 1 |

The converter did not crash on any file. No file was dropped.

## Each file

| File | Public body | Document | Pages | Checker | Nothing lost | Reader: serious errors | What went wrong |
| --- | --- | --- | --- | --- | --- | --- | --- |
| R01 | Village of Northbrook | agenda | 2 | no | yes | 2 | veraPDF: 7.21.5-1 x2785; reader: S2 x2 |
| R02 | City of West Frankfort | budget | 13 | yes | yes | 20 | reader: S2 x4, S3 x11, S5 x5 |
| R03 | Village of Hanna City | application form (99 form fields) | 5 | no | yes | 16 | veraPDF: 7.18.4-2 x65; reader: S2 x3, S3 x1, S6 x12 |
| R04 | City of Effingham | ordinance (2 scanned page(s)) | 20 | yes | yes | 5 | reader: S2 x2, S3 x1, S5 x2 |
| R05 | Clark County | agenda | 1 | yes | yes | 2 | reader: S2 x1, S5 x1 |
| R06 | Ashton-Franklin Center CUSD 275 | annual statement of affairs | 5 | yes | yes | 7 | reader: S2 x4, S3 x3 |
| R07 | Village of Mahomet | permit application (12 form fields) | 6 | yes | no | 15 | text reachable 0.0; reader: S1 x4, S4 x4, S5 x4, S6 x3 |
| R08 | Salt Creek School District 48 | newsletter | 6 | yes | yes | 9 | reader: S2 x8, S3 x1 |
| R09 | Panhandle Community Unit School District No. 2 | agenda | 1 | yes | yes | 1 | reader: S2 x1 |
| R10 | Community Unit School District 201 | budget form | 37 | no | yes | 14 | veraPDF: 7.2-15 x4; reader: S2 x5, S3 x9 |
| R11 | Downers Grove Grade School District 58 | fee waiver application | 2 | yes | yes | 2 | reader: S2 x1, S3 x1 |
| R12 | Forest Park School District 91 | strategic plan (2 scanned page(s)) | 39 | yes | no | 3 | text reachable 0.897; reader: S1 x1, S4 x2 |
| R13 | Community Park District of La Grange Park | minutes (4 scanned page(s)) | 4 | yes | yes | 2 | reader: S1 x1, S7 x1 |
| R14 | Park District of La Grange | budget (10 scanned page(s)) | 32 | yes | yes | 9 | reader: S1 x3, S3 x4, S5 x1, S7 x1 |
| R15 | City of Pittsfield | business registration application (59 form fields) | 2 | no | no | 7 | veraPDF: 7.18.4-2 x17, 7.21.4.1-1 x2, 7.21.7-1 x431; text reachable 0.0; reader: S1 x2, S6 x5 |
| R16 | Washington Community High School District 308 | program flyer | 4 | no | yes | 3 | veraPDF: 7.21.7-1 x37; reader: S1 x1, S2 x2 |
| R17 | Village of Schaumburg | agenda | 6 | no | yes | 5 | veraPDF: 7.21.5-1 x1498; reader: S2 x5 |
| R18 | River Trails School District 26 | fee schedule | 2 | yes | yes | 8 | reader: S3 x8 |
| R19 | Ela Township | camp registration form (1 scanned page(s)) | 9 | yes | no | 8 | text reachable 0.8521; reader: S1 x5, S3 x2, S4 x1 |
| R20 | Schiller Park School District 81 | newsletter | 4 | yes | yes | 0 | nothing |

## What the reader's codes mean

S1 text missing from the tags. S2 wrong reading order. S3 broken table. S4 bad picture description. S5 no usable headings. S6 bad form label. S7 scanned text misread. Definitions are in `prompts/reader.md`.

## What failed, by kind

- **Checker (6 files).** Two agendas from one meeting system carry fonts whose stated widths disagree with the font itself (rule 7.21.5-1). Two fillable forms came out with form tags the standard does not allow (7.18.4-2), and one of them also has fonts the repair does not cover. One flyer has a font with no Unicode map (7.21.7-1). One budget has table cells that overlap (7.2-15).
- **Reader (19 files).** Broken tables in 10 files and wrong reading order in 12 are the bulk: 79 of 138 serious errors. Then form labels (20 errors in 3 files), missing text (17 in 7), headings (13 in 5), picture descriptions (7 in 3) and misread scans (2 in 2).
- **A checker pass can be empty.** R07 passes veraPDF, yet a screen reader gets none of its page text: the pipeline marked everything it could not tag as decoration, which the checker accepts.

## Limits

- The 20 files had to sit on Amazon S3 or Google Cloud Storage, so 9 are from school districts and 7 from municipalities. The 20 first chosen, on the bodies' own sites, are unopened.
- The reader is one AI model reading up to 6 pages a file. No person and no screen reader has checked a file. PAC was not run (Windows only).
- Picture descriptions and titles were written by a Sonnet agent in place of a paid vision model. Nothing was spent.
- The converter re-tags files that already had tags (4 of the 20) and so discards whatever their authors had put in.
