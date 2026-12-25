import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *; import hap_cli.core.page as PG, hap_cli.core.chart as CH, collections
W={}; r=s.api_call('HomeApp','GetApp',{'appId':APP,'getSection':True}); r=r.get('data',r); P=[]
def walk(l):
    for x in l or []:
        for w in x.get('workSheetInfo') or []: (P.append((w['workSheetName'],w['workSheetId'])) if w.get('type')==1 else W.__setitem__(w['workSheetId'],w['workSheetName']))
        walk(x.get('childSections'))
walk(r['sections']); ids={}
def tryit(f,*a,**k):
    for i in range(4):
        try: return f(*a,**k)
        except Exception as e: err=e; time.sleep(.5*(i+1))
    return {'err':str(err)[:100]}
def page(p): x=tryit(PG.get_page,s,p[1]); x=x.get('data',x) if isinstance(x,dict) else {}; return p,[c['value'] for c in x.get('components') or [] if c.get('type')==1 and c.get('value')]
def sheet(w):
    x=tryit(CH.list_charts,s,w); x=x.get('data',x) if isinstance(x,dict) else x; x=x.get('reports') or x.get('list') or [] if isinstance(x,dict) else x; return w,[c.get('id') or c.get('reportId') for c in x or [] if isinstance(c,dict)]
with cf.ThreadPoolExecutor(8) as ex:
    for p,l in ex.map(page,P): [ids.setdefault(i,('page',p[0])) for i in l]
    for w,l in ex.map(sheet,W): [ids.setdefault(i,('worksheet',W[w])) for i in l if i]
print('charts',len(ids),collections.Counter(v[0] for v in ids.values()),flush=True)
def one(i): x=tryit(CH.get_chart,s,i); return i,(x.get('data',x) if isinstance(x,dict) else x)
with cf.ThreadPoolExecutor(10) as ex: C=dict(ex.map(one,ids))
json.dump({'ids':ids,'charts':C},open('../dates/charts.json','w'),ensure_ascii=False); err=[i for i,x in C.items() if x.get('err')]; print('not read',len(err),flush=True)
DT={15,16}; n=collections.Counter(); ex1={}
def axes(x):
    out=[]
    for k in ('xaxes','split','rightY'):
        a=x.get(k); a=(a or {}).get('split') if k=='rightY' else a
        if isinstance(a,dict) and a.get('controlType') in DT: out.append((k,a))
    pt=x.get('pivotTable') or {}
    for k in ('lines','columns'):
        for a in pt.get(k) or []:
            if a.get('controlType') in DT: out.append((k,a))
    return out
for i,x in C.items():
    for k,a in axes(x): n[(k,a.get('particleSizeType'),str(a.get('showFormat')))]+=1; ex1.setdefault((k,a.get('particleSizeType'),str(a.get('showFormat'))),(ids[i][1],x.get('name')))
for k,v in sorted(n.items(),key=str): print(v,k,ex1[k])
print('charts with a date axis',sum(bool(axes(x)) for x in C.values()))
