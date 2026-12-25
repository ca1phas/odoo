"""The document for the team: nocoly/worksheets/44-role-plan.md and build/roles-2026-12-25.json (every setting, before and after)"""
import sys,os,json,copy,collections; sys.argv=['x','none']
from roles_set import *; from rl import diff as dd
DONE=os.environ.get('DONE',''); TESTS=('\n'+open(os.environ['TESTS'],encoding='utf-8').read()) if os.environ.get('TESTS') else ''; OUT=os.environ['OUT']
word=lambda x: 'closed' if not x[0] else ('own records: ' if x[0]==1 else 'team: ' if x[0]==2 else '')+'see'+(', add' if x[1] else '')+((', change'+(' own' if x[2]==1 and x[0]==3 else '')) if x[2] else '')+(', delete' if x[3] else '')
t=lambda h,rows: '| '+' | '.join(h)+' |\n|'+'---|'*len(h)+'\n'+''.join('| '+' | '.join(r)+' |\n' for r in rows)
EN={'收银员扫得到整包的条码':'A pack can be scanned at the till','生产时可以登记报废的材料':'Material scrapped in production can be booked','维护主管可以在维修申请上排活动':'Activities can be planned on a maintenance request','排活动时要看活动类型':'Needed to plan an activity','销售员工作中可以自己加标签':'Tags are made while working, as in Odoo','招聘要看来源、渠道和雇用类型':'Applicants and jobs use them','人事要看员工开哪辆公司车':'The employee form names the vehicles','财务付款前可以核对有没有收到货':'To see whether goods came in before a bill is paid','供应商的银行账户只由财务修改，避免付错钱':'Vendor bank details are changed by finance only','供应商价格由采购和产品负责人维护':'Purchasing and the product manager keep vendor prices','销售价格只由销售经理和产品负责人改':'Sales prices belong to the sales manager and the product manager','审批报销不需要修改别人的工时和成本':'An approver needs no right to change other people\'s hours and costs'}
def rows(kind): return [[', '.join(f'*{l}*' for l in ls),', '.join(rs),word(v),EN[w]] for k,w,rs,ls,v in CH if k==kind]
by=collections.OrderedDict()
for (s,b,_),r in CLOSE.items(): by.setdefault((s,tuple(r)),[]).append(b)
seeC=len(ceo.lists(W))-0
md=f'''# 44 · Role permissions of the whole app — plan of 25 December 2026

| | |
|---|---|
| Asked by | Travis, 25 Dec 2026: a role plan for "每一张worksheet 全部整个app"; then "把这个计划upload去 github 然后跟着你的计划设置 添加一个 CEO 之类的" |
| Status | {DONE or 'Plan approved; the settings are being made on the evening of 25 Dec 2026. Please leave the roles alone until the claim in `CLAIMS.md` is gone.'} |
| Page | `nocoly/artifacts/ems-role-plan/index.html` (opens with a double click, in Chinese): every worksheet by every role, one role at a time, pages, buttons. Data: `data.json` beside it |
| Every setting | `nocoly/build/roles-2026-12-25.json`: per role each setting that changes, before and after. This is also the way back |
| Reference | [19.0] `security/ir.model.access.csv` and implied groups in `addons/`, and the owner's decisions of September (`DECISIONS.md`); how the older roles were made: `40-module-roles.md` |

**No role limits anybody yet.** The settings count from the day a colleague is given a role of this list and nothing more. That
is Travis's decision; this work adds and removes no members.

## 1 · What was read

204 worksheets (test tables and *Operation Deck* left out), 26 pages, 30 roles: 6,120 cells. A cell is what really counts: the
role's right **and** the worksheet's own switch (New is off on 30 worksheets, Delete on 122). {len(diff)} cells change, {sum(r=='Member' for r,i in diff)} of them
in the default role *Member*.

## 2 · New role: CEO

Sees {seeC} worksheets with all their views, 24 pages (not *Settings* and *MyInvois Setup*) and the 16 pages of the Operation Deck.
Adds, changes and deletes nothing, except own *Activities* and *Accounting Reports* (a report is made by adding it, as for
*Accounting Read-only*). Buttons open: *Approve Order* on purchase orders, *Approve* and *Refuse* on expenses, *Approve*,
*Validate* and *Refuse* on time off and allocations (these show only to the approver named on the request), and the buttons that
only jump to a list. Closed: *Employee Versions* (contracts, wages), *Personal Stages*, *Number Sequences*, *Number Tickets* and the
63 private fields of *Employees*, as for every role but *HR Officer*. For own time off and expenses the person also gets *Employee*.

## 3 · Tightened

{t(['Worksheet','Role','Becomes','Why'],[['64 worksheets, 6 pages','Member','4 worksheets: *Contacts*, *Products*, *Product Variants* (see), *Activities* (own)','People without a job role saw every order, lead and stock line and could add taxes and warehouses']]+rows('收紧'))}
## 4 · Opened

{t(['Worksheet','Role','Becomes','Why'],rows('开放'))}
## 5 · What was made on 25 December

New views and pages are closed to every role until somebody opens them; new buttons are open to everybody who can open the record.

{t(['Operation Deck page','Roles'],[[k,', '.join(r for r in v)] for k,v in DECK.items()])}
CEO: all of them.

{t(['New view or page','Roles'],[[f'*{a}* › {b}',', '.join(r)] for (a,b),r in VIEWS.items()]+[['*Expenses Analysis*',', '.join(RP.PAGES['Expenses Analysis'])]])}
{t(['Worksheet','New button','Closed for'],[[f'*{s}*',', '.join(b),', '.join(r)+(', '+', '.join(EXP) if s=='Analytic Lines' else '')] for (s,r),b in by.items()])}
A button that makes a record of another worksheet (*Create Repair*, *Debit Note*, *Create Bill*) is open only to roles that may add that record.

## 6 · What stays

- Delete: 122 worksheets have it off for everybody; else as before. No role gets a new right to delete, but the two POS roles may
  delete a payment of an order that is not paid yet, in *POS Payments* › Unpaid Orders only (POS-B13).
- Export: only *Accounting Administrator*. Import and public sharing: no role.
- Decided in September: *Accountant* may change *Journals*; the accounting roles may add *Orders*; *States* and *Contact Tags* belong to accounting.
- Private employee data: *HR Officer* only.

## 7 · Things to know

- A list that is opened to a role brings all its buttons open. Copy the closed buttons from a role that already looks at the list.
- The Operation Deck reads a list for a role only through a view the role may open, because the app keeps Odoo's record rules in
  views (private projects, bills only for purchasing, hours only for the timesheet roles).
- **HAP answers a role differently from an administrator** (found by testing, 25 Dec 2026):
  - A request with the worksheet's own id as view is refused (code 7). Ask through a view that is open to the role.
  - A board, and a table with a grouping, answers with *groups*, not with records, and shows only one group unless
    `relationWorksheetId` and `kanbanSize` are sent. The same view asked with `getType 7` gives plain records, only the role's own;
    their number comes from `GetFilterRowsTotalNum` without a type.
  - `GetWorksheetInfo` answers "yes" for a worksheet of which the role may open no view: look at `views`, not at the code.
  - A changed role reaches a browser that still holds the old data only after a refused request or a reload.
{TESTS}'''
os.makedirs(OUT+'/nocoly/worksheets',exist_ok=True); os.makedirs(OUT+'/nocoly/build',exist_ok=True); open(OUT+'/nocoly/worksheets/44-role-plan.md','w',encoding='utf-8').write(md)
val=lambda v: json.loads(v) if isinstance(v,str) and v[:1] in '[{"' else v
rec={}
for r in M:
    x=dd(M[r],target(r,copy.deepcopy(M[r]))); rec[r]=[[' › '.join(k),val(a),val(b)] if not isinstance(a,list) else [' › '.join(k),[json.loads(y)['buttonId'] for y in a],[json.loads(y)['buttonId'] for y in b]] for k,(a,b) in sorted(x.items(),key=lambda z:str(z[0]))]
p=OUT+'/nocoly/build/roles-2026-12-25.json'; open(p,'w',encoding='utf-8').write('{\n'+',\n'.join(json.dumps(r)+': [\n'+',\n'.join('  '+json.dumps(y,ensure_ascii=False) for y in l)+'\n]' for r,l in rec.items())+'\n}\n'); json.load(open(p)); print('document',len(md),'settings',sum(map(len,rec.values())),os.path.getsize(p)//1024,'KB')
