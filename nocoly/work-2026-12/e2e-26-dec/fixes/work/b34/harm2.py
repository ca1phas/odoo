"""All history entries since the fault on the 1,000 lines it touched; kept in harm_full.json"""
import sys; sys.argv=['x','none']
from harm import *
import collections
R0=json.load(open(P.replace('lines','logs'))); hit=[r for r,o in R0.items() if any(e[2]=='Reprice token' and e[0][11:]=='11:11:42' for e in o)]; print('lines',len(hit))
def one(r):
    o=[]
    for p in (1,2):
        for k in range(4):
            try: d=s.api_call('Worksheet','GetWorksheetOperationLogs',{'worksheetId':LINES,'rowId':r,'pageIndex':p,'pageSize':50,'objectType':2}); d=d.get('data',d); break
            except Exception as e: time.sleep(1); d={}
        l=d.get('logs') or []
        for g in l:
            c=g.get('operatContent') or g; t=c.get('createTime') or ''
            if t<W0: continue
            who=re.sub('<[^>]+>','',(g.get('opeartorInfo') or {}).get('fullname',''))
            for e in c.get('logData') or []: o.append([t,who,e['name'],str(e.get('oldText') or e.get('oldValue') or ''),str(e.get('newText') or e.get('newValue') or ''),str(e.get('oldValue') or ''),str(e.get('newValue') or ''),e.get('id'),c.get('type')])
        if len(l)<50 or (l and (l[-1].get('operatContent') or {}).get('createTime','')<W0): break
    return r,sorted(o)
with cf.ThreadPoolExecutor(12) as ex: R=dict(ex.map(one,hit))
json.dump(R,open(P.replace('harm_lines','harm_full'),'w'),ensure_ascii=False)
c=collections.Counter(); d=collections.Counter()
for r,o in R.items():
    for e in o:
        k=(e[1][:46],e[2]); c[k]+=1; d[k]+= e[5]!=e[6] or e[3]!=e[4]
for k,v in sorted(c.items(),key=lambda t:-t[1]): print(v,'of them different',d[k],k)
