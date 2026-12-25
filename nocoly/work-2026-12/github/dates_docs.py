import re,sys
R='/tmp/claude-0/s/904649822862/scratchpad/pr2/clone/'
def rd(p): return open(R+p,encoding='utf-8').read()
def wr(p,t): open(R+p,'w',encoding='utf-8').write(t); print('written',p,len(t))
def one(t,a,b):
    assert t.count(a)==1,(t.count(a),a[:90]); return t.replace(a,b)
# ---- DATE-FORMATS
old=open('/tmp/claude-0/s/904649822862/scratchpad/pr2/DF.head.md',encoding='utf-8').read()
new='''# Date formats

**Rule since 25 December 2026 (Travis): every date in EMS is shown in English as DD/MM/YYYY, every date with a time as
DD/MM/YYYY hh:mm:ss AM/PM.** It replaces the rule of 15 December (2026-12-15, HH:mm), whose record stands below.

| Field | `showformat` | `showtype` | `hour12` | Shows |
|---|---|---|---|---|
| Date (15) | `DD/MM/YYYY#EN#` | `3` | | 25/12/2026 |
| Date & Time (16) | `DD/MM/YYYY#EN#` | `6` | `1` | 25/12/2026 06:30:15 PM |
| Roll-up (37) that gives a date | as its kind | as its kind | as its kind | right in lists and on cards; the *form* ignores it, so a function field stands there |
| Look-up (30) of a date | none | | | takes the form of its source |
| Date axis of a chart | `xaxes.showFormat` = `3` | | | 25/12/2026, a month 12/2026 |

`#EN#` keeps AM and PM in English when somebody uses HAP in Chinese. Stored values did not change: lists read through the API,
imports and exports of the API still use 2026-12-25 and 2026-12-25 18:30:15.

**A new date field:** `python3 nocoly/build/date_formats.py fields "<Worksheet>"` puts it right, `… check` shows what is not in
this form, `… charts` does the charts. Checked on 25 Dec, 21:35: 235 date fields on 78 worksheets and 616 charts, none left.

## 25 December 2026 · what was changed

| What | How many | Where |
|---|---:|---|
| Date and Date & Time fields | 221 on 77 worksheets | one save per worksheet, pinned to the version read; every other field compared before and after |
| Charts with a date axis | 227 of 616 | only `xaxes.showFormat`, 4 to 3 |
| Printed dates | 6 formulas | Orders *Printed expiration*; Invoices *Printed due date*; Purchase Orders *Printed date, arrival, ship date*; Manufacturing Orders *Printed date* |
| Stored print texts of invoices | 199 records | *Printed payments* and *Printed instalments*: "Paid on 2026-12-25" became "Paid on 25/12/2026" |
| Dates inside sentences | 14 workflows | see the list below |
| Own screens | 5 | Terminal Cashier Screen, Daily Sales Report, Sales Details, Product Availability, Scan Screen; also the Operation Deck |
| System times in lists | 3 | *Created On* in Lots & Serial Numbers and Label Prints is a function field now (`DATEADD($ctime$,"+0m",2)`); *Next Activity Deadline* on Leads stands beside its hidden roll-up |

Workflows whose text changed: *POS Sub - Is this session open too long?*, *Purchase - Send PO*, *Purchase - Send Reminder*, *Time
Off: a new request is counted, checked and routed*, *Invoicing - The other lock dates are checked*, *Invoicing Sub - Make a
statement of account*, *Timesheets - Work out a monthly timesheet*, *Test Connection*, *Invoicing Sub - What a document's print says
of its payments*, *Notify Activity Assignee*, *Notify Activity Reassignment*, *Invoicing - Make the closing entry of a tax return*,
*Bank Statements: a statement takes its place in the journal*, *Bank Statements - Load File*. *Invoicing - Move to Another Period*
changed too, because it stumbled over the new form. Names of documents made before keep their text ("UBNK Statement 2026-12-25").

## What was tested

- **Workflows read the fields differently now** (`BUILDING.md` › *Dates*), so all 138 code steps that receive a date were run outside
  the app with both forms, 55,200 comparisons: 5 differ, none of them harmfully. The engine's own steps (count, compare, add, difference,
  functions) gave the same in 12 pairs, copying a date between fields was right in 6 combinations, a start by date fired.
- **1,216 workflows** were read after the change: no failed run between 20:45 and 21:18.
- **23 business rules compare dates**; tried in the browser with a date (Projects) and a time (Maintenance Requests): the wrong value is
  refused with its message, the right one is saved.
- 33 worksheets and all 27 pages opened in the browser; a quotation, a purchase order and two invoices printed; the till, the reports
  and the scan screen opened; the 16 pages of the Operation Deck, 820 screens, without a fault.

## What cannot be changed, and what to know

- **HAP's own lines** keep HAP's form: "Today 18:11 … updated" above a record, the log, comments, messages.
- **Typing a time by hand:** type only `P` or `A`, HAP adds the M itself. `PM` typed out becomes `PMM` and the old value comes back
  without a word; so does a time without seconds or in 24 hours. Pasting the whole text, or choosing in the calendar, works.
- A longer time can be cut off on a narrow board card.
- To go back: `date_formats.py` keeps every worksheet's fields in `build/backups/`; the backups of 25 Dec and the workflow versions
  before the change are listed in `artifacts/ems-user-flow-test/repairs.json` (finding `DATES`).

---

# The earlier rule — 15 Dec 2026 (replaced on 25 Dec)
'''
assert old.startswith('# Date formats — 15 Dec 2026\n'); wr('nocoly/DATE-FORMATS-2026-12.md',new+old.split('\n',1)[1])
# ---- DECISIONS
t=rd('nocoly/DECISIONS.md'); a='| 15 Dec 2026 | **Owner, 15 Dec 2026: all dates 2026-12-15; date-times keep HH:mm.**'
t=one(t,a,a+' *(replaced on 25 Dec, next lines)*')
k=t.index('\n',t.index(a)); t=t[:k+1]+'''| 25 Dec 2026 | **Every date is shown in English as DD/MM/YYYY, every date with a time as DD/MM/YYYY hh:mm:ss AM/PM** (`DATE-FORMATS-2026-12.md`; `build/date_formats.py` checks it and puts new fields right) | The user, 25 Dec: "make sure all timedate field should all english, DD/MM/YYYY HH:MM:SS AM/PM". It counts for fields, charts, prints, sentences in messages, the own screens and the Operation Deck | user |
| 25 Dec 2026 | **The form is an own format with `#EN#`, not HAP's ready-made D/M/YYYY** | The ready-made one shows 5/1/2027 without zeros, turns AM/PM into 上午/下午 in a Chinese HAP, and hands `25/12/2026` to workflows, which code steps cannot read | Claude |
| 25 Dec 2026 | **Names of documents made before keep their old date text**, print texts of invoices were rewritten | A name may stand on a printed paper already; a print text is only used for the next print | Claude |
'''+t[k+1:]
t=t.rstrip('\n')+'''

## Role plan of the whole app and the role CEO (25 Dec 2026)

| Date | Decision | Why | By |
|---|---|---|---|
| 25 Dec 2026 | **All 30 roles are set after the plan in `worksheets/44-role-plan.md`**, and a role *CEO* is added: sees every module and every page of the Operation Deck, approves, changes nothing | The user, 25 Dec: "把这个计划upload去 github 然后跟着你的计划设置 / 添加一个 CEO 之类的" | user |
| 25 Dec 2026 | **No member was added to a role or taken out** | A role limits a colleague only once they are given it and are no administrator; who gets which role is the user's decision | user |
| 25 Dec 2026 | **A role is tested with *Select Role* on the user's own account, one role at a time, while nothing else runs** | It switches the whole account, the API included | Claude |
'''
wr('nocoly/DECISIONS.md',t)
# ---- BUILDING
t=rd('nocoly/BUILDING.md')
i=t.index('- **A date control made through the MCP must get `showformat "0"` and the right `showtype` after it is created**'); j=t.index('- **A rule on a parent can name a relation table\'s columns**',i); b=t[i:j]
b2='''- **A date control made through the MCP must get the app's form after it is created** (rule of 25 Dec 2026, `DATE-FORMATS-2026-12.md`):
  `python3 nocoly/build/date_formats.py fields "<Worksheet>"`. Date: showformat `DD/MM/YYYY#EN#`, showtype `3`; Date & Time: the same
  with showtype `6` and hour12 `1`. Until 25 Dec the app used `"0"` / `"3"` and `"0"` / `"1"`. Made outside the designer, a date control
  keeps whatever its route wrote: besides the'''
c=b.index('besides the\n'); b=b2+b[c+len('besides the'):]
t=t[:i]+b+t[j:]
t=t.rstrip('\n')+'''

### Dates (25 Dec 2026, tried with trial fields and trial workflows)

- **An own date format changes what a workflow reads.** With `DD/MM/YYYY#EN#` a Date reaches a step as `2026-12-25 00:00:00` and a Date &
  Time as `2026-12-25 18:30:15`; with format `0` they were `2026-12-25` and `2026-12-25 18:30`. With the ready-made D/M/YYYY (`3`) the
  step gets `3/2/2027`, which no date code can read safely. A code step that takes the first ten letters works with both. Text put
  together in a field of a step does not: `$journal$ Statement $date$` would end in 00:00:00. Make the day a text first:
  `CONCAT(RIGHT(CONCAT("0",DAY(x)),2),"/",RIGHT(CONCAT("0",MONTH(x)),2),"/",YEAR(x))`.
- **A look-up takes the form of its source. A roll-up has its own, but the record form ignores it** (lists and cards follow it): put a
  function field beside it and hide the roll-up.
- **HAP's system times (created, last modified) have a fixed form in lists.** A function field `DATEADD($ctime$,"+0m",2)` with
  `enumDefault2` 16 shows the same time in the app's form.
- **Word print templates follow the form of the field**; a text formula made for a print does not and needs its own change.
- **A chart's date axis** has its own setting, `xaxes.showFormat`: `4` = 2026/12/25, `3` = 25/12/2026 and 12/2026 for months.
- **The code of an own screen (custom field) runs its helpers outside the component too.** A helper written inside the component is not
  known to the functions below it: the sales report stayed empty with `ReferenceError` only in the browser's console (21:20, put right
  21:26). Look at every screen after a change of its code, and search the code for names that are not defined.
- **A step that shows a message on the screen (push, type 17) cannot be seen in the browser of a cloud session**: it comes over a web
  socket, which is refused there. The run history tells whether the step ran.
- **A save of all fields can bring back leftovers.** Saving *Locations* made two relation fields *Scrap* without a partner appear; they
  are hidden and renamed `ZZ obsolete – Scrap 1/2`. Compare the number of fields before and after each save.
- **What a role gets from HAP differs from what an administrator gets**: `worksheets/44-role-plan.md` › *HAP answers a role differently*.
'''
wr('nocoly/BUILDING.md',t)
