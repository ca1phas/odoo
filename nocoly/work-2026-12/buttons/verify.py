import sys,json,collections,concurrent.futures as cf; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/buttons')
from btnlib import *; import look
D='/tmp/claude-0/s/904649822862/scratchpad/buttons/'; B=json.load(open(D+'backup/all_before.json')); W={}
for b in B: W.setdefault(b['wsId'],b['ws'])
with cf.ThreadPoolExecutor(5) as ex: N=dict(zip(W,ex.map(buttons,W)))
old={b['btnId']:b for b in B}; new={x['btnId']:(w,x) for w,l in N.items() for x in l}; print('before',len(old),'now',len(new),'gone',[old[i]['name'] for i in old if i not in new],'added',[(W[new[i][0]],new[i][1]['name']) for i in new if i not in old])
bad=[]; look_bad=[]
for i,(w,x) in new.items():
    if i in old:
        a={k:v for k,v in old[i].items() if k not in('ws','wsId')}; d=[k for k in same(a,x) if k not in('color','icon')]
        if d: bad.append((W[w],x['name'],d))
    t=look.of(W[w],x['name']) if not x['name'].startswith('ZZ') else None
    if t and (x['color'],x['icon'])!=t: look_bad.append((W[w],x['name'],x['color'],x['icon']))
print('other settings changed:',bad); print('look not as planned:',look_bad)
json.dump([{'ws':W[w],'wsId':w,**x} for w,x in new.values()],open(D+'buttons_after.json','w'),ensure_ascii=False)
r=s.workflow_call('process/listAll',{'relationId':APP,'relationType':2,'processListType':1,'pageIndex':1,'pageSize':5000,'keyWords':''},method='GET'); json.dump(r,open(D+'proc_now.json','w'),ensure_ascii=False)
def flat(o):
    if isinstance(o,dict):
        if o.get('id') and 'enabled' in o: yield o
        for v in o.values(): yield from flat(v)
    elif isinstance(o,list):
        for v in o: yield from flat(v)
P={p['id']:p for p in flat(r)}; F={}
for f in ('flows.jsonl','flows2.jsonl'):
    for l in open('/tmp/claude-0/s/904649822862/scratchpad/dates/'+f,encoding='utf-8'): x=json.loads(l); F[x['id']]=x
print(len(P),'workflows, on',sum(bool(p['enabled']) for p in P.values()),'| switched since this afternoon:',[(P[i]['name'],P[i]['enabled']) for i in P if i in F and bool(F[i]['on'])!=bool(P[i]['enabled'])])
