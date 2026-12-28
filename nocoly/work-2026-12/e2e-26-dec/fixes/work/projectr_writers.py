"""which workflows write a field of a worksheet, and which workflows they start:  projectr_writers.py <worksheet id> <field id> [workflow id that should be started]"""
import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
from fixlib import _fn,_wf
ws,fid=sys.argv[1:3]; target=sys.argv[3] if len(sys.argv)>3 else ''
W=json.load(open('snap/wfindex.json')); W=list(W.values()) if isinstance(W,dict) else W
def one(w):
    try: raw=_fn.get_nodes(s,w['id'])
    except Exception as e: return None
    t=json.dumps(raw)
    if ws not in t: return None
    hit=[]
    for r in _fn.summarize_flow_nodes(raw,w['id'])['nodes']:
        if r.get('detached') or r['type']!=ACTION or r.get('action') not in('1','2',1,2): continue
        d=_fn.get_node_detail(s,w['id'],r['id'],ACTION); d=d.get('data',d)
        if d.get('appId')==ws or ws in json.dumps(d.get('selectNodeObj') or ''):
            f=[x for x in d.get('fields') or [] if x.get('fieldId')==fid]
            if f: hit.append((r['name'],r['action']))
    if not hit: return None
    c=s.api_call('process','getProcessConfig',{'processId':w['id']}) if False else None
    return w,hit
if __name__=='__main__':
    c=[w for w in W if w.get('on') in (True,'True')]
    with cf.ThreadPoolExecutor(8) as ex: R=[x for x in ex.map(one,c) if x]
    json.dump([(w['id'],w['name'],h) for w,h in R],open('fixes/work/projectr_writers.json','w'),ensure_ascii=False,indent=1)
    for w,h in R: say(w['id'],w['ws'],'|',w['name'][:80],'|',h[:4])
