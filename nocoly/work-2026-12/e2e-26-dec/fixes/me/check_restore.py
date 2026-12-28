"""Read-only, independent check of 28 Dec 11:10-11:28: is every field of the touched order lines and orders back to what it was?   check_restore.py lines|orders [part/parts]"""
import sys,json,time,re,collections,concurrent.futures as cf
sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft'); from fixlib import *
what=sys.argv[1]; a,b=(int(x) for x in (sys.argv[2] if len(sys.argv)>2 else '1/1').split('/')); B='/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work/b34/'
src=open(B+'lib.py').read(); ID={n:re.search(n+r"\s*[,=]|"+n,src) for n in ('ORDERS','LINES')}
sys.path.insert(0,B); import importlib.util as iu; sp=iu.spec_from_file_location('b34lib',B+'lib.py'); L=iu.module_from_spec(sp); sp.loader.exec_module(L)
WS=L.LINES if what=='lines' else L.ORDERS; R=sorted(json.load(open(B+('harm_full.json' if what=='lines' else 'harm_orders.json')))); R=R[a-1::b]
F0,F1='2026-12-28 11:10:50',(sys.argv[3] if len(sys.argv)>3 else '2026-12-28 11:32:00')
def logs(r):
    out=[]
    for p in range(1,12):
        for k in range(5):
            try: d=s.api_call('Worksheet','GetWorksheetOperationLogs',{'worksheetId':WS,'rowId':r,'pageIndex':p,'pageSize':100,'objectType':2}); break
            except Exception: time.sleep(1+k)
        else: raise SystemExit('history cannot be read: '+r)
        d=d.get('data',d); l=d.get('logs') or []; out+=l
        t=min([(g.get('operatContent') or g).get('createTime') or '9' for g in l] or ['0'])
        if len(l)<100 or t<F0: break
    return out
def norm(v):
    v='' if v is None else str(v).strip()
    try: x=round(float(v),2); return '' if v=='' else ('%f'%x).rstrip('0').rstrip('.')
    except ValueError: return v
def one(r):
    E=[]
    for g in logs(r):
        c=g.get('operatContent') or g; who=re.sub('<[^>]+>','',(g.get('opeartorInfo') or {}).get('fullname',''))
        for e in c.get('logData') or []: E.append((c.get('createTime') or '',who,e.get('name'),e.get('oldValue') if e.get('oldValue') not in(None,'') else e.get('oldText') or '',e.get('newValue') if e.get('newValue') not in(None,'') else e.get('newText') or ''))
    E.sort(key=lambda x:x[0]); T={}
    for x in E:
        if F0<=x[0]<F1: T.setdefault(x[2],[]).append(x)
    res=[]
    for x in E:
        if F0<=x[0]<F1 and (x[1].startswith('Sales - A service added') or x[1].startswith('Inventory - A changed line')): print('ALSO',r,x[0][11:19],x[1][:60],x[2],str(x[3])[:60],'->',str(x[4])[:60])
    for n,v in T.items():
        later=next((x for x in E if x[2]==n and x[0]>=F1),None); before=v[0][3]; after=later[3] if later else v[-1][4]
        res.append((n,norm(before)==norm(after),before,after,sorted({x[1] for x in v}),v[-1][0]))
    return r,res
C=collections.Counter(); bad=[]; W=collections.Counter()
with cf.ThreadPoolExecutor(8) as ex:
    for r,res in ex.map(one,R):
        C['records']+=1; C['records with a change in those minutes']+=bool(res)
        for n,ok,x,y,who,t in res:
            C['fields changed']+=1; C['back to the old value']+=ok
            for w in who: W[w[:60]]+=1
            if not ok: bad.append((n,r,x,y,t,who))
print(what,f'{a}/{b}',dict(C)); print('who wrote:',W.most_common(9)); k=collections.Counter(x[0] for x in bad); print('NOT back:',dict(k))
for n in k: print('  ',n,[(x[1][:8],str(x[2])[:50],'->',str(x[3])[:50],x[4][11:19],[w[:34] for w in x[5]][-2:]) for x in bad if x[0]==n][:3])
