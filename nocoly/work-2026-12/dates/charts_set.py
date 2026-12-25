"""charts_set.py pilot | all      the date axis of the charts: showFormat 4 (2026/12/15) -> 3 (15/12/2026, months 12/2026); backup, read back, nothing else may differ"""
import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *; import hap_cli.core.chart as CH, copy, collections
J=json.load(open('../dates/charts.json')); ids,C=J['ids'],J['charts']; DT={15,16}
def data(x): return x.get('data',x) if isinstance(x,dict) else x
def get(i):
    for k in range(4):
        try: return data(CH.get_chart(s,i))
        except Exception as e: err=e; time.sleep(.6*(k+1))
    raise err
VOL={'updatedDate','createdDate','version','lastModifiedDate','account','controls','views','data','map','valueMap','permissionType','lastPublishDate','updateDate','modifiedDate'}
def clean(o):
    if isinstance(o,dict): return {k:clean(v) for k,v in o.items() if k not in VOL and v not in(None,'',[],{})}
    if isinstance(o,list): return [clean(x) for x in o]
    return o
def diff(a,b,p=''):
    if type(a)!=type(b): return [f'{p}: {str(a)[:60]} -> {str(b)[:60]}']
    if isinstance(a,dict): return [d for k in sorted(set(a)|set(b)) for d in diff(a.get(k),b.get(k),p+'.'+k)] if a!=b else []
    if isinstance(a,list): return ([f'{p}: {len(a)} -> {len(b)} entries'] if len(a)!=len(b) else [d for i,(x,y) in enumerate(zip(a,b)) for d in diff(x,y,p+f'[{i}]')]) if a!=b else []
    return [] if a==b else [f'{p}: {str(a)[:60]} -> {str(b)[:60]}']
def need(x): a=x.get('xaxes') or {}; return a.get('controlType') in DT and str(a.get('showFormat'))!='3'
def one(i):
    try:
        o=get(i)
        if not need(o): return i,'is right already',[]
        w=o.get('appId') or ''; b=f'{FIX}/backup/chart.{i}.{now():%d%H%M%S}.json'; json.dump(o,open(b,'w'),ensure_ascii=False); x=copy.deepcopy(o['xaxes']); x['showFormat']='3'
        CH.update_chart(s,report_id=i,app_id=w,worksheet_id=w,owner_app_id=APP,name=o.get('name'),extra={'xaxes':x}); n=get(i); d=[z for z in diff(clean(o),clean(n)) if z!='.xaxes.showFormat: 4 -> 3']; return i,'changed' if str((n.get('xaxes') or {}).get('showFormat'))=='3' else 'NOT STORED',d
    except Exception as e: return i,'ERR '+str(e)[:160],[]
L=[i for i,x in C.items() if need(x)]
if sys.argv[1]=='pilot':
    by={}
    for i in L: by.setdefault((C[i].get('reportType'),(C[i]['xaxes'] or {}).get('particleSizeType')),i)
    T=list(by.values())[:int(sys.argv[2]) if len(sys.argv)>2 else 4]; print('kinds',list(by)[:12])
else: T=L
print('to change',len(T),flush=True); n=collections.Counter()
with cf.ThreadPoolExecutor(1 if sys.argv[1]=='pilot' else 5) as ex:
    for i,st,d in ex.map(one,T):
        n[st[:10]]+=1
        if d or st!='changed' or sys.argv[1]=='pilot': print(ids[i][1],'|',C[i].get('name'),'|',i,'|',st,d[:5],flush=True)
print(dict(n))
