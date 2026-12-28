import sys,datetime; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work/mrpy')
from rec import *
MO='Manufacturing Orders'; w=ws_id(MO)
c=[x for x in ctrls(MO) if x['controlName']=='Deadline'][0]; print('Deadline',c['type'],{k:v for k,v in (c.get('advancedSetting') or {}).items() if k in('showtype','showformat','timezone')})
R=[]; p=1
while True:
    d={'worksheetId':w,'viewId':w,'appId':APP,'pageIndex':p,'pageSize':500,'status':1,'sortControls':[],'notGetTotal':True,'searchType':1,'keyWords':'','filterControls':[]}
    r=s.api_call('Worksheet','GetFilterRows',d); r=r.get('data',r); l=(r.get('data') if isinstance(r,dict) else r) or []; R+=l; p+=1
    if len(l)<500: break
now=(datetime.datetime.utcnow()+datetime.timedelta(hours=8)).strftime('%Y-%m-%d %H:%M:%S'); st=cid(MO,'State'); dl=c['controlId']; op={x['key']:x['value'] for x in [q for q in ctrls(MO) if q['controlId']==st][0]['options']}
o=[]
for r in R:
    n=''.join(op.get(k,k) for k in json.loads(r.get(st) or '[]'))
    if n in('Confirmed','In Progress','To Close') and r.get(dl): o.append((r[dl],n,named(MO,r).get('Reference'),named(MO,r).get('Source')))
print('now',now,'| open with a deadline',len(o),'| before now',sum(x[0]<now for x in o),'| before today',sum(x[0]<now[:10] for x in o))
for x in sorted(o): 
    if now[:10]<=x[0]<now: print('  today, passed:',x)
