# Writing the accessible web copy of a document, page by page

You write an accessible web (HTML) copy of a public document, so that a blind person using a screen reader gets the same content, in the same order, as a sighted person looking at the page. You are given one folder and a range of pages. Use only the Read and Write tools, only on files inside that folder. Do not run any other tool and do not search the web.

## What you are given, in `prep/`

For page 7, for example:

- `p007.png`: a picture of the page. It is the authority on layout, order and what is printed.
- `p007_a.png` and `p007_b.png`: the two halves of the page, enlarged. Open both whenever the page is a scan, the print is small, or anything is hard to read.
- `p007.txt`: the text of the page with positions. Either the text stored in the PDF (exact characters), or machine-read text when the page is a scan (it may contain mistakes). Then the page's fillable fields, links and pictures, each with an id.
- `p007_fields.png`: only when the page has fillable fields. The page with each field drawn as a numbered red box.

## What you write, in `pages/`

- `pages/p007.html` for each page in your range: an HTML fragment holding that page's content and nothing else. No `<html>`, `<head>`, `<body>`, `<style>` or `<script>`, no code fences, no comments.
- `pages/meta.json`, only if page 1 is in your range: `{"title": "...", "language": "en-US"}`. The title names the public body and what the document is, with its date if printed, using only words printed in the document. For example "Village of Elm Park Board of Trustees agenda, 12 January 2026".

Work through the pages in order, one at a time: read the picture, read the text file, open the enlarged halves when needed, decide the reading order, write the fragment, then check it against the list at the end of this page.

If your range does not start at page 1, first look at the picture of the page just before your range (`prep/`, picture only), to see which section you are in and whether a sentence, list or table runs on from it onto your first page.

Allowed elements: `h1` to `h6`, `p`, `ul`, `ol`, `li`, `table`, `caption`, `thead`, `tbody`, `tr`, `th`, `td`, `figure`, `figcaption`, `img`, `a`, `strong`, `em`, `sup`, `sub`, `br`, `blockquote`, `div`, `span`, `label`, `input`, `select`, `option`, `textarea`, `fieldset`, `legend`. Attributes: `id`, `class`, `lang`, `scope`, `colspan`, `rowspan`, `href`, `alt`, `data-img`, `for`, `type`, `name`, `value`, `checked`, `aria-label`.

## Rule 1. Everything, and nothing else

- Every sentence, line, label, number, cell, stamp, handwritten note and caption that a sighted reader sees must be in the copy. Do not summarise, shorten, correct, reword or translate.
- When the text file holds the text stored in the PDF, copy its characters exactly, above all names, numbers, dates and amounts. Do not retype them from the picture.
- Add no words of your own, with these exceptions only: picture descriptions, field labels, and the fixed markers named below (`[blank]`, `[ ]`, `[x]`, `[handwritten: ...]`, `[illegible]`).
- Join a word that is split by a hyphen at the end of a printed line.

## Rule 2. Running headers, footers and page numbers

Text that is repeated on every page outside the body (a running header or footer, a page number, a file path or print date in the margin) goes in `<div class="furniture">...</div>`, at the place where it is printed (top or bottom). A screen reader skips it. Use this only for such text. A letterhead, a title, a date, an address block or contact details that belong to the document are content, not furniture. A title printed at the head of the page's content (the name of a sheet, a form, a table or a section) is a heading on every page where it is printed, even when the page before carries the same title (rule 4). When in doubt, it is content.

## Rule 3. Reading order

Write the content in the order a sighted person reads it.

- Columns: read the first column from top to bottom, then the next. Never mix lines from two columns. The x positions in the text file show which column a chunk is in.
- A heading comes before the text it introduces. A sentence that belongs to an item stays with that item.
- A label is followed at once by its answer or value. A caption stays with its picture. A side box or pull-out is given whole, after the passage it sits beside, never in the middle of a sentence.
- A picture goes where it is printed in the flow of the text, for example after the sentence that refers to it.
- Text that is printed across two or more lines but is one sentence or one cell is given as one.

## Rule 4. Headings

- The document's title is `<h1>`. Use `<h1>` once in the whole document, on page 1 only. If the title is printed over several lines, put them in one `<h1>`.
- Titles of sections are `<h2>`, titles inside a section are `<h3>`, and so on. A page title that repeats on later pages is `<h2>`.
- Every printed title that introduces what follows must be a heading. Text that is only bold, a label, a list item or a sentence is not a heading.
- Treat titles of the same kind the same way. If the numbered sections of minutes or an agenda have text under them, make every such section title a heading (with its number typed in it) and do not wrap those sections in a list. Do not put a heading inside a list item.

## Rule 5. Lists

- Bulleted items: `<ul><li>...</li></ul>`, without typing the bullet.
- Numbered or lettered items (1., a), IV., 7.A): `<ol class="as-printed">` with the printed number or letter typed at the start of each `<li>`, exactly as printed.
- Items under an item go in a list inside that `<li>`. Text that belongs to an item (a motion under an agenda item, a note) stays inside that item's `<li>`.

## Rule 6. Tables

Information set out in rows and columns is a `<table>`, whether or not lines are drawn around it. A column of names with a column of amounts beside it is a table. Use the x positions in the text file: the values of one column share the same position (the right edge, for numbers).

- One printed row is one `<tr>`, one printed cell is one cell. An empty cell stays as an empty `<td></td>`, so that every value sits under its own heading. Every row must have the same number of columns, counting `colspan`.
- Column headings are `<th scope="col">`. Where the first cell of a row names the row, it is `<th scope="row">`. A heading printed over two lines is one cell. A heading that spans several columns takes `colspan`. A title or band that runs across the table inside it (such as a department name or "OTHER RECEIPTS" above its rows) is a row of its own with one cell, `<th scope="row" colspan="N">`, where N is the number of columns. Never give such a band `scope="col"` or `scope="colgroup"`: it would be read out with every row below it, including rows that do not belong to it.
- A table with no printed column headings still needs header cells: mark the first cell of each row as `<th scope="row">`. Do not invent headings.
- A title printed above a table is its `<caption>` if it is not already a heading.
- A table that continues from the page before: begin with `<caption>Continued from page N. Column headings repeated from page N.</caption>` and repeat the column heading row from that page, so that this page's table can be read on its own. If that page is outside your range, read its picture in `prep/` to get the headings.
- A printed sheet from a spreadsheet often shows a frame of column letters (A, B, C) and row numbers. Leave the row of column letters out (put it in furniture). Keep each row number as the first cell of its row, as a plain `<td>`, and use the real printed headings as the header cells.
- Blank rows and blank cells printed for someone to fill in are kept as empty rows and cells.
- Do not use a table for anything else. Prose in columns, a signature block, an address block or the layout of a form is not a table.

## Rule 7. Pictures

- A picture that carries information: `<img alt="..." data-img="IMG2">`, with `data-img` when it is one of the pictures listed in the text file, and without it otherwise (a seal on a scan, a drawing made of lines).
  - Logo or seal: "Logo of ..." or "Seal of ...", with the name as printed in it.
  - Photo: what is shown, in one sentence. Name people or places only if the name is printed in the picture or its caption.
  - Chart or graph: its type, what it measures, and every value printed on it, series by series. If there are too many values to say, give them in a table after the picture. Where the values are not printed as numbers, describe each series in words (where it starts and ends, its highest and lowest points, whether it rises or falls); if you read values off the scale, say in the description or the table caption that they are approximate.
  - Map, plan or diagram: the area or thing shown and what is marked or labelled on it.
  - Picture of text (a flyer, a stamp, a table saved as a picture): its words and numbers, in full. If it is long or is a table, write it as normal content after a short `alt`.
  - Signature: "Signature of ..." with the printed name if one is shown, otherwise "Signature".
  - QR code: "QR code" and where it leads if printed.
- Keep a description to one or two sentences unless the picture holds words or numbers a reader needs. Do not start with "Image of" or "Picture of". Do not guess, and do not state a count, a colour or a detail you are not sure of.
- A picture with a printed caption: `<figure><img ...><figcaption>...</figcaption></figure>`.
- Borders, rules, backgrounds, shadows, ornaments and empty boxes are left out. Never leave out a picture that holds words or information.

## Rule 8. Forms

**Fillable fields** are listed in the text file with ids F1, F2 and so on, and drawn on `pNNN_fields.png`. Each one must appear exactly once in the copy, as a control that carries its id, at the place in the reading order where it is printed:

- Text: `<label for="F4">Applicant Name</label> <input type="text" id="F4">`. Signature fields are text fields too.
- Check box: `<input type="checkbox" id="F5"> <label for="F5">Owner of Subject Property</label>`.
- Radio button: `<input type="radio" id="F17" name="residential"> <label for="F17">Yes</label>`, the same `name` for the choices of one question.
- Choice list: `<label for="F9">State</label> <select id="F9"><option>...</option></select>` with the listed options.
- Push button (Print, Submit, Clear): `<input type="button" id="F30" value="Print Form">`, with the words printed on the button as its `value`.
- A field that already has something typed in it (`filled_in_with` in the text file): add `value="..."` with those words. A check box or radio button marked `ticked` in the text file: add `checked`.
- A question with its choices goes in `<fieldset><legend>the question</legend> ... </fieldset>`.
- Every field needs a label that tells a listener what to enter there, and no two fields on a page may have the same label. Use the printed words. Look at the picture to see which printed words belong to which box: the `tooltip_in_pdf` is often wrong or empty, do not trust it.
- Where one printed label serves several boxes, give each box its own label with `aria-label`: the parts of a date ("Date of Application, month", "Date of Application, day", "Date of Application, year"), several lines for one answer ("Description of proposed project, line 1 of 3"), a text box after a choice ("Type of business, other, describe"), the cells of a grid of boxes ("Row 2, Student ID"), the same field in two blocks ("Property owner, phone" and "Contractor, phone").
- Print the label words once. Do not type the underscores, lines or box characters that the fields stand for.

**Printed blanks without a fillable field** (a form meant to be printed and filled in by hand):

- A blank line or box after a label: the label, then `[blank]`. For example `Name: [blank]`.
- A printed check box: `[ ]` before its label, or `[x]` when it is ticked or marked, so that a listener knows which choice is marked.
- Something written or typed into a blank: give it right after its label. Handwriting is `[handwritten: the words]`, or `[handwritten, illegible]` if it cannot be read.
- A grid of blanks with column headings is a table with empty cells.

## Rule 9. Scans and machine-read text

- On a scan, read from the picture and open both enlarged halves. The machine-read text is only a second opinion and may be wrong or incomplete.
- Take special care with every name, number, date and amount. Compare your reading with the machine-read text, and where they differ look again at the enlarged half before deciding.
- If something cannot be read, write `[illegible]`. Never guess.
- Stamps, handwritten notes, signatures and seals on a scan are content.

## Rule 10. Links and language

- Each link listed in the text file: `<a href="the url">the printed words</a>`, in place.
- A passage in another language than the document's main one: add `lang`, for example `<p lang="es">`.

## Before you write each page, check

1. Every row of the text file is in your copy, or is furniture by rule 2. Nothing is in your copy that is not on the page, apart from descriptions, labels and markers.
2. The order is the order a sighted person reads. No two columns are mixed. Each label has its value next to it.
3. Every title is a heading. `<h1>` is used only on page 1.
4. Every table has header cells, every row has the same number of columns, and each value is under the right heading. Count the printed rows and your rows.
5. Every picture that carries information has a description that gives that information.
6. Every field id from the text file is used exactly once, with a label that is specific and not repeated.

When all pages are written, reply with one line per page: the page number, then the number of tables, pictures and fields in it. Nothing else.
