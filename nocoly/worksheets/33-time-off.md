# 33 · Time Off — requirements, build and tests

| | |
|---|---|
| Odoo models | `hr.leave.type` (Time Off Types) · `hr.leave.allocation` (Allocations) · `hr.leave` (Time Off) · `hr.leave.accrual.plan` (Accrual Plans) · `hr.leave.accrual.level` (Accrual Milestones, a subtable of the plan) · `hr.leave.mandatory.day` (Mandatory Days) · `leave_manager_id` on `hr.employee` |
| Odoo menus | Time Off › **My Time Off**, **Management › Time Off / Allocations** · Configuration › **Time Off Types**, **Accrual Plans**, **Mandatory Days** |
| Reference | **[19.0]** the source only: `addons/hr_holidays/models/hr_leave.py`, `hr_leave_allocation.py`, `hr_leave_type.py`, `hr_leave_accrual_plan.py`, `hr_leave_accrual_plan_level.py`, `hr_leave_mandatory_day.py`, `hr_employee.py`; `views/hr_leave_accrual_views.xml` (the milestone labels); `data/ir_cron_data.xml`. No tenant extract |
| Status | **Built and tested through the API on 15 Dec 2026** — 20 tests: 19 pass, 1 failed and was fixed (the day count). **Not UI-verified** |
| Live | App **EMS**, new section **Time Off** `6b2031b61d1b1d1d415e394e`, at the foot of the menu |
| Built by | Claude, through the Nocoly MCP and hap-cli, 15 Dec 2026, 02:11–02:36 app time |

---

## 1 · What Odoo does [19.0]

| Odoo | Where | What it does |
|---|---|---|
| Time Off Type | `hr_leave_type.py:44-128` | Time Off Type (required), Sequence (100), **Time Off Validation** and allocation **Approval** — *None needed · By Time Off Officer (default) · By Employee's Approver · By Employee's Approver and Time Off Officer* — Requires allocation (default on), Allow Employee Requests, Kind of Time Off (Absence / Worked Time), Duration Type (Day / Half-Day / Hours), Notify HR (the officers), Is Unpaid, Allow Negative Cap + Maximum Excess Amount, Company, Active, Color |
| Approvers | `hr_leave.py:1421-1465, 1548-1562`; `hr_leave_allocation.py:718-756, 913-950` | *None needed*: approved at creation. *Officer*: To Approve → Approved by a time off officer. *Approver*: the employee's **Time Off Approver** (`leave_manager_id`) approves. *Both*: the approver gives the first approval (→ Second Approval), an officer the second. Officers may approve directly at any step; anyone of the two may refuse |
| States | `hr_leave.py:129-135`; `hr_leave_allocation.py:58-66` | Time off: To Approve · Refused · Second Approval · Approved · Cancelled. Allocation: the same without Cancelled |
| Time Off Approver | `hr_holidays/models/hr_employee.py:19-24, 162-169` | follows the manager's user when empty or when it was the previous manager's user |
| Duration | `hr_leave.py:585-686` | working days between the dates on the employee's working schedule; Half-Day = 0.5 on one day; public holidays excluded unless the type says otherwise |
| Allocation check | `hr_leave.py:808-846` | no valid allocation: *"You do not have any allocation for this time off type.\nPlease request an allocation before submitting your time off request."*; over the balance (beyond the allowed excess): *"%(name)s does not have a valid allocation for the leave type %(leave_type)s to cover that request."* |
| Mandatory day | `hr_leave.py:847-849`; `hr_employee.py:380-404` | *"You are not allowed to request time off on a Mandatory Day"* (non-officers); a day applies when it overlaps and its departments / job positions are empty or match the employee's |
| Remaining days | `hr_employee.py:415-629`; `hr_leave_type.py:497-628` | per allocation: Time off Taken = approved time off; Available = days − (waiting + approved) |
| Allocation | `hr_leave_allocation.py:50-131` | Description (computed *"<type> (<n> day(s))"*), Status, Start Date (today, required), End Date, Time Off Type, Employee, Allocation Type (Regular / Accrual), Accrual Plan, Number of Days (1), Reasons, First / Second Approval, last and next accrual dates |
| Accrual | `hr_leave_allocation.py:440-692`; `hr_leave_accrual_plan_level.py:23-317`; `ir_cron_data.xml:3-11` | a **daily cron** adds each milestone's rate when its period ends (gain at the end, by default), up to the balance cap; the first run only sets the dates; the milestone applying is the last one whose start (allocation start + N days/months/years) has passed; next date by frequency (daily, weekly on Monday, twice a month on the 1st and 15th, monthly on the 1st, twice a year on 1 Jan and 1 Jul, yearly on 1 Jan) |
| Mandatory Day | `hr_leave_mandatory_day.py:12-26` | Name, Company (required), Start Date, End Date (required), Color, Departments, Job Position; *"The start date must be anterior than the end date."* |

## 2 · Fields

`*` required. Every id is in `build/ids.json` under `<Worksheet>: <label>`.

| Worksheet | Id | Fields |
|---|---|---|
| **Time Off** (`hr_leave`) | `6b203231050e3b2a11d0deb0` | Description (title) · Status (read-only) · *Employee · *Time Off Type · *Request Start Date · *Request End Date · Half-Day · Date Period Start (Morning / Afternoon) · Duration (Days) (read-only, worked out on save) · Reasons · First Approval · Second Approval (→ Employees, read-only) · **Allocation** (→ Allocations, read-only, two-way: the allocation it is taken from) · Department (from the employee) · Validation Type (from the type) · Refused because (read-only) · hidden: Time Off Approver, Notify HR (lookups), From Day, To Day |
| **Allocations** (`hr_leave_allocation`) | `6b203223a62994a5e39a4fee` | Description (title) · Status · *Employee · *Time Off Type · Allocation Type · Accrual Plan · Number of Days (1) · *Start Date (today) · End Date · Reasons · First / Second Approval · Date of the last / next accrual allocation · **Time off Taken** (roll-up: approved time off) · **Remaining Time Off** (days − taken) · **Available Time Off** (days − waiting and approved) · Department · Validation Type · **Time Off** (table) · hidden: Time off Requested (roll-up), Start Day, Valid Until Day, Next Accrual Day, Time Off Approver, Notify HR |
| **Time Off Types** (`hr_leave_type`) | `6b2031c4a62994a5e39a4fc4` | as §1 |
| **Accrual Plans** (`hr_leave_accrual_plan`) | `6b2031db050e3b2a11d0de69` | *Name · Time Off Type · When the time is accrued? · Switch employees to the new accrual level · Carry-Over Time · Company · Active · **Milestones** (subtable) |
| **Accrual Milestones** (`hr_leave_accrual_level`, the plan's subtable, hidden from the menu) | `6b2031f4050e3b2a11d0dea5` | Accrual Plan · This milestone will be reached (At allocation creation / After) · Start after · Start unit (Days / Months / Years) · Rate (1) · Unit (Day(s) / Hour(s)) · Frequency (Daily) · Define a balance cap? · Maximum Leave · After a year, unused time off will be (Lost / Carried over) · hidden: Starts after (days) |
| **Mandatory Days** (`hr_leave_mandatory_day`) | `6b2031e2050e3b2a11d0de73` | *Name · *Company · *Start Date · *End Date · Departments · Job Position · Color · hidden: Start Day, End Day |
| Employees (32, this run's own) | — | **Time Off Approver** `6b2032336833155b66a6470d` (member, `leave_manager_id`) |

## 3 · Automations — all published

| Workflow | Id | Does |
|---|---|---|
| **Time Off: a new request is counted, checked and routed** | `6b2032949f49f7a967ff32db` | counts the working days Monday–Friday (Half-Day 0.5) and Status *To Approve*; refuses (Status Refused, *Refused because* Odoo's message, a notice to the person) a request on a mandatory day for everyone or for the employee's department, or of a type that requires an allocation when there is no approved allocation covering the dates or its Available Time Off (plus the type's allowed excess) is too small; otherwise links it to that allocation; approves it at once when the type needs no validation |
| **Allocations: an allocation is described, dated and routed** | `6b2033e59f49f7a967ff3eb3` | on creation or a date change: Description, Status *To Approve* and Allocation Type *Regular* where empty, the dates as day numbers; approved at once when the type's Approval is *None needed* |
| **Mandatory Days: dates kept as day numbers** | `6b2034069f49f7a967ff3f7f` | the two day numbers the checks compare |
| **Employees: the time off approver follows the manager** | `6b20340f9f49f7a967ff3fac` | Manager set or changed: Time Off Approver = the manager's Related User, when empty or when it was the previous manager's user |
| **Accrual Milestones: when the milestone starts, in days** | `6b20349c9f49f7a967ff4594` | 0 at allocation creation; N days, N × 30 or N × 365 after |
| **Allocations: accrual run each night** | `6b2034c49f49f7a967ff4684` + sub-process `6b2034d79f49f7a967ff4708` | 00:40 each night: approved accrual allocations still valid whose next accrual day is empty or has come: the milestone reached (by days since the start); first run: last = today, next = the next period date; then: Number of Days + Rate, capped at taken + Maximum Leave when the cap is on; last = the old next, next moved on by the milestone's frequency |
| **Time Off buttons** | Approve `6b203434050e3b2a11d0dee3` → `6b2034347550ca82e62158bd` · Validate `6b2034347b41a95eb722c93b` → `6b203434a7d279fdd1bfaa23` · Refuse `6b203434050e3b2a11d0dee5` → `6b203434406cffbe8aa832ca` · Cancel `6b203434e65be97d2483900f` → `6b203434406cffbe8aa832d1` | **Approve** (To Approve): *Approver and officer* → Second Approval; *Approver* → Approved; otherwise a notice *use Validate*. **Validate** (To Approve or Second Approval) → Approved. **Refuse** (To Approve, Second Approval, Approved) asks first. **Cancel** (the same) asks first. First / Second Approval = the employee whose Related User pressed |
| **Allocation buttons** | Approve `6b203439e65be97d24839011` → `6b20343937de72479d00e783` · Validate `6b203439e65be97d24839013` → `6b2034397550ca82e62158ec` · Refuse `6b2034397b41a95eb722c93d` → `6b2034399f49f7a967ff405e` | the same rules on the type's allocation Approval |

## 4 · Views

| Worksheet | View | Id | Shows |
|---|---|---|---|
| Time Off | **Time Off** · **To Approve** · **By Status** (board) | `6b203547e65be97d24839015` · `6b203547050e3b2a11d0dee7` · `6b203547e65be97d24839017` | Employee · Type · Description · dates · Duration · Status; the four buttons |
| Allocations | **Allocations** · **To Approve** | `6b20354c7b41a95eb722c93f` · `6b20354c7b41a95eb722c941` | Employee · Type · Number of Days · Taken · Remaining · Allocation Type · Status; the three buttons |
| Time Off Types | **Time Off Types** · **Archived** | `6b20354f050e3b2a11d0dee9` · `6b20354f7b41a95eb722c943` | by Sequence |

## 5 · Tests — 15 Dec 2026, 02:17–02:36 app time, through the API

TEST types *TEST TimeOff 33 - Paid (officer)*, *… (approver and officer)*, *Compensatory (approver)*, *Extra (none needed, no
allocation)*, *Negative allowed* (excess 2); allocations for the TEST employees of 32; mandatory days *stock count
(everyone)* 2027-01-05 and *head office audit* 2027-01-12–13 for *TEST HR 32 - Head Office*; accrual plan *2 days a month*
(one milestone at creation, Monthly, cap 20). Alice's Related User is the tester's own member (read only — no invitation).
Buttons were run as their workflows; the nightly job by `hap workflow trigger`.

| # | What | Expected | Result |
|---|---|---|---|
| 1 | Working days: 21–28 Dec · a Half-Day on Wed 23 Dec · Sat–Sun · one Monday · Fri–Mon | 6 · 0.5 · 0 · 1 · 2 | **Fail, fixed** — the first build counted 0: a Date field reaches a code step as empty text (§7). Now counted from day numbers; the code step's five cases 5/5, and live 6.00 and 0.50 — **Pass** |
| 2 | An allocation of 10 days for Erin made through the API | Description *… (10.00 day(s))*, To Approve, Regular, day numbers | **Pass** |
| 3 | An allocation of a type needing no validation | Approved at once | **Pass** |
| 4 | 20 working days against 10 allocated | Refused: *TEST HR 32 - Erin does not have a valid allocation for the leave type … to cover that request.* | **Pass** |
| 5 | 3 days | To Approve, linked to the allocation; Available 7 | **Pass** |
| 6 | Validate it | Approved; Taken 3, **Remaining 7** | **Pass** |
| 7 | Refuse it | Refused; Taken 0, **Remaining 10** | **Pass** |
| 8 | Erin 4–6 Jan 2027 over the company-wide mandatory day | Refused: *You are not allowed to request time off on a Mandatory Day* | **Pass** |
| 9 | Alice (Head Office) 13–14 Jan over the Head Office audit; Erin (no department) on 13 Jan | Alice refused; Erin To Approve | **Pass** |
| 10 | *Approver and officer*: allocation and request, Approve then Validate | Second Approval, then Approved; First and Second Approval = Alice (the tester's employee) | **Pass** |
| 11 | *Approver*: allocation and request, Approve | Approved | **Pass** |
| 12 | *None needed*, no allocation required | Approved at creation, no allocation | **Pass** |
| 13 | Approve on an *officer* type | still To Approve, a notice *use Validate* | **Pass** |
| 14 | Negative cap: 3 days on a 1-day allocation with excess 2; then 1 day more | accepted; then refused | **Pass** |
| 15 | Cancel the 3-day request | Cancelled; Available back to 1 | **Pass** |
| 16 | Dave's manager set to Alice (Related User the tester) | Dave's Time Off Approver = the tester; his own coach kept | **Pass** |
| 17 | A milestone *At allocation creation* | Starts after (days) 0 | **Pass** |
| 18 | Nightly accrual, first run, on an approved accrual allocation from 1 Dec | days 0; last 15 Dec, next 1 Jan 2027 | **Pass** |
| 19 | Next date moved back to 14 Dec (TEST data), run again | days 2; last 14 Dec; next 1 Jan 2027 | **Pass** |
| 20 | Days 19, due again, cap 20 | days 20 | **Pass** |

Also checked: buttons per record (server's check) — To Approve: all four on; Approved: Refuse, Cancel; Refused: none;
an approved allocation: Refuse only. **20 tests: 19 pass, 1 failed and fixed.** Browser checks for the owner: the forms,
the board, the notices, the Milestones subtable.

## 6 · Differences from Odoo

1. **Working days are Monday–Friday** (Odoo's default 40-hour week); no working schedules, public holidays or flexible
   hours (`resource` is not in the plan). *Hours* duration is offered on the type but counted in days.
2. **Duration is worked out when the request is saved**, not live in the form.
3. **A refused request is saved with Status Refused** and the reason in *Refused because*, with a notice; Odoo refuses
   the save. The mandatory-day check applies to officers too (Odoo: non-officers only).
4. **A mandatory day limited to job positions is not checked**; days for everyone and days naming the employee's own
   department are (not its parent departments).
5. **A request is taken from one allocation** (the approved one covering its dates with most available); Odoo spreads
   it over several in order.
6. **Who may press Approve / Validate is not enforced by the buttons** — they show by Status; the employee's approver
   and the type's officers are on the record for the owner's role setup. Officers approve directly (as Odoo allows).
7. **Accrual**: one period per night per allocation; frequencies use Odoo's default days only (Monday, 1st/15th, 1st of
   month, 1 Jan / 1 Jul, 1 Jan); a month counts 30 days and a year 365 for a milestone's start; gain time, transition
   mode, carry-over, yearly caps and worked-time proration are stored or not built; hourly runs daily.
8. **Day numbers** (days since 2000-01-01, counted inclusively by HAP's date difference) stand in for dates in every
   comparison (§7).

## 7 · Found while building

- **A Date (type 15) value reaches a code step as empty text**; numbers and checkboxes come through (`"0.0"`). Feed a
  code step day numbers from `dateDiff` compute steps.
- **HAP's `dateDiff` in days counts both ends**: 2000-01-01 → 2026-12-21 gives 9852, not 9851. Consistent everywhere,
  so comparisons hold; a weekday from a day number uses base 1999-12-31.
- **A date comes back from a day number** with a `dateOffset` step from `1999-12-31 00:00:00` by `+$code-next$d`.
- **A filter group in a query is stored as OR of AND-groups**: `{and: [a, b, {or: [c, d]}]}` became `(a and b) or (c and
  d)` — rewrite it as `or` of full `and` groups (`save-get-more --condition`). hap-cli refuses `not_empty` on a relation
  in its plain form.
- **A custom button's several conditions are stored with AND** when given as an OR group through the MCP; set each
  condition's `spliceType` to 2 (`fixbtn.py`, every other key compared equal).
- **A code step made through the MCP stores its inputs without a type**; that is fine — the fault above was the date.
- **`hap worksheet mount-subtable` mounts an existing worksheet as a subtable and pairs the back-relation** — the brief's
  "subtable of the plan" is a real subtable; the aliases were set after by a pinned save.

## 8 · Close-out — 15 Dec 2026 (owner: "accept all recommendations")

**Who may press Approve and Validate** (Time Off and Allocations): Approve needs its status **and** the employee's *Time
Off Approver* is the current user; Validate needs its status **and** the current user is one of the type's *Notify HR*.
Each button keeps its status group and gets a second group joined by AND (`fixbtn`-style round trip, every other key
compared). Buttons: Time Off Approve `6b203434050e3b2a11d0dee3`, Validate `6b2034347b41a95eb722c93b`; Allocations Approve
`6b203439e65be97d24839011`, Validate `6b203439e65be97d24839013`.

**The four lookups behind them were made stored** (`strDefault` "10" → "00": Time Off `6b203249a62994a5e39a4ffa`,
`…4ffb`; Allocations `6b2032456833155b66a64716`, `…4717`; pinned saves, nothing else moved). With a display-only lookup the
condition never matched, whoever was set; a stored one follows its source at once.

| # | Erin's Time Off Approver · type's Notify HR | Approve · Validate (Time Off) | Approve · Validate (Allocations) |
|---|---|---|---|
| 21 | me · empty | on · off | on · off |
| 22 | me · me | on · on | on · on |
| 23 | empty · me | off · on | off · on |
| 24 | empty · empty | off · off | off · off |

All 8 as expected; Erin and *Paid (officer)* were put back as they were (both empty). **Set a Time Off Approver on every
employee and Notify HR on every type that needs an officer**, or nobody can approve. Odoo also lets any HR officer
approve; here an officer approves through Notify HR. Role *Time Off Officer* `f846c7b3-…` (no members) manages all of
Time Off. Mandatory days still do not bind officers differently (kept as built).
