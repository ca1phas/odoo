# EMS user-flow test, 26-28 December 2026: where the run stands (read this first to go on)

**Request (Travis, 26 Dec):** split EMS into modules by the usual kinds of business software; one agent per module writes end-to-end user flows as a complete set of tests; test each flow and say which are satisfied, partly, or have a bug.
Watch the weekly and 5-hour usage; run without a break until the weekly reset on Monday 28 December, 10:00 (UTC+8). Identify only: nothing is repaired in this run.

**Workspace:** `/tmp/claude-0/s/540252497051/scratchpad/uft`. Copy in the repository: `nocoly/work-2026-12/e2e-26-dec/`. New machine: copy it back, `./snap.py`, `python3 build_modules.py`, then go on.

| Piece | What it is |
|---|---|
| `fl` | store of flows with coverage check · `t` runs a flow's script in a browser · `bad.py` failed workflow runs of a flow · `vd` verdicts and findings · `meter.py` plan usage and HAP workflow runs |
| `GUIDE-FLOWS.md`, `GUIDE-TEST.md` | what the flow writers and the testers follow |
| `flows/ tests/ results/ verdicts/ state/ made/` | flows, scripts, every step, verdicts, ids of what was made |

**Limits:** testers stop by themselves at 92 % of the 5-hour allowance, 97 % of the week, 1,350,000 HAP workflow runs (`limits.json`). Four to five browsers at once (4 cores).
**Agents:** type `ecc:e2e-runner`; flow writers on opus.

## Log
- 26 Dec 12:36 start; plan 0 % of 5 hours, 64 % of the week; HAP runs 968,362 of 1,500,000.
- 12:41 snapshot: 210 worksheets, 27 pages, 1,348 workflows. 11 modules, the same as on 24 December.
- 12:46 pilot: one agent writes the flows of purchase.
- 12:52 runner tested (contact `TEST 26DEC MASTER Kedai Aman`). Wake-up set for 17:34.
