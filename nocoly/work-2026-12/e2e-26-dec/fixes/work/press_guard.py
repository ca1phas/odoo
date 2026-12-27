"""E2E-SVC-B4: a second press counts as a double press only on the same record(s).
   python3 fixes/work/press_guard.py <workflow id> [--publish]     without --publish: tried as a draft, compared, thrown away
The note of a press (Number Tickets) carries the records in its Prefix: press/<button>/<record>; the press before it is looked for with the same Prefix."""
import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
from hap_cli.core import flow_node as _fn
import fixlib
OLD="""// The moment a button was pressed, in thousandths of a second. As text: a date reaches a code step empty.
output={at:String(Date.now())};
"""
NEW="""// The moment a button was pressed, in thousandths of a second (as text: a date reaches a code step empty), and on which records:
// one by its id, several by how many they are and a sum of their ids that is the same in whatever order they were ticked.
// Only a press on the same records is a second click. In: ids (the records the button was pressed on). Out: at, on.
var ids=(JSON.stringify(input.ids||'').match(/[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}/g)||[]).sort(),
    sum=function(t){for(var h=7,i=0;i<t.length;i++)h=(h*31+t.charCodeAt(i))%4294967291;return h.toString(36);};
output={at:String(Date.now()),on:ids.length>1?ids.length+' records '+sum(ids.join()):ids[0]||''};
"""
PRE='6b2b7771bb0a1fd6d9c3d834'; ID1='11111111-2222-4333-8444-555555555555'
MOM,NOTE,NOW,BEF='The moment of this press','Note this press','This press as noted','The press before it'
def raw(w,nid,t): d=_fn.get_node_detail(s,w,nid,t); return d.get('data',d)
def guard(f,new=NEW,ids=None):
    """the three changes in one workflow; returns the names of the steps that may differ"""
    st=f.rows[0]; assert st['type']==START; mom,note,now_,bef=(f.id(x) for x in (MOM,NOTE,NOW,BEF))
    if f.code(mom).strip()!=OLD.strip(): raise Stop('the step that takes the moment is not the one I know')
    f.set(mom,dict(code=new,inputDatas=ids or [dict(name='ids',value=f"${st['id']}-rowid$",type=None,nodeId='')])); f.results(mom,{'ids':ID1})
    d=raw(f.wid,mom,CODE); fm=d.get('formulaMap') or {}
    bad=[i['name'] for i in d['inputDatas'] for x in re.findall(r'\$([0-9a-f]{24}-\w+)\$',i['value']) if not (fm.get(x) or {}).get('type')]
    if bad: raise Stop(f'HAP does not know the type of {bad}: {json.dumps(fm)[:300]}')
    old=[x['fieldValue'] for x in f.det[note]['fields'] if x['fieldId']==PRE][0]
    if not re.fullmatch(r'press/[a-z ]+',old): raise Stop(f'the prefix noted is {old!r}')
    def n(d):
        for x in d['fields']:
            if x['fieldId']==PRE: x['fieldValue']=f'{old}/${mom}-on$'
    f.set(note,n)
    def b(d):
        c=d['filters'][0]['conditions'][0]; p=[x for x in c if x['filedId']==PRE]
        if len(d['filters'])!=1 or len(d['filters'][0]['conditions'])!=1 or len(c)!=2 or len(p)!=1 or p[0]['conditionValues'][0]['value']!=old: raise Stop('the search for the press before it is not the one I know')
        place=[x for x in c if x is not p[0]][0]['conditionValues'][0]
        p[0]['conditionValues']=[{**place,'nodeId':now_,'controlId':PRE,'controlName':'Prefix'}]
    f.set(bef,b); return [MOM,NOTE,BEF]
def live(wid):
    """read the version that runs: True when its guard goes by the record"""
    i=wf_info(wid); v=i['version']; R={r['name']:r for r in _fn.summarize_flow_nodes(_fn.get_nodes(s,v),v)['nodes'] if not r.get('detached')}
    m,n,b=(raw(v,R[x]['id'],R[x]['type']) for x in (MOM,NOTE,BEF)); c=m['code']
    try: c=base64.b64decode(c).decode()
    except Exception: pass
    pre=[x['fieldValue'] for x in n['fields'] if x['fieldId']==PRE][0]; q=[x for x in b['filters'][0]['conditions'][0] if x['filedId']==PRE][0]['conditionValues'][0]
    ok='ids.length+' in c and pre.endswith(f"/${R[MOM]['id']}-on$") and q.get('controlId')==PRE and q.get('nodeId')==R[NOW]['id'] and m['inputDatas'][0]['value'].endswith('-rowid$') and i['on'] and i['status']==2
    return ok,i,pre
if __name__=='__main__':
    ids=[a for a in sys.argv[1:] if not a.startswith('--')]
    for w in ids:
        if '--live' in sys.argv: ok,i,pre=live(w); say(w,i['name'],'| by the record:',ok,'| version',i['version'],i['last'],i['by'][:10],'|',pre[:40]); continue
        f=Flow(w,'E2E-SVC-B4',lane='repair')
        try:
            may=guard(f); d=f.diff(quiet=True); say('  differs:',{k:len(v) for k,v in d.items()})
            if '--publish' in sys.argv: f.publish(may,'A press counts as a double click only when it follows a press on the same record or the same selection'); ok,i,pre=live(w); say('  read back:',ok,pre)
            else: f.drop()
            if '--publish' in sys.argv and not ok: raise SystemExit('read back wrong: undo it')
        except Exception as e:
            say('STOPPED',(str(e) or repr(e))[:900]); f.drop(); raise SystemExit(1)
