import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *; from fixlib import _ws
def dmy(t): return f'CONCAT(RIGHT(CONCAT("0",DAY({t})),2),"/",RIGHT(CONCAT("0",MONTH({t})),2),"/",YEAR({t}))'
def tim(t): return f'CONCAT(RIGHT(CONCAT("0",IF(MOD(HOUR({t}),12)==0,12,MOD(HOUR({t}),12))),2),":",RIGHT(CONCAT("0",MINUTE({t})),2),IF(HOUR({t})<12," AM"," PM"))'
def orig(t): return f'IF(CONCAT({t},"")=="","",{dmy(t)})'
P=[('Orders','Printed expiration','Expiration',lambda e,d:e.replace(f',{d},"")',f',{dmy(d)},"")')),('Invoices','Printed due date','Due Date',lambda e,d:e.replace(f',{d},"")',f',{dmy(d)},"")')),
 ('Purchase Orders','Printed date',('Confirmation Date','Order Deadline'),lambda e,a,b:e.replace(f'LEFT(CONCAT({a},""),10)',dmy(a)).replace(f'LEFT(CONCAT({b},""),10)',orig(b))),
 ('Purchase Orders','Printed arrival','Expected Arrival',lambda e,d:e.replace(f'LEFT(CONCAT({d},""),10)',orig(d))),('Purchase Orders','Printed ship date','Expected Arrival',lambda e,d:e.replace(f'LEFT(CONCAT({d},""),10)',dmy(d))),
 ('Manufacturing Orders','Printed date','End',lambda e,d:e.replace(f'LEFT(CONCAT({d},""),16)',f'CONCAT({dmy(d)}," ",{tim(d)})'))]
def plan():
    out=[]
    for w,n,d,fn in P:
        sh=Sheet(w,'DATES','dates'); c=sh.c(n); ds=json.loads(c['dataSource']); e=ds['expression']; ids=[f"${sh.c(x)['controlId']}$" for x in ([d] if isinstance(d,str) else d)]; ne=fn(e,*ids); out.append((sh,c,ds,e,ne))
    return out
if __name__=='__main__':
    if sys.argv[1]=='plan':
        for sh,c,ds,e,ne in plan(): print(sh.name,'›',c['controlName'],c['controlId'],'changes' if e!=ne else 'NOTHING TO CHANGE'); 
        T=Sheet('6b2ad4f960452c88e555ba8b','DATES','dates'); t=f"${T.c('TEST time new')['controlId']}$"
        if 'TEST print' not in [c['controlName'] for c in T.controls]: T.add([{'controlName':'TEST print','type':53,'size':12,'enumDefault2':2,'fieldPermission':'111','advancedSetting':{'analysislink':'1','sorttype':'en'},'dataSource':json.dumps({'type':'mdfunction','expression':f'CONCAT({dmy(t)}," ",{tim(t)})','status':1})}],'trial of a printed date')
        I={c['controlName']:c for c in T.controls}; cell=lambda n,x:{'controlId':I[n]['controlId'],'type':I[n]['type'],'value':x,'controlName':n}
        for v in ('2026-02-03 00:05:40','2026-11-23 12:30:00','2026-12-25 23:59:59'):
            r=s.api_call('Worksheet','AddWorksheetRow',{'worksheetId':T.id,'appId':APP,'projectId':'f887b7cc-6832-416c-8e7e-c730aec70a21','receiveControls':[cell('Name','TEST DATES '+v),cell('TEST time new',v)]}); d=r.get('data',r); rid=d.get('data',d)['rowid']; time.sleep(1.5)
            g=s.api_call('Worksheet','GetRowDetail',{'worksheetId':T.id,'rowId':rid,'getType':1,'appId':APP}); g=g.get('data',g); print(v,'->',json.loads(g['rowData']).get(I['TEST print']['controlId']))
    else:
        for w in dict.fromkeys(p[0] for p in P):
            sh=Sheet(w,'DATES','dates'); ch={}
            for w2,n,d,fn in P:
                if w2!=w: continue
                c=sh.c(n); ds=json.loads(c['dataSource']); e=ds['expression']; ids=[f"${sh.c(x)['controlId']}$" for x in ([d] if isinstance(d,str) else d)]; ne=fn(e,*ids)
                if ne==e: print(w,n,'nothing to change'); continue
                ch[c['controlId']]={'dataSource':json.dumps({**ds,'expression':ne},ensure_ascii=False)}
            if ch: sh.change(ch,'Printed dates are written DD/MM/YYYY (Travis, 25 Dec)')
