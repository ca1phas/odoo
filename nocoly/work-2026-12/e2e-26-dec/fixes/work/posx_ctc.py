import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
from collections import Counter
W='6aa8a3b34a22ad87b728c4fe'; w=Sheet(W); f=lambda n: w.c(n)['controlId']
P=[c for c in w.controls if c['controlId'] in ('6aa8a452f363582dd37a50e2','6aa8a452f363582dd37a50e3')]; say([(c['controlName'],c['type']) for c in P])
rel=[(c['controlName'],c['controlId'],c['type']) for c in w.controls if c['type']==29 and c.get('dataSource')==W]; say('to itself',rel)
at=[c for c in w.controls if c['controlName'] in('Address Type','Type')]; say([(c['controlName'],c['controlId'],[(o['key'][-4:],o['value']) for o in c.get('options') or []]) for c in at])
rows=[]; i=1
while 1:
    r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':W,'pageSize':500,'pageIndex':i,'searchType':1,'status':1,'getType':7,'keyWords':'','filterControls':[],'sortControls':[]}); r=r.get('data',r); r=r['data'] if isinstance(r,dict) else r
    rows+=r; i+=1
    if len(r)<500: break
js=open('/home/user/odoo/nocoly/screens/pos-terminals.terminal-cashier-screen.jsx').read(); par=re.search(r"cParent: '([0-9a-f]{24})'",js).group(1)
one=lambda v:(json.loads(v) or [{}])[0].get('sid') if v else None
by={x['rowid']:x for x in rows}; S1,S2='6aa8a452f363582dd37a50e2','6aa8a452f363582dd37a50e3'; t=at[0]['controlId'] if at else None; opt={o['key']:o['value'] for o in at[0]['options']} if at else {}
c=Counter()
for x in rows:
    p=one(x.get(par)); 
    if p and p in by:
        own=bool(x.get(S1) or x.get(S2)); pa=bool(by[p].get(S1) or by[p].get(S2)); ty=opt.get((json.loads(x.get(t) or '[]') or [''])[0],'?'); c[(ty,'own' if own else 'no own','parent has' if pa else 'parent none','same' if x.get(S1)==by[p].get(S1) else 'differs')]+=1
say(len(rows),'contacts'); [say(k,n) for k,n in sorted(c.items(),key=str)]
