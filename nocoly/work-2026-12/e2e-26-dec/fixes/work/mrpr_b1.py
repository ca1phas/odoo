"""E2E-MRP-B1: a record saved on the form with Active unticked stays off.  mrpr_b1.py "<Worksheet>" [--publish]
   1. hidden field Made on the Form (Service), ticked by the form's default (the same as on Attribute Values)   2. the workflow that fills defaults starts only when that box is empty"""
import json,sys,copy; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft'); sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work')
from fixlib import *
from fixlib import _fn,_wf,_ws
from mrpr_b1_list import WF
FN='Made on the Form (Service)'; LANE='mrpr'; F='E2E-MRP-B1'
def marker(ws):
    w=Sheet(ws,F,LANE); l=[c for c in w.controls if c['controlName']==FN]
    if l: say('  field is there',l[0]['controlId'],l[0]['fieldPermission']); return l[0]['controlId']
    src=Sheet('Attribute Values').c(FN); al='x_'+re.sub(r'[^a-z]+','_',ws.lower()).strip('_')+'__made_on_form'
    new={'controlName':FN,'type':36,'size':6,'row':src['row'],'col':1,'fieldPermission':'011','alias':al,'desc':'Ticked by itself on every record that is added on the form. A record brought in from a file does not have it.','advancedSetting':copy.deepcopy(src['advancedSetting'])}
    w.add([new],'hidden box that says a record was made on the form'); c=w.c(FN)
    bad=[k for k,v in new.items() if k not in('row','col','advancedSetting') and c.get(k)!=v]+[k for k,v in new['advancedSetting'].items() if (c.get('advancedSetting') or {}).get(k)!=v]
    say('  read back',c['controlId'],'perm',c['fieldPermission'],'alias',c['alias'],'differs in',bad)
    if bad: raise Stop('the field was stored differently')
    return c['controlId']
def also(cond,mid):
    """one more condition in every group that asks for Active not ticked"""
    n=0
    for g in cond:
        a=[c for c in g if c.get('filedValue')=='Active' and str(c.get('conditionId'))=='30']
        if a and not any(c.get('filedId')==mid for c in g):
            c=copy.deepcopy(a[0]); c.update(filedId=mid,filedValue=FN,advancedSetting=None); g.append(c); n+=1
    return n
def run(ws,publish):
    say('==',ws); mid=marker(ws); f=Flow(WF[ws],F,LANE)
    try:
        st=f.rows[0]
        if st['type']!=START: raise Stop('first step is no start')
        name=st['name']; d=f.d(st['id']); n=[0]
        if any(c.get('filedValue')=='Active' for g in d.get('operateCondition') or [] for c in g):
            def ch(x): n[0]=also(x['operateCondition'],mid)
            f.set(st['id'],ch)
        else:
            b=[i for i,r in f.nodes.items() if any(c.get('filedValue')=='Active' and str(c.get('conditionId'))=='30' for g in f.det[i].get('conditions') or [] for c in g)]
            if len(b)!=1: raise Stop(f'{len(b)} branches ask for Active')
            name=f.nodes[b[0]]['name']
            def ch(x): n[0]=also(x['conditions'],mid)
            f.set(b[0],ch)
        if not n[0]: f.drop(); return
        if publish: v=f.publish([name],'A record saved on the form with Active unticked stays off; only a record made without the form gets the defaults'); live(ws,mid)
        else: f.diff(); f.drop()
    except Exception: 
        f.drop(); raise
def live(ws,mid=None):
    """the version that runs, read again"""
    wid=WF[ws]; i=wf_info(wid); v=i['version']; rows=[r for r in _fn.summarize_flow_nodes(_fn.get_nodes(s,v),v)['nodes'] if not r.get('detached')]; out=[]
    for r in rows:
        if r['type'] in (START,PATH):
            d=_fn.get_node_detail(s,v,r['id'],r['type']); d=d.get('data',d)
            for g in (d.get('operateCondition') or [])+(d.get('conditions') or []):
                if any(c.get('filedValue')=='Active' for c in g): out.append([(c.get('filedValue'),c.get('conditionId')) for c in g])
    say('  live',ws,wid,'version',v,'on',i['on'],'status',i['status'],out)
if __name__=='__main__':
    for ws in [a for a in sys.argv[1:] if not a.startswith('--')]:
        if '--live' in sys.argv: live(ws)
        else: run(ws,'--publish' in sys.argv)
