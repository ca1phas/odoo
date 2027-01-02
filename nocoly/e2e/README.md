# EMS end-to-end tests, acting as each role

Playwright tests of the EMS app (Nocoly HAP) in a real browser. Each flow runs as a real role, through HAP's **role debug** (*Select Role* at the
foot of the menu). Asked for by Travis on 1 January 2027; he chose the live EMS, because no staging copy exists.
They only report: nothing in EMS is repaired or changed by them.

## Run
```bash
cd nocoly/e2e
npm ci                         # Playwright 1.63.0
npx playwright install chromium    # not in a Claude cloud session: the browser is there
cp .env.example .env           # login of the one admin account; not in a Claude cloud session: it is signed in by itself
./run.sh all                   # everything, one test at a time (about seven hours, more than the limit of one run: take the modules one by one)      ./run.sh crm -g "CRM-0[3-5]"   some tests of a module
npx playwright show-report playwright-report/all
```
The sign-in by `.env` was written but not tried: this was only ever run in a cloud session, which signs in by itself.

**While a run is going, EMS shows itself as the tested role in every window of that account**, and command line or MCP reads of the same account
see only what that role sees. Proven on 1 January 2027 with two separate browsers; that is why there is one worker and `run.sh` lets one run wait for the other.
If a run is killed: leave the role by the cross at the foot of the menu, or start any run again (it checks at the start and at the end).

## What is where
| | |
|---|---|
| `tests/<module>/flows.json` | the userflows: id, role, preconditions, steps, expected result, where that is written down |
| `tests/<module>/<module>.spec.ts` · `triage.json` | the tests · what each failure is |
| `tests/explore/` · `tests/smoke/` | the look at the menu as each role (module map) · trials of the helper itself (not counted) |
| `lib/ems.ts` · `role.ts` · `admin.ts` · `test.ts` · `evidence.ts` | what a person does on a HAP screen · role debug on and off · reads what is saved, as admin · `flow`, `as`, `also`, `blocked` · masked pictures |
| `data/read.py` | reads the names and ids of screens, fields, buttons, rules and roles again (only reads) |
| `GUIDE.md` | how the flows and tests are written |
| `report/` | makes the result page from `results/final-<module>.json`, which every run of a whole module leaves (`results/fixed-*.json`: repaired tests that ran again, `results/rerun-*.json`: the three repeats of a failure) |

Results, pictures, traces and the session stay out of Git (`.gitignore`): this repository is public, and a trace holds a session and data of the app.

## What Travis asked for during the test
| When | Request | State |
|---|---|---|
| 1 Jan 2027 | Test on the live EMS; report only, repair nothing | kept |
| 2 Jan 2027 | The state of the test on a private page, kept up to date | done; `report/interim.py` builds it, the final report takes its place |
| 2 Jan 2027 | Open a record from a view and not by its link, because some buttons are hidden in some views | `open()` in `lib/ems.ts` goes to the list, searches and clicks the line; `data/screens.json` names the views of every button that is not in all of them (16 of 378). Every module runs again from the start. POS-10 had been wrong because of this |
| 2 Jan 2027 | Retest everything that way (said again at 08:00 UTC) | all twelve modules run again from start to end. `lib/ems.ts` holds no link of a record any more: one that no list shows is a failure |

## Selectors
HAP gives no labels and no test ids. Its form fields carry a stable `id`, so the config names `id` as the test id and the tests use `getByTestId`, `getByRole`, `getByTitle`
and `getByText`. Where HAP names nothing at all (the cross of a window, the number of a table line, the state of a step bar) `lib/` uses a class; each place says "no name".

## Test records
Every record a test makes begins with `<MODULE>-<run id>`, for example `CRM-TEST01012305 03 buyer`. The run id holds TEST, month, day, hour and minute.
