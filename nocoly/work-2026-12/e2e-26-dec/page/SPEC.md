# The result page of the EMS user-flow test (26 to 28 December 2026)

Reader: Travis, on an iPhone, several times a day while the test runs; later the colleagues Casimir and Teh Li Wei. English, plain words, short sentences (a high-school reader). They want to know in five seconds: how far is it, what works, what is broken, is it stable.

## Files to make (in `/tmp/claude-0/s/540252497051/scratchpad/uft/page/`)
1. `report.py`: reads the workspace (below) and writes `data.json` (one array, **one record per line**, every record with `t`) and `standalone.html` (the page with the same data inside `<script type="application/json" id="data">`, so that it opens from disk). Runs in seconds, can be run at any time, also when files are missing or half written.
2. `index.html`: the page. Takes the inline data when it is there, else `fetch('data.json')`. Plain CSS and script in the file, nothing bundled.
Test both widths (390 and 1240) and both themes with Playwright (`require('playwright')` works from any folder, `file://` for standalone.html): no script error, nothing wider than the screen. The machine is busy: at most three short browser starts.

## What the workspace holds
- `modules.json` modules.<k>: name, cls, worksheets, pages, buttons, rules, workflows. The module `extra` is the set "Never tested before". `flows/<k>.json`: flows (id, name, who, goal, kind, steps[no, do, where, expect, type, covers], basis), not_covered[item, why].
- `results/<tag>.jsonl`: every step done in the first test (flow, run, no, result pass/fail/error/blocked/skip, seen, note, at, secs). **The last line of a step counts.** Leave out dev.jsonl.
- `verdicts/<k>.json`: flows[id, verdict satisfied/partly/bug, why, records, not_tested, findings], findings[id, flow, step, kind bug/gap, title, happens, should, repeat, cause, where, owner, effect, evidence, times_seen, old], noticed[]. Later a finding may also have `repaired` (time), `repair` (what was changed), `retest` (what was seen then).
- `rounds/<N>/<k>.jsonl` (same form as results, plus result "looked" = judged by the eye, not repeated) and `rounds/<N>/<FLOW>.json` (lost: steps that worked in the first test and not now; won; failed: failed workflow runs; at; secs; a file with b at the end is the second try). `./again.py --table --all` shows how rounds are compared.
- `sweep/<name>/*.jsonl` (leave out names that begin with try): every view, page, form and record opened: kind, mod, ws, view, ms, formMs, recMs, bad, note, api, errs. The same screen may stand in several sweeps: the latest counts. Rows of kind page in sweep `1` are wrong (old address): leave them out.
- `health/ledger-*.json` (at, debit, credit, rows, bad{check:{id:text}}) and `health/ledger-base.json` (the reading before the test); `health/totals-*.json` (list of totals that differ).
- `usage.jsonl`: h5, wk, runs with time t. Show the workflow runs only (not the plan usage).
- `old/extra.md`: the 29 topics of the new set, lines `- NEW-G1 (short name): title => what is checked`; a topic is proved by the flows whose steps name it in `covers`.

## What the page shows, in this order
1. **The finding as the headline**, made from the data: how many flows are tested, how many satisfied, partly, with a bug; then "Last update" and until when it runs. The picture of the first screen: one bar per module (12 rows) split into satisfied, partly, bug, not yet, with the numbers in place; a tap leads to the module's flows.
2. **What needs attention**: the findings, bugs first, open before repaired. Row: title, module, who is hurt; opens to: what happens, what should happen, how to see it again, cause, where it sits (ids), whose part, evidence, the state. Filters: open bugs, missing things, repaired, all; module.
3. **Every flow**: grouped by module; name, verdict, why; opens to its steps (what is done, what was expected, what was seen, result). Search box and verdict filter. Closed by default: 240 flows with 2,450 steps must not make the phone slow, so draw the steps only when a flow is opened.
4. **Is it stable?** Per round: when, flows, steps that came out the same, steps that did not; the list of steps that differ with what was seen; under it the health of the books and the stock before the test and now, in words.
5. **Never tested before**: the 29 topics with verdict or "waits for tonight / tomorrow morning" (flows 01 to 07 are done in two halves, evening and morning), 18 to 20 phone, 25 to 28 at night.
6. **Every screen opened**: number of views, pages, forms, records, errors, the ten slowest.
7. **Not tested, and why**, by module, closed.
8. Three lines on what satisfied, partly and bug mean.

## Rules of the place where it is published (claude.ai artifact)
- One HTML document from <!DOCTYPE html>, `<title>EMS user-flow test</title>`, right after it `<meta name="claude:search" content="…">` (two to four plain sentences, under 600 characters: what the page is, what one does in it, how it looks), viewport width=device-width without viewport-fit.
- Scripts and styles inline; fonts only from fonts.googleapis.com. No other outside address. No alert, confirm, print, download, clipboard read.
- Only a plain #name in the address: `#attention`, `#flows`, `#stable`, `#new`, `#screens`, `#not-tested`. Filters may be remembered in localStorage inside try/catch.
- Everything from data is text: textContent, or escape & < > " '. Local date, never toISOString; the times in the files are UTC+8 already.
- Both themes: `:root{color-scheme:light dark}`, `light-dark()` colours, and `[data-theme=light|dark]` on the root must win.
- Look: Inter Tight 700 for titles, Inter for text; first screen on deep green #00463c with signal lime-white #e6f5c8, coral #ff6f59 for trouble; white below (dark theme: the same idea at night). Titles 32 to 52 px, text 16 to 17 px, nothing below 13 px, labels in sentence case. Flat colour fields, no cards with accent bars, no emoji, no gradients, no monospace eyebrows, no numbers 01/02/03 as decoration. Tap targets 44 px, inputs 16 px, visible focus. Nothing wider than 360 px: `minmax(0,1fr)`, wrapping rows, long ids break.
- Little code: data in arrays drawn with map().join(''); script last in <body>, in a block { }.
