**Description of the issue/feature this PR addresses:**

On 24 and 25 December EMS was tested the way people use it: 191 jobs in 11 modules, done from start to end in the browser, every finding repeated by a second tester. This PR puts the result where the whole team can read it.

**Current behavior before PR:**

- The result stood only on a private page and in one session's temporary files.
- Nobody else could see which of the faults sit in their own workflows, or which records must be left alone.

**Desired behavior after PR is merged:**

- `nocoly/USER-FLOW-TEST-2026-12.md`: what was tested and how, the result per module (53 jobs work, 59 partly, 79 have a bug), the worst faults, what was not tested, the records to leave alone, and the list of all 128 bugs and 110 missing features with whose part each sits in and its state. It opens with a short summary in Chinese.
- `nocoly/artifacts/ems-user-flow-test/index.html`: the same as a page in Chinese, with filters by module, person and result, every step, how to see each fault again and its cause. Download the file and open it; GitHub only shows its code. `data.json` holds the data, `build.py` puts the page together.
- `CLAUDE.md`, `nocoly/README.md` and `nocoly/CONTEXT.md` point to them.

**Please do not validate the receipt UWY/IN/03195** in EMS: through one of the faults it carries a reordering rule of Casimir's, and validating it could cut the link of Casimir's own order.

**What comes next:** on Travis's word all the bugs are repaired first, then all the missing features are built. The list in the document follows the work.

This PR changes documents only. The app itself was not changed by the test, apart from its own `TEST UAT` records.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01JA1QJZVxtkpmrLZCEi6qWC
