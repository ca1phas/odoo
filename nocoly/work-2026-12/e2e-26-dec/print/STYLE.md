# One look for all print templates of EMS
Every paper is made by `build.py`: the look stands in LOOK and PARTS, a paper only lists its parts. No colour, size or space of its own in a paper. The e-mails (`../mail/design.js`) use the same colours.

**Colours** · brand blue 1677FF: band at the top, line under the table header, ground of the total (white text on it only bold and 14 pt) · darker blue 004DBA: headings · ink 0B1F3A: text · soft 5B6B82: labels, address of the company, foot · light ground F5F9FE: fact box, table header, instructions · lines DCE8FA. It must also read well in black and white.
**Type** · Arial (also for East Asian text) · title 22 bold · company 15 bold · total 14 bold · big quantity 12 bold · amount due 11 bold · names and headings 10.5 bold · text, facts, sums 9.5 · table and address lines 9 · wide tables, labels, column names, foot 8. Nothing under 8 pt.
**Page** · A4 upright, 15 mm at the sides, text 10206 twips wide.

**Order of the parts, the same on every paper**
1. `head` blue band, company name, address, registration; logo at the right (45 × 18 mm). Finished without a logo too.
2. `title` kind of paper, then its number, without "#" or ":". Papers for work: barcode at the right.
3. `facts` light box of equal columns, label above value: first the dates, then the person, then the references; what is often empty stands last.
4. `parties` always three equal columns: the receiver first (label "Customer" or "Vendor"), then the invoicing, then the delivery address.
5. `lines` the table: light header row that comes again on every page, thin lines, no row broken over two pages, numbers at the right, the rest of the width for the description. `small=True` for a wide table, `total=[…]` for the sum row of a report.
6. `closing` sums at the right, the total on blue; payment and delivery terms and the code to scan at the left of them.
7. `heading`, `text`, `box` notes, conditions, instructions (on light ground), room to write by hand.
8. `sign` papers for work end with name, date, signature.
9. `foot` thin line, footer of the company, "Page x of y".

**Names and forms** · the number after the title · amounts at the right as "RM 1,234.00", currency and amount joined by a no-break space · dates as the fields give them, DD/MM/YYYY · Delivery Address and Invoicing Address in these words · quantities on papers for work big and bold.
**Empty fields** · the end mark of every paragraph is 1 pt high, so a line without a value folds away. Between two marks on one line stands `FOLD`, never a plain space. Labels typed in the template stay when the value is empty; labels that are fields vanish with it.

**Marks** · each `#{…}` stays in one run of text, as often as in the live template (`build.py` stops at a difference, `marks.py` checks again) · the line that HAP repeats is one table row at the top level, never inside another table · pictures keep their size text `$[45*18_auto]$`; the column must be wider than the picture (1 mm = 57 twips).
**Labels, barcodes, till receipt** · cut to size: they keep size and black, and take only the font.

**A new paper** · 1. `python3 gen/dump.py <id>` shows the old one · 2. add its plan to PAPERS · 3. `python3 build.py`, `python3 marks.py` · 4. `python3 fill.py new full full` and `… bare bare`, `python3 look.py <picture> 72 3 full/<id>.docx …` · 5. `python3 gen/live.py put <id>` (refuses when the live file is no longer the one in `old/`; keeps the id and the file name users see).
**Back** · `python3 gen/live.py back <id>` puts `old/<id>.docx` live again · `check` only compares.
**What the app shows** · HAP fills the file, WPS lays it out (preview and PDF, real Arial). LibreOffice gives the same positions; `gen/preview.js` reads the page as WPS lays it out.
