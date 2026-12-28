"""What the fault changed on the orders of the touched lines (28 Dec, 11:11 to 11:26); harm_orders.json keeps the first old value of each field"""
import sys; sys.argv=['x','none']
from log import *; import collections
B='/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work/b34/'; R=json.load(open(B+'harm_full.json')); W0='2026-12-28 11:11:25'
out={}; p=1; own=set(R); O_='6ab0c740e43d174ab37535b1'; ords={}
while True:
    r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':LINES,'viewId':LINES,'appId':APP,'pageIndex':p,'pageSize':1000,'status':1,'filterControls':[],'sortControls':[{'controlId':'ctime','isAsc':True,'datatype':16}],'notGetTotal':True}); r=r.get('data',r); r=r if isinstance(r,list) else r.get('data')
    for x in r:
        if x['rowid'] in own:
            for i in ids(x.get(O_)): ords.setdefault(i,[]).append(x['rowid'])
    p+=1
    if len(r)<1000 or p>3: break
print('orders of the touched lines',len(ords),'lines found',sum(map(len,ords.values())))
def one(r):
    o=[]
    for p in (1,2,3):
        for k in range(4):
            try: d=s.api_call('Worksheet','GetWorksheetOperationLogs',{'worksheetId':ORDERS,'rowId':r,'pageIndex':p,'pageSize':50,'objectType':2}); d=d.get('data',d); break
            except Exception as e: time.sleep(1); d={}
        l=d.get('logs') or []
        for g in l:
            c=g.get('operatContent') or g; t=c.get('createTime') or ''
            if t<W0: continue
            who=re.sub('<[^>]+>','',(g.get('opeartorInfo') or {}).get('fullname',''))
            for e in c.get('logData') or []: o.append([t,who,e['name'],str(e.get('oldText') or e.get('oldValue') or ''),str(e.get('newText') or e.get('newValue') or ''),str(e.get('oldValue') or ''),str(e.get('newValue') or ''),e.get('id'),c.get('type')])
        if len(l)<50 or (l and (l[-1].get('operatContent') or {}).get('createTime','')<W0): break
    return r,sorted(o)
with cf.ThreadPoolExecutor(12) as ex: Q=dict(ex.map(one,ords))
json.dump(Q,open(B+'harm_orders.json','w'),ensure_ascii=False)
c=collections.Counter(); d=collections.Counter()
for r,o in Q.items():
    for e in o: k=(e[1][:50],e[2]); c[k]+=1; d[k]+= (e[5]!=e[6] or e[3]!=e[4])
for k,v in sorted(c.items(),key=lambda t:-t[1])[:40]: print(v,'different',d[k],k)
print('orders with an entry',sum(1 for o in Q.values() if o))
