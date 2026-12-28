"""all steps that make a record in Stock Move Lines, read live; does the step give the Date?  -> fixes/work/fy/makers.json"""
import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work')
from fy_lib import *
from fixlib import _wf,_fn
SML='6ac323960e590eb436fe2dd9'; DATE='6ac3239c0e590eb436fe2dea'; D='health/wfd/'
pl=tries(_wf.get_process_list,s,APP,page_size=0)['data']; json.dump(pl,open(f'{FIX}/work/fy/live.json','w'),ensure_ascii=False)
dump={f[:-5] for f in os.listdir(D) if f.endswith('.json')}; cut=time.strftime('%Y-%m-%d %H:%M:%S',time.gmtime(min(os.path.getmtime(D+f) for f in os.listdir(D) if f.endswith('.json'))+8*3600)); print('dump begins',cut)
def makes(d): return any(x.get('actionId') in('1','412') or True for x in d['det'].values() if x.get('appId')==SML)
cand=[]
for p in pl:
    i=p['id']
    if i in dump and p['lastModifiedDate']<cut:
        t=open(D+i+'.json',encoding='utf-8').read()
        if SML in t: cand.append(p)
    else: cand.append(p)
print(len(pl),'workflows,',len(cand),'to read live')
def rd(p):
    n=tries(_fn.get_nodes,s,p['id']); fm=(n.get('data',n)).get('flowNodeMap') or {}; out=[]
    for i,v in fm.items():
        if v.get('typeId')==6 and (v.get('appId')==SML) and str(v.get('actionId')) in('1',): 
            x=tries(_fn.get_node_detail,s,p['id'],i,6); x=x.get('data',x); f=[y for y in x.get('fields') or [] if y['fieldId']==DATE]; y=f[0] if f else {}
            given=bool(y.get('fieldValue') not in(None,'') or y.get('nodeId') or y.get('fieldValueId')); out.append(dict(wf=p['id'],name=p['name'],on=p['enabled'],last=p['lastModifiedDate'],step=i,step_name=v.get('name'),many=(x.get('selectNodeId') or ''),date=({k:y.get(k) for k in('fieldValue','nodeId','fieldValueId','nodeName','fieldValueName')} if given else None)))
    return out
with cf.ThreadPoolExecutor(8) as ex: R=[y for x in ex.map(rd,cand) for y in x]
json.dump(R,open(f'{FIX}/work/fy/makers.json','w'),ensure_ascii=False,indent=1)
print(len(R),'steps make a line in',len({r['wf'] for r in R}),'workflows;',sum(1 for r in R if r['date']),'give the Date')
for r in sorted(R,key=lambda r:(bool(r['date']),r['name'])): print('DATE ' if r['date'] else '  -  ','on ' if r['on'] else 'OFF',r['last'][5:16],r['name'][:66],'|',r['step_name'][:40],('| '+str(r['date'].get('nodeName') or r['date'].get('fieldValue'))[:20]+'>'+str(r['date'].get('fieldValueName') or r['date'].get('fieldValueId'))[:14]) if r['date'] else '')
