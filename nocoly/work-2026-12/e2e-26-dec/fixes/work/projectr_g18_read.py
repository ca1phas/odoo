"""read the guard of the 18 older buttons (E2E-SVC-B4): which steps, which conditions, which code.  Nothing is changed."""
import sys; sys.path[:0]=['/tmp/claude-0/s/540252497051/scratchpad/uft','/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work']
from financer_guard import *
from fixlib import _fn, _wf, _clean
L=re.findall(r'^- \*\*E2E-SVC-B4\*\* · (.+?) `([0-9a-f]{24})`',open(f'{FIX}/REPAIRS.md').read(),re.M)
def b64(c):
    try: return base64.b64decode(c).decode()
    except Exception: return c or ''
def one(x):
    n,w=x; i=wf_info(w); v=i['version']; rows=[r for r in _fn.summarize_flow_nodes(_fn.get_nodes(s,v),v)['nodes'] if not r.get('detached')]; R={}
    for r in rows: R.setdefault(r['name'],r)
    o=dict(name=n,id=w,info=i,steps=len(rows)); miss=[k for k in (MOM,NOTE,NOW,BEF,SEC,ASK) if k not in R]; o['miss']=miss
    if BEF in R:
        d=det(v,R[BEF]['id'],R[BEF]['type']); o['bef']=[[(c['filedId'],c.get('filedValue'),c['conditionId'],[ (z.get('nodeId','')[-4:],z.get('controlId'),z.get('value') if not isinstance(z.get('value'),dict) else z['value'].get('key')) for z in c['conditionValues']]) for c in g] for f in d['filters'] for g in f['conditions']]
    if SEC in R: d=det(v,R[SEC]['id'],CODE); o['sec']=b64(d['code']); o['in']=[(k['name'],k['value']) for k in d['inputDatas']]
    if NOTE in R: d=det(v,R[NOTE]['id'],ACTION); o['note']=[(x['fieldId'][-6:],x['fieldValue'][:90]) for x in d['fields']]
    return o
if __name__=='__main__':
    with cf.ThreadPoolExecutor(4) as ex: O=list(ex.map(one,L))
    json.dump(O,open(f'{FIX}/work/projectr_g18.json','w'),ensure_ascii=False,indent=1)
    say(len(O),'workflows'); f=O[0]; say(f['name'],f['steps'],f['miss']); say('before:',json.dumps(f['bef'],ensure_ascii=False)); say('in:',f['in']); say('note:',f['note']); say(f['sec'][:1500])
    import collections
    G=collections.defaultdict(list)
    for o in O: G[(o.get('sec'),json.dumps([[c[:3] for c in g] for g in o.get('bef',[])]),str([a for a,_ in o.get('in',[])]),tuple(o['miss']))].append(o)
    for k,l in G.items(): say(len(l),'alike | missing',k[3],'| cond',k[1][:300],'| in',k[2],'| sec len',len(k[0] or '')); [say('   ',o['name'],o['id'][-6:],'|',o['info']['last'],o['info']['by'][:12],'status',o['info']['status'],'on',o['info']['on'],'|',o['steps'],'|',[n for i,n in o.get('note',[]) if 'press' in n][:1]) for o in l]
