"""as on a slow app: the tax ids of a credit note's lines are taken off again just before it is confirmed; and a tax changed 0.5 s before Confirm"""
import sys; sys.argv=['x']; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work')
from fy_b13 import *
def off(l): s.api_call('Worksheet','UpdateWorksheetRow',{'worksheetId':LINES,'appId':APP,'rowId':l['rowid'],'newOldControl':fields(LINES,{'Tax ids':None}),'triggerWorkflow':False})
def slow(k):
    lab=f'slow{now():%H%M}{k}'; d=make('inv',lab,k); time.sleep(7); press(INV,'Confirm',d); t=time.time()
    while time.time()-t<80 and not right(look(d)): time.sleep(3)
    upd(INV,d,{'Make a new draft to correct':'1'}); time.sleep(1); press(INV,'Credit Note',d); t=time.time(); c=None; blanked=0
    while time.time()-t<60:
        L=linked(INV,'Reversal of',d); c=L[0]['rowid'] if L else None
        if c:
            ls=linked(LINES,'Invoice',c)
            if val(INV,'Status',one(INV,c))!='Draft': break
            for l in ls:
                if val(LINES,'Tax ids',l): off(l); blanked+=1
        time.sleep(.6)
    t=time.time()
    while time.time()-t<60 and not (right(look(c)) and look(d)['pay']=='Reversed'): time.sleep(3)
    r=look(c); return ('RIGHT' if right(r) and look(d)['pay']=='Reversed' else 'WRONG'),f'tax ids taken off {blanked} times before the confirmation',{x:r[x] for x in('number','status','items','debit','ids','why')},look(d)['pay']
def changed(k):
    lab=f'chg{now():%H%M}{k}'; d=make('inv',lab,k); time.sleep(12); ls=linked(LINES,'Invoice',d); other=J['other']
    for l in ls: upd(LINES,l['rowid'],{'Taxes':other})
    time.sleep(.5); press(INV,'Confirm',d); t=time.time()
    while time.time()-t<60 and look(d)['status']!='Posted': time.sleep(2)
    time.sleep(8); it=linked(JI,'Journal Entry',d); return look(d)['status'],[(val(JI,'Label',i)[:16],val(JI,'Debit',i),val(JI,'Credit',i),val(JI,'Account',i)[:34],'taxes',val(JI,'Taxes',i)[:20],'tax',val(JI,'Originator Tax',i)[:12]) for i in it]



with cf.ThreadPoolExecutor(3) as ex: f1=[ex.submit(slow,k) for k in (1,2)]; f2=ex.submit(changed,3); [print(x.result()) for x in f1]; print(f2.result())
