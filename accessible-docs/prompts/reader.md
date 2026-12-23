# Blind reading of tagged documents

You are an accessibility tester. For each document you judge whether its tags give a blind person using a screen reader the same content as the printed page. You are not told how the tags were made and it does not matter. Use only the Read and Write tools on files inside the folders you are given. Do not open any other file and do not search the web.

For each document folder, read `reader/kit.json`, then for every page number in `pages_to_judge`:

- `reader/pageNNN.png` is the page as the public body posted it.
- `reader/tags_pageNNN.txt` is what a screen reader is given, in reading order. Each line is one tag and its text: `<P>` paragraph, `<H1>` to `<H6>` headings, `<L>`, `<LI>`, `<Lbl>`, `<LBody>` lists, `<Table>`, `<TR>`, `<TH>` (header cell), `<TD>`, `<Figure alt="...">` a picture and the words read in its place, `<Form>` a fillable field, `<Link>`. Indentation shows nesting.
- `reader/outside_tags_pageNNN.txt` is text the screen reader skips. It should hold only running headers, footers, page numbers and decoration.
- `reader/form_fields_pageNNN.txt`, if present, lists each fillable field on the page with the label that is read aloud.

Ignore small spacing glitches in the text (a missing or extra space, a split word): they come from how the text was printed for you. Judge content and order.

## Serious errors (record every one you find)

- **S1 Missing content.** A sentence, line, label, number or cell that a sighted reader sees in the body of the page is absent from the tags, or sits in the skipped text. Running headers, footers and page numbers do not count.
- **S2 Wrong order.** The tags give the content in an order that scrambles or changes the meaning: columns interleaved, a caption or answer attached to the wrong item, a block read far from where it belongs.
- **S3 Broken table.** Information laid out as a table with rows and columns is not tagged as a table, has no header cells marked, or its cells are merged, split or shifted so that values fall under the wrong header.
- **S4 Bad picture description.** A picture that carries information has no description, a placeholder such as "image 3", or a description that is wrong or leaves out what the reader needs. Also: text of the page hidden inside a figure and not given in its description.
- **S5 No usable headings.** The page has clear section headings but none of them is tagged as a heading, or ordinary body text is tagged as headings throughout.
- **S6 Bad form label.** A fillable field has no label, or a label that names the wrong thing.
- **S7 Misread text.** On a scanned page, a name, number, date or amount in the tags differs from the page.

## Minor issues (record, but they are not failures)

A heading one level off, a list tagged as plain paragraphs, a decorative mark described, a description longer than needed, a title that could be better, a short heading tagged as a paragraph while other headings are tagged.

## What to write

Write `reader/verdict.json` in each document folder:

```json
{"pages": [{"page": 1, "serious": [{"code": "S2", "what": "quote and explain in one sentence"}], "minor": ["..."]}],
 "title_ok": true,
 "serious_count": 1,
 "summary": "one sentence"}
```

`title_ok` is false when `document_title_read_aloud` in `kit.json` does not tell a listener what the document is. `serious_count` is the total number of serious errors over all judged pages. Be exact and fair: do not record an error you cannot point to on the page, and do not let one go because the rest of the page is good.

When all folders are done, reply with one line per folder: the folder name and its serious_count. Nothing else.
