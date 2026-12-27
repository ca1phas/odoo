"""small reading helpers of lane projectr"""
import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
import fixlib
from fixlib import *
from fixlib import _wf,_fn,_ws,_clean,_keys,_canon,_menu
menu=fixlib._menu; byid={v['id']:v['name'] for v in menu.values()}
T={2:'text',3:'phone',4:'phone',5:'email',6:'number',8:'currency',9:'radio',10:'multi',11:'dropdown',14:'attach',15:'date',16:'datetime',22:'divider',26:'member',28:'rating',29:'REL',30:'lookup',31:'formula',32:'concat',33:'auto',34:'SUBTABLE',36:'check',37:'rollup',38:'dateformula',41:'rich',47:'barcode',49:'button',51:'query',52:'tab',53:'func',10010:'remark'}
def fields(n,grep=''):
    w=Sheet(n); nm={c['controlId']:c['controlName'] for c in w.controls}
    say(f'{n} {w.id} {len(w.controls)} fields, version {w.version}')
    for c in w.controls:
        ds=c.get('dataSource') or ''
        t=byid.get(ds,'') if c['type'] in (29,34) else ''
        if c['type'] in (30,37,31,53,38): t=re.sub(r'[0-9a-f]{24}',lambda m:nm.get(m.group(),m.group()[-6:]),ds)[:110]
        if grep and not re.search(grep,c['controlName']+' '+(c.get('alias') or '')+' '+t,re.I): continue
        if c['type'] in (22,52): continue
        e=c.get('enumDefault')
        say(' ',c['controlId'],c['controlName'],'|',T.get(c['type'],c['type'])+(f'({e})' if c['type']==29 else ''),c.get('fieldPermission'),c.get('alias') or '','->',t)
    return w
def cfg(wid):
    r=s.api_call('WorkflowSettings','ProcessConfig',{'processId':wid},base='workflow') if False else None
    return r
def rows(ws,flt=None,size=200):
    """every record of a worksheet, keyed by field id"""
    out,page=[],1; w=ws_id(ws)
    while True:
        r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':w,'viewId':w,'pageSize':size,'pageIndex':page,'status':1,'filterControls':flt or [],'searchType':1,'getType':7,'appId':APP,'sortControls':[{'controlId':'ctime','datatype':16,'isAsc':True}]}); d=r.get('data') or []; out+=d
        if len(d)<size: return out
        page+=1
def rel(v):
    """[(rowid, title)] of a relation value"""
    if not v: return []
    try: l=json.loads(v) if isinstance(v,str) else v
    except ValueError: return [('?',str(v))]
    if not isinstance(l,list): return [('n',l)]
    return [(x.get('sid'),x.get('name')) for x in l if isinstance(x,dict)]
wf,fn,wsm,keys,canon,clean=_wf,_fn,_ws,_keys,_canon,_clean
_C={}
def ctl(ws,fid):
    if ws not in _C: _C[ws]={c['controlId']:c for c in Sheet(ws).controls}
    return _C[ws][fid]
def val(f,step,field='rowid',name='Record ID'):
    """a value that is read from a step"""
    n=f.nodes[f.id(step)]; return dict(nodeId=n['id'],nodeName=n['name'],nodeType=n['type'],appType=1,actionId=str(n.get('action') or ''),controlId=field,controlName=name,sourceType=0,value=None,type=None)
def opt(key,text): return dict(nodeId='',nodeName='',nodeType=None,appType=None,actionId='',controlId='',controlName='',sourceType=None,value=dict(key=key,value=text,isDeleted=False,score=None,index=None),type=None)
def cond(ws,fid,cid,*vals,node=None):
    """one condition of a search, list or sum step: 33 relation is / holds one of, 31 relation is set, 32 relation is empty, 1 is"""
    if fid=='rowid': c=dict(controlName='Record ID',type=2,enumDefault=0,advancedSetting=None)
    else: c=ctl(ws,fid)
    d=dict(nodeId=(node or {}).get('id',''),nodeName=(node or {}).get('name',''),nodeType=(node or {}).get('type'),appType=1,actionId=str((node or {}).get('action') or ''),filedId=fid,filedValue=c['controlName'],filedTypeId=c['type'],enumDefault=c.get('enumDefault') or 0,sourceType=0,advancedSetting=c.get('advancedSetting'),conditionId=str(cid),value=None,conditionValues=list(vals),ignoreEmpty=None,ignoreValueEmpty=None,ignoreCase=None,fromValue=None,toValue=None)
    return d
def groups(*g): return [dict(spliceType=2 if len(g)>1 else 1,conditions=[list(x)]) for x in g]      # «or» is one block per group
number=lambda n: dict(fieldValue=str(n),fieldNodeId='',fieldNodeType=None,fieldNodeName='',fieldAppType=None,fieldActionId=None,fieldControlId='',fieldControlName='',fieldControlType=None,sourceType=None)
def resume(wid,backup,finding,lane='projectr'):
    """go on with a draft of mine; backup = the file name of the copy made before it"""
    f=Flow.__new__(Flow); b=json.load(open(f'{FIX}/backup/{backup}')); f.wid,f.finding,f.lane,f.added,f.replaced=wid,finding,lane,set(),set(); lock(wid,finding,lane)
    f.info=b['info']; f.backup=f'{FIX}/backup/{backup}'; f._read(); f.before=b['details']; f.order=list(b['details']); f.added={i for i in f.nodes if i not in f.before}; return f
def R_():
    from hap_cli.core import record as R
    return R
def enc(c,v): return json.dumps([{'sid':x} for x in (v if isinstance(v,list) else [v]) if x]) if c['type']==29 else v
def mk(ws,vals,wf_on=True):
    """a record of my own, through the API: {field name or id: value}, relations as record ids"""
    w=Sheet(ws); l=[(w.c(k),v) for k,v in vals.items()]
    r=R_().create_record(s,w.id,[{'controlId':c['controlId'],'type':c['type'],'value':enc(c,v)} for c,v in l],app_id=APP,check_rules=False,fill_defaults=True); d=r.get('data',r) if isinstance(r,dict) else r
    return (d.get('rowid') or d.get('rowId')) if isinstance(d,dict) else str(d)[:300]
def put(ws,rid,vals):
    w=Sheet(ws); l=[(w.c(k),v) for k,v in vals.items()]
    return R_().update_record(s,w.id,rid,[{'controlId':c['controlId'],'type':c['type'],'value':enc(c,v)} for c,v in l],app_id=APP,check_rules=False)
def get(ws,rid,names):
    w=Sheet(ws); d=s.api_call('Worksheet','GetRowByID',{'worksheetId':w.id,'rowId':rid,'getType':1,'appId':APP}); d=d.get('data',d); v={c['controlId']:c.get('value') for c in d.get('receiveControls',[])}
    out={}
    for n in names:
        c=w.c(n); x=v.get(c['controlId']); out[c['controlName']]=[q[1] for q in rel(x)] if c['type']==29 else x
    return out
def may_start(wid,others,finding,what,lane='projectr'):
    """put workflows on the list of those that a workflow may start (triggerType 1), publish, read back"""
    f=Flow(wid,finding,lane)                                      # stops when somebody works on it
    try:
        a=wf.get_process_config(s,wid)
        if a.get('triggerType')!=1: raise Stop(f"its setting is {a.get('triggerType')}, not a list")
        b=[x for x in others if x not in (a.get('processIds') or [])]
        if not b: say('they stand on the list already'); f.drop(); return
        json.dump(a,open(f'{FIX}/backup/{wid}.config.{now():%d%H%M%S}.json','w'),ensure_ascii=False)
        wf.save_process_config(s,wid,{'processIds':list(a.get('processIds') or [])+b}); g=wf.get_process_config(s,wid)
        other=[k for k in set(a)|set(g) if k not in ('processIds','processNames','date','lastModifiedDate') and a.get(k)!=g.get(k)]
        say('list',len(a.get('processIds') or []),'->',len(g.get('processIds') or []),'| other settings that differ:',other)
        if set(g.get('processIds') or [])!=set(a.get('processIds') or [])|set(b) or other: raise Stop('read back wrong')
        d=f.diff(quiet=True)
        if d: raise Stop(f'steps differ too: {list(d)}')
        ok,t=f.check()
        if not ok: raise Stop(t[:400])
        r=wf.publish(s,wid,True)
        if not (r or {}).get('isPublish'): raise Stop('publishing was refused: '+json.dumps(r,ensure_ascii=False)[:400])
        n=wf_info(wid); say('published',n['name'],n['last'],n['version'],'status',n['status'],'on',n['on'],'before it was',f.info['version'])
        change_log(kind='workflow setting',id=wid,name=n['name'],finding=finding,lane=lane,steps=['which workflows it may start'],what=what,before=f.info['version'],after=n['version'])
        fixlib.unlock(wid)
    except Stop: f.drop(); raise
