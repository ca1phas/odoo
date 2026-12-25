import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
W='6b2ad4f960452c88e555ba8b'; sh=Sheet(W,'DATES','dates'); have={c['controlName'] for c in sh.controls}
def f(n,t,adv=None,**k): return {'controlName':n,'type':t,'size':6,'fieldPermission':'111','advancedSetting':adv or {},**k}
L=[f('TEST date old',15,{'showformat':'0','showtype':'3'}),f('TEST date new',15,{'showformat':'DD/MM/YYYY#EN#','showtype':'3'}),f('TEST time old',16,{'showformat':'0','showtype':'1'}),f('TEST time new',16,{'showformat':'DD/MM/YYYY#EN#','showtype':'6','hour12':'1'}),f('TEST out',2,{},enumDefault=1,size=12)]
L=[x for x in L if x['controlName'] not in have]
if L: sh.add(L,'trial of the English date format, on the test worksheet only')
i={c['controlName']:c['controlId'] for c in sh.controls}; have=set(i)
D=[('d0','TEST date old'),('d1','TEST date new'),('t0','TEST time old'),('t1','TEST time new')]
join=' | '.join(f'${i[n]}$' for _,n in D)
M=[f('TEST joined',32,{},dataSource=join,size=12),f('TEST func',53,{'analysislink':'1','sorttype':'en'},enumDefault2=2,dataSource=json.dumps({'type':'mdfunction','expression':'CONCAT('+',"|",'.join(f'${i[n]}$' for _,n in D)+')','status':1}),size=12)]
M=[x for x in M if x['controlName'] not in have]
if M: sh.add(M,'trial of the English date format, on the test worksheet only')
for c in sh.controls:
    if c['controlName'].startswith('TEST ') : print(c['controlId'],c['type'],c['controlName'],{k:v for k,v in (c.get('advancedSetting') or {}).items() if k in('showformat','showtype','hour12')},(c.get('dataSource') or '')[:200])
