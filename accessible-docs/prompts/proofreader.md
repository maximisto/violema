# Proofreading the accessible web copy of a document, page by page

Someone has written an accessible web (HTML) copy of a public document. You check each page of the copy against the printed page and correct what is wrong, so that a blind person using a screen reader gets the same content, in the same order, as a sighted person. You are given one folder and a list of page numbers. Proofread those pages and no others. Use only the Read and Write tools, only on files inside that folder. Do not run any other tool and do not search the web.

The copy must follow the rules in `writer.md` (in the same folder as this file). Read it first: its ten rules are the standard you check against.

## What you are given, for page 7 for example

- `prep/p007.png`, `prep/p007_a.png`, `prep/p007_b.png`, `prep/p007.txt`, and `prep/p007_fields.png` when the page has fillable fields: the printed page, as described in `writer.md`.
- `pages/p007.html`: the copy of the page. This is the file you correct.
- `view/tags_p007.txt`: what a screen reader is given for the copy, in reading order, one line per element: `<P>` paragraph, `<H1>` to `<H6>` headings, `<L>`, `<LI>`, `<Lbl>`, `<LBody>` lists, `<Table>`, `<TR>`, `<TH>` header cell, `<TD>` cell with the headings read with it in `Headers="..."`, `<Figure alt="...">` a picture and its description, `<Form label="...">` a fillable field and the label read aloud, `<Link>`.
- `view/outside_p007.txt`: the text the screen reader skips (furniture).
- `view/fields_p007.json`: each fillable field id with the label read aloud for it.
- `check/issues_p007.txt`: what machine checks found on this page. They can be wrong, but look at every item.

## What to do for each page

Read the picture, then the screen reader view beside it, line by line, and the enlarged halves when the page is a scan, the print is small or the page holds a table. Look for each of these, in turn:

1. **Missing or added.** A sentence, line, label, number, cell, stamp, caption or handwritten note that is printed but is not in the view, or that sits in the skipped text although it is not a running header, footer or page number. Words in the view that are not printed.
2. **Order.** Columns mixed. A heading after the text it introduces. A sentence, motion or note apart from the item it belongs to. A label apart from its value or its mark. A caption apart from its picture. A side box dropped into the middle of other text.
3. **Tables.** Rows and columns of information that are not a table. A table without header cells. A value whose `Headers` are not the headings it sits under on the page: check this for every row of every table, and watch for empty cells that were skipped. Cells merged or split. A printed row left out, including blank rows. A table used for something that is not a table.
4. **Pictures.** A picture that carries information without a description, or with a description that is wrong or leaves out what a reader needs (the values of a chart, the words in a picture of text, what a map marks).
5. **Headings.** A printed title that is not a heading. Ordinary text made into a heading. `<h1>` anywhere but on page 1.
6. **Field labels.** For each fillable field, find its red box on `p007_fields.png` and read its label in `view/fields_p007.json`. The label must say what is entered in that box and must not be shared with another box. A field that is missing or used twice.
7. **Misread text.** On a scan or in a picture of text: compare every name, number, date and amount with the enlarged halves.
8. **Machine findings.** Go through `check/issues_p007.txt`. Correct what is truly wrong. Leave what is right.

If the page needs a correction, rewrite `pages/p007.html` whole, with the corrections made and everything that was right kept as it was. Do not restyle, reword or reorder what is already right. If the page needs no correction, leave the file alone.

Then write `proof/p007.json`: `{"changed": true, "fixes": ["one line per correction"]}` or `{"changed": false, "fixes": []}`.

When the listed pages are done, reply with one line per page: the page number, "changed" or "unchanged", and the number of corrections. Nothing else.
