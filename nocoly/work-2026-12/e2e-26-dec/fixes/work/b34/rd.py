"""Read-only: the raw settings of a workflow, one JSON file per workflow; and a compact text of it.
   rd.py <workflow id> [step name part ...]     without step names: the tree with the key settings of every step"""
import sys,json,re,base64,time,os,concurrent.futures as cf
sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from hap_cli.core.session import Session
from hap_cli.core import workflow as _wf, flow_node as _fn
s=Session.load('nocoly'); APP='6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9'
SKIP={'appList','flowNodeList','flowNodeAppDtos','addControls','selectNodeObj','relationControls','flowNodeMap','formulaMap','template','smsRelationList','accountList','processList','filedControls','controls'}
NM={}
def names(o):
    if isinstance(o,dict):
        i=o.get('controlId'); n=o.get('controlName')
        if i and n and i not in NM: NM[i]=n
        for v in o.values(): names(v)
    elif isinstance(o,list):
        for v in o: names(v)
def load(wid):
    raw=_fn.get_nodes(s,wid); rows=[r for r in _fn.summarize_flow_nodes(raw,wid)['nodes'] if not r.get('detached')]
    def one(r):
        for k in range(4):
            try: d=_fn.get_node_detail(s,wid,r['id'],r['type']); return r['id'],(d.get('data',d) if isinstance(d,dict) else d)
            except Exception as e: err=e; time.sleep(.5*(k+1))
        return r['id'],{'error':str(err)[:100]}
    with cf.ThreadPoolExecutor(6) as ex: det=dict(ex.map(one,rows))
    return raw,rows,det
OP={1:'is',2:'is not',3:'contains',4:'not contains',5:'starts',6:'ends',7:'NOT EMPTY',8:'EMPTY',9:'=',10:'!=',11:'<',12:'>',13:'<=',14:'>=',15:'between',16:'not between',17:'date is',18:'date is not',29:'ticked',30:'unticked',31:'HAS RELATION',32:'NO RELATION',33:'rel is',34:'rel is not',35:'rel in',36:'rel not in',37:'before',38:'after',39:'date >=',40:'date <=',43:'any of',44:'none of',45:'all of',48:'arr is'}
def sh(o,L=300):
    t=json.dumps(o,ensure_ascii=False); 
    for i,n in NM.items():
        if i in t: t=t.replace(i,'<'+n+'>')
    return t if len(t)<=L else t[:L]+'…'
def cond(c):
    """operateCondition / filters -> short text"""
    out=[]
    for g in c or []:
        gg=g if isinstance(g,list) else [g]; a=[]
        for x in gg:
            if isinstance(x,list): a.append('('+' & '.join(one(y) for y in x)+')')
            else: a.append(one(x))
        out.append(' & '.join(a))
    return ' || '.join(out)
def one(x):
    if not isinstance(x,dict): return str(x)[:60]
    v=[]
    for y in x.get('conditionValues') or []:
        if not isinstance(y,dict): v.append(str(y)); continue
        if y.get('controlId'): v.append(f"[{NOD.get(y.get('nodeId'),y.get('nodeName') or '?')[:26]}].{y.get('controlName') or NM.get(y['controlId'],y['controlId'])}")
        else:
            z=y.get('value'); z=z.get('value') if isinstance(z,dict) else z; v.append(repr(z)[:40])
    return f"[{NOD.get(x.get('nodeId'),'')[:26]}].{x.get('filedValue') or NM.get(x.get('filedId'),x.get('filedId'))} {OP.get(int(x.get('conditionId') or 0),x.get('conditionId'))} {','.join(v)}"
def cond2(c):
    out=[]
    for a in c or []:
        if isinstance(a,dict) and 'conditions' in a: out.append(f"{{{cond2(a['conditions'])}}}"+('' if a.get('spliceType')==1 else ' OR'))
        elif isinstance(a,list): out.append('('+' & '.join(one(y) if isinstance(y,dict) else str(y) for y in a)+')')
        elif isinstance(a,dict): out.append(one(a))
    return ' | '.join(out)
if __name__=='__main__':
    wid=sys.argv[1]; want=[x.lower() for x in sys.argv[2:]]
    i=_wf.get_publish_info(s,wid); raw,rows,det=load(wid)
    for d in det.values(): names(d)
    NOD={r['id']:r['name'] or '' for r in rows}
    c=s.workflow_call('process/getProcessConfig',{'processId':wid},method='GET'); c=c.get('data',c) if isinstance(c,dict) else c
    print(i['name'],'| on' if i['enabled'] else '| OFF','| status',i['publishStatus'],'| last',i['lastPublishDate'],'| config',{k:c.get(k) for k in ('executeType','triggerType','processIds','debugEvents','isSaveVariables') if c.get(k) not in (None,[],'')})
    for r in rows:
        d=det[r['id']]
        if want and not any(w in (r['name'] or '').lower() or w==r['id'] for w in want): continue
        print('  '*r['depth']+f"- {r['name']} ({r['type_name']}{' '+str(r['action']) if r.get('action') else ''}) {r['id']}")
        p='  '*r['depth']+'    '; t=r['type']
        if t==0: print(p+'triggerId',d.get('triggerId'),'fields',[NM.get(x,x) for x in d.get('assignFieldIds') or []],'| cond',cond2(d.get('operateCondition')))
        for k in ('operateCondition','conditions','filters'):
            if t!=0 and d.get(k): print(p+k+':',cond2(d[k])[:1200])
        if d.get('fields'):
            for f in d['fields']: print(p+'set',NM.get(f.get('fieldId'),f.get('fieldName') or f.get('fieldId')),'=',(f"[{NOD.get(f.get('nodeId'),f.get('nodeName') or '')[:30]}].{f.get('fieldValueName') or NM.get(f.get('fieldValueId'),f.get('fieldValueId'))}" if f.get('fieldValueId') else sh(f.get('fieldValue'),160)))
        for k in ('selectNodeId','subProcessId','executeType','execute','numberOfRecords','number','sorts','nextNodeId','isException','ifOr','unit','formulaValue','fieldValue','findFields','inputDatas','subProcessVariables','gatewayType','moveType'):
            v=d.get(k)
            if v in (None,'',[],{},0) : continue
            if k=='selectNodeId': v=NOD.get(v,v)
            if k=='nextNodeId': continue
            print(p+k+':',sh(v,420) if not isinstance(v,str) else v[:420])
        if t==14 and d.get('code'):
            code=d['code']
            try: code=base64.b64decode(code).decode()
            except Exception: pass
            print(p+'code:',len(code),'letters'); 
            if want: print(code)
