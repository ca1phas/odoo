from rolemat import *
import io,contextlib
short={'Purchase User':'PurU','Purchase Administrator':'PurA','Manufacturing User':'MrpU','Manufacturing Administrator':'MrpA','Maintenance Manager':'Mnt','Project User':'PrjU','Project Administrator':'PrjA','Timesheets - Own Timesheets':'TsO','Timesheets - All Timesheets':'TsAll','Timesheets Administrator':'TsAdm','Expenses - Team Approver':'ExT','Expenses - All Approver':'ExAll','Expenses Administrator':'ExAdm','Accounting Administrator':'AccA','Accountant':'Acct','Invoicing':'Inv','Accounting Read-only':'AccR','Salesperson - Personal Pipeline':'SalP','Sales Manager':'SalM','POS Cashier':'PosC','POS Manager':'PosM','Inventory User':'StkU','Inventory Administrator':'StkA','HR Officer':'HrO','Employee':'Emp','Time Off Officer':'ToO','Recruiter':'Rec','Fleet Manager':'Flt','Member':'Mem'}
import sys
want=sys.argv[1:] 
sec=None
for m in menu:
    if m['type']!=0: continue
    if want and m['section'] not in want: continue
    if m['section']!=sec: sec=m['section']; print('\n###',sec)
    out=[]
    for n,s in short.items():
        c=code(M[n].get(m['id'],(0,0,0,False,0,0)))
        if c!='-' and n!='Member': out.append(f"{s}:{c}")
    mem=code(M['Member'].get(m['id'],(0,0,0,False,0,0)))
    st={1:'',2:' (HIDDEN)',3:' (mobile only)',4:' (PC only)'}.get(m['status'],str(m['status']))
    print(f"{m['name']}{' ›'+m['child'] if m['child'] else ''}{st} | {' '.join(out) or 'NOBODY'} | Mem:{mem}")
