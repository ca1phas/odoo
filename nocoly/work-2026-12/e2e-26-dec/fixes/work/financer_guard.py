"""The guard against a second press, for a button workflow that has none (E2E-NEW-B11, B12 and the same gap elsewhere).
   python3 fixes/work/financer_guard.py <workflow id> "<button words, small letters>" <finding> [--publish]     without --publish: tried as a draft, compared, thrown away
   Five steps and a branch behind the start, the same as in Invoices > Confirm (E2E-SVC-B4): the press is noted in Number Tickets with the button and the record(s);
   a press on the same record(s) within 5 seconds after another one ends there, whoever pressed. All steps that stood there before go into the path "No"."""
import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
from fixlib import _fn, _clean
MODEL='6aa9f89b4f2a99acac043704'; NT='6b2b7770bb0a1fd6d9c3d82a'; PRE='6b2b7771bb0a1fd6d9c3d834'; AT='6b2d9d2b3c113f177063ee26'; ID1='11111111-2222-4333-8444-555555555555'
MOM,NOTE,NOW,BEF,SEC,ASK='The moment of this press','Note this press','This press as noted','The press before it','Is it a second click?','Clicked twice?'
NO,YES='No','Yes: the first one does it'
SECOND="""// The same button pressed twice on the same record, by a double click or in two windows, runs twice at the same time. The second run ends here, whoever pressed.
// In: mine, before (when this press and the press before it on the same record were made, thousandths of a second). Out: go 'on' or 'stop'.
var one=function(v){if(typeof v==='string'&&v.charAt(0)==='['){try{v=JSON.parse(v);}catch(e){return v;}}if(Array.isArray(v))v=v[0];return String(v===undefined||v===null?'':v);},
    at=function(v){return /^\\d{12,}$/.test(one(v))?+one(v):NaN;},gap=at(input.mine)-at(input.before);
output={go:Math.abs(gap)<=5000?'stop':'on'};
"""
def det(w,nid,t): d=_fn.get_node_detail(s,w,nid,t); return _clean(d.get('data',d))
def model():
    R={r['name']:r for r in _fn.summarize_flow_nodes(_fn.get_nodes(s,MODEL),MODEL)['nodes'] if not r.get('detached') and r['name'] in (MOM,NOTE,NOW,BEF,SEC) or r['type']==START}
    st=[r for r in R.values() if r['type']==START][0]; return st['id'],{n:(R[n]['id'],det(MODEL,R[n]['id'],R[n]['type'])) for n in (MOM,NOTE,NOW,BEF)}
def guard(f,words,after=None,who_pressed=True):
    """adds the steps; returns the names of the steps that may differ"""
    assert re.fullmatch(r'[a-z ]+',words); st=f.rows[0]; assert st['type']==START; had=set(f.nodes); old_order=list(f.nodes)
    if any(r['name'] in (MOM,ASK) for r in f.rows): raise Stop('it has a guard already')
    if len(f.rows)<2: raise Stop('no steps')
    mst,M=model(); ids={mst:st['id']}; after=after or st['id']
    def put(nid,name):
        d=json.loads(json.dumps(M[name][1]))
        t=json.dumps(d)
        for a,b in ids.items(): t=t.replace(a,b)
        d=json.loads(t); f.set(nid,lambda x:(x.clear(),x.update(d)))
    m=f.add(after,CODE,MOM,action='102'); ids[M[MOM][0]]=m; c=base64.b64decode(M[MOM][1]['code']).decode() if not M[MOM][1]['code'].startswith('//') else M[MOM][1]['code']
    f.set(m,dict(actionId='102',code=c,maxRetries=1,inputDatas=[dict(name='ids',value=f"${st['id']}-rowid$",type=None,nodeId='')])); f.results(m,{'ids':ID1})
    n=f.add(m,ACTION,NOTE,action='1',ws=NT); ids[M[NOTE][0]]=n
    M[NOTE][1]['fields']=[({**x,'fieldValue':f"press/{words}/${m}-on$"} if x['fieldId']==PRE else x) for x in M[NOTE][1]['fields']]; put(n,NOTE)
    w=f.add(n,SEARCH,NOW,action='406',ws=NT); ids[M[NOW][0]]=w; put(w,NOW)
    b=f.add(w,SEARCH,BEF,action='406',ws=NT); ids[M[BEF][0]]=b; put(b,BEF)
    q=f.add(b,CODE,SEC,action='102'); f.set(q,dict(actionId='102',code=SECOND,maxRetries=1,inputDatas=[dict(name='mine',value=f'${w}-{AT}$',type=None,nodeId=''),dict(name='before',value=f'${b}-{AT}$',type=None,nodeId='')])); f.results(q,{'mine':'1798151380400','before':'1798151380000'})
    f._read(); before=set(f.nodes); f.add(q,BRANCH,ASK,None,extra={'gatewayType':2,'moveType':1}); p=[r['id'] for r in f.rows if r['id'] not in before and r['type']==PATH]; g=[r['id'] for r in f.rows if r['id'] not in before and r['type']==BRANCH]; assert len(p)==2 and len(g)==1,(p,g)
    con=[[dict(nodeId=q,nodeName=SEC,nodeType=CODE,appType=12,actionId='102',filedId='go',filedValue='go',filedTypeId=2,enumDefault=0,sourceType=0,conditionId='1',conditionValues=[dict(nodeId='',controlId='',value='on')])]]
    order=[r['id'] for r in f.rows]; first=next(i for i in old_order[1:] if i in order and order.index(i)>order.index(g[0])); a=[x for x in p if order.index(x)<order.index(first)][-1]; z=[x for x in p if x!=a][0]
    f.set(a,dict(name=NO,conditions=con,operateCondition=con)); f.set(z,dict(name=YES)); f._read()
    # everything that stood there stands in the path "No" now, nothing is gone and nothing behind the empty path
    order=[r['id'] for r in f.rows]; gone=had-set(order); inside=order[order.index(a)+1:order.index(z)] if order.index(z)>order.index(a) else order[order.index(a)+1:]
    keep=[i for i in old_order if i not in (st['id'],after)]; stray=[f.nodes[i]['name'] for i in keep if i not in inside]
    if gone or stray: raise Stop(f'steps gone {gone} or outside the path: {stray}')
    if order.index(z)<len(order)-1 and order.index(z)>order.index(a): raise Stop('steps behind the empty path')
    return [MOM,NOTE,NOW,BEF,SEC,ASK,NO,YES]
def live(wid):
    """read the version that runs"""
    i=wf_info(wid); v=i['version']; rows=[r for r in _fn.summarize_flow_nodes(_fn.get_nodes(s,v),v)['nodes'] if not r.get('detached')]; R={}
    for r in rows: R.setdefault(r['name'],r)
    d={n:det(v,R[n]['id'],R[n]['type']) for n in (MOM,NOTE,NOW,BEF,SEC)}; pre=[x['fieldValue'] for x in d[NOTE]['fields'] if x['fieldId']==PRE][0]
    c=lambda x:x['filters'][0]['conditions'][0]; bef={y['filedId']:y for y in c(d[BEF])}; code=d[SEC]['code']
    try: code=base64.b64decode(code).decode()
    except Exception: pass
    gate=det(v,rows[[r['name'] for r in rows].index(ASK)+1]['id'],PATH); gc=(gate.get('conditions') or [[{}]])[0][0]
    ok=dict(on=i['on'] and i['status']==2,ids=d[MOM]['inputDatas'][0]['value']==f"${rows[0]['id']}-rowid$",note=pre.endswith(f"/${R[MOM]['id']}-on$"),own=c(d[NOW])[0]['conditionValues'][0]['nodeId']==R[NOTE]['id'],
        prefix=bef[PRE]['conditionValues'][0]['nodeId']==R[NOW]['id'],place=bef['6b2b77733c113f1770615392']['conditionId']=='11',limit='<=5000' in code,gate=gc.get('nodeId')==R[SEC]['id'] and gc['conditionValues'][0]['value']=='on')
    return all(ok.values()),ok,i,pre,len(rows)
if __name__=='__main__':
    a=[x for x in sys.argv[1:] if not x.startswith('--')]
    if '--live' in sys.argv:
        for w in a: ok,o,i,pre,n=live(w); say(w,i['name'],'| guard right:',ok,'' if ok else o,'|',n,'steps | version',i['version'],i['last'],i['by'][:10],'|',pre[:46])
        raise SystemExit
    wid,words,finding=a[:3]; f=Flow(wid,finding,lane='financer')
    try:
        may=guard(f,words); d=f.diff(quiet=True); say('  differs:',{k:len(v) for k,v in d.items()})
        if '--show' in sys.argv: f.show()
        if '--publish' in sys.argv: f.publish(may,'A second press on the same record within 5 seconds is dropped'); ok,o,i,pre,n=live(wid); say('  read back:',ok,'' if ok else o,pre,n,'steps')
        else: f.drop()
        if '--publish' in sys.argv and not ok: raise SystemExit('read back wrong: undo it')
    except BaseException as e:
        if isinstance(e,SystemExit): raise
        say('STOPPED',(str(e) or repr(e))[:900]); f.drop(); raise SystemExit(1)
