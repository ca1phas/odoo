# Word print templates of EMS
All papers that EMS prints from Word templates, in one look. The rules of the look: `STYLE.md`. How every paper looks: `overview-all.jpg` (invented values); as the app printed them: `real/`.

## Put templates back
`hap` must be logged in (`hap --profile nocoly`). In this folder:

    python3 live.py back "Invoice"            one template, by its name or its id
    python3 live.py back all                  every template as it was on 26 December 2026
    python3 live.py check all                 only looks: is the live file the new one, the old one or somebody else's?
    python3 live.py put "Invoice"  | all      the new files again

Each file is read back and compared. The id of the template and the file name that users see stay the same, so workflows that print or mail a PDF go on working. When somebody changed a template in the app (Form Settings › Print Template › Online Editing), `put` and `back` leave it alone and say so; look at it first, then add `--anyway`. The files of before the redesign are in `old/`: never change them.

## Change the style everywhere
1. Change it once in `build.py`: colours, font, sizes and gaps stand at the top under LOOK; what a head, a fact box or a table looks like stands under PARTS.
2. `python3 build.py` makes all files anew in `new/`; it stops when a paper no longer holds exactly the fields of the live template. `python3 marks.py` checks that once more.
3. Look at it before it goes live: `python3 fill.py new full full` fills all papers with invented values (`bare`: many fields empty, `long`: several pages), `python3 look.py x.jpg 72 3 full/<id>.docx …` puts pages side by side.
4. `python3 live.py put all`: only files that differ are sent. Then print one record in the app.

## Change one paper
Its plan stands under PAPERS in `build.py`: a list of parts with their fields. A field that the paper did not hold before must be named in CHANGED, or the build stops; `marks.py` then shows that paper as different, as it should.

## What is where
`build.py` the look and all papers · `new/` the files that are live · `old/` the files of before · `live.py`, `put.json` what we put live · `fill.py`, `guess.py`, `look.py` invented values and pictures · `marks.py` compares the fields · `index.json` names and ids · `gen/dump.py <id>` shows what stands in an old template · `gen/print.js` prints records through the app.
**Not redesigned:** the seven label templates (cut to size, already in Arial) and *TEST dates*.
