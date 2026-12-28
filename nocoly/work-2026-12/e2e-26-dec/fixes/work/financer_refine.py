"""E2E-CRM-B5: Copy and Recreate are told apart. A copy starts anew; what a person saw and left in the form of Recreate stays (only what the form does not show is put right).   python3 fixes/work/financer_refine.py <worksheet> [--publish]"""
import sys; sys.path[:0]=['/tmp/claude-0/s/540252497051/scratchpad/uft','/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work']
from fixlib import *
from fixlib import _fn
ws=sys.argv[1]; W=ws_id(ws); K=json.load(open(f'{FIX}/work/financer_crm_b5.json')); J=json.load(open(f'{FIX}/work/financer_copies.json')); j=dict(wf=K['wf'],start=K['start'],own=K['own']) if ws=='Leads' else J[ws]
WORD={'Leads':'opportunity','Tasks':'task','Milestones':'milestone','Maintenance Requests':'request'}[ws]; TITLE={'Leads':'Opportunity','Tasks':'Title','Milestones':'Name','Maintenance Requests':'Subjects'}[ws]
clr=lambda i,t,en=0:dict(fieldId=i,type=t,enumDefault=en,fieldValue='',isClear=True); val=lambda i,t,v,en=0:dict(fieldId=i,type=t,enumDefault=en,fieldValue=v)
CODE_JS="""// Was the new record made with Copy, or with Recreate, where a person saw the form and saved it? Copy puts "-Copy" (in the language of the user) behind the title.
// In: title (of the new one), first (title of the one it was copied from), won (its stage is a won one). Out: how 'anew' (it starts anew) or 'form' (what the form showed stays).
var text=function(v){return v===undefined||v===null?'':String(v);},t=text(input.title),f=text(input.first),rest=t.slice(f.length);
var copied=t.slice(0,f.length)===f&&/^-[^\\s-]{2,12}$/.test(rest)||/-(Copy|\\u590d\\u5236|\\u8907\\u88fd)$/.test(t);
output={how:copied||/^(1|true)$/.test(text(input.won))?'anew':'form'};
"""
f=Flow(j['wf'],'E2E-CRM-B5',lane='financer',quiet=0)
try:
    if any(r['name']=='Copy or Recreate?' for r in f.rows): raise Stop('done already')
    st=j['start']; sn=f.rows[0]['name']; own=j['own']; tid=Sheet(ws).c(TITLE)['controlId']; y=f.id('Yes: it names the first one'); FIRST='The one it was copied from'
    q=f.add(y,SEARCH,FIRST,action='406',ws=W)
    f.set(q,dict(appId=W,appType=1,actionId='406',executeType=2,sorts=[dict(controlId='ctime',controlType=16,isAsc=True)],filters=[{'spliceType':1,'conditions':[[dict(nodeId=q,nodeName=FIRST,nodeType=7,appType=1,actionId='406',filedId='rowid',filedValue='Record ID',filedTypeId=2,enumDefault=0,sourceType=0,conditionId='1',conditionValues=[dict(nodeId=st,nodeName=sn,nodeType=0,appType=1,actionId='',controlId=own,controlName='Its own record (Service)',sourceType=0)])]]}]))
    at=q; ins=[dict(name='title',value=f'${st}-{tid}$',type=None,nodeId=''),dict(name='first',value=f'${q}-{tid}$',type=None,nodeId='')]
    if ws=='Leads':
        SID='6aacb0f0805aef7032869597'; WON=sys.modules['fixlib'] and [c for c in s.api_call('Worksheet','GetWorksheetControls',{'worksheetId':SID,'getRelationSearch':True,'resultType':3})['data']['controls'] if c['type']==36 and 'won' in c['controlName'].lower()][0]['controlId']; m='Its stage'
        z=f.add(q,SEARCH,m,action='406',ws=SID); f.set(z,dict(appId=SID,appType=1,actionId='406',executeType=2,sorts=[dict(controlId='ctime',controlType=16,isAsc=True)],filters=[{'spliceType':1,'conditions':[[dict(nodeId=z,nodeName=m,nodeType=7,appType=1,actionId='406',filedId='rowid',filedValue='Record ID',filedTypeId=2,enumDefault=0,sourceType=0,conditionId='9',conditionValues=[dict(nodeId=st,nodeName=sn,nodeType=0,appType=1,actionId='',controlId='6aad117ce54d2a34fa4e5841',controlName='Stage',sourceType=0)])]]}]))
        at=z; ins.append(dict(name='won',value=f'${z}-{WON}$',type=None,nodeId=''))
    c=f.add(at,CODE,'Copy or Recreate?',action='102'); f.set(c,dict(actionId='102',code=CODE_JS,maxRetries=1,inputDatas=ins)); f.results(c,{'title':'A-Copy','first':'A','won':'0'})
    f._read(); had=set(f.nodes); f.add(c,BRANCH,'Does it start anew?',None,extra={'gatewayType':2,'moveType':1}); p=[r['id'] for r in f.rows if r['id'] not in had and r['type']==PATH]; assert len(p)==2
    order=[r['id'] for r in f.rows]; anew=[r['id'] for r in f.rows if r['name'].startswith('It starts anew')][0]; a=[x for x in p if order.index(x)<order.index(anew)][-1]; b=[x for x in p if x!=a][0]
    con=[[dict(nodeId=c,nodeName='Copy or Recreate?',nodeType=CODE,appType=12,actionId='102',filedId='how',filedValue='how',filedTypeId=2,enumDefault=0,sourceType=0,conditionId='1',conditionValues=[dict(nodeId='',controlId='',value='anew')])]]
    f.set(a,dict(name='Yes, it does',conditions=con,operateCondition=con)); f.set(b,dict(name='No: made in the form of Recreate'))
    mine=val(own,2,f'${st}-rowid$',2); small={'Leads':[val('6aad111d7d58b0f44931422b',9,'cf65306f-f6de-40a1-8572-c16701052eee'),val('6aad111d7d58b0f44931422d',36,'1'),clr('6aad111d7d58b0f44931422c',16),clr('6ab1f6f3e43d174ab37546ac',29,1),clr(Sheet('Leads').c('Merged Into')['controlId'],29,1)] if ws=='Leads' else [],'Tasks':[val('6b2b9279bb0a1fd6d9c45795',36,'0'),val('6b2b9279bb0a1fd6d9c45796',36,'0'),clr('6b2a014560452c88e554e8e9',29,1)],'Milestones':[],'Maintenance Requests':[]}[ws]
    u=f.add(b,ACTION,'What the form did not show',action='2',ws=W); f.set(u,dict(appId=W,appType=1,actionId='2',selectNodeId=st,fields=small+[mine])); f._read(); f.show()
    order=[r['id'] for r in f.rows]; names=[r['name'] for r in f.rows if r['name'].startswith('It starts anew')]; inside=order[order.index(a):order.index(b)] if order.index(b)>order.index(a) else order[order.index(a):]; assert all(f.id(n) in inside for n in names),'the steps did not move into the path'
    if '--publish' in sys.argv: f.publish([FIRST,'Its stage','Copy or Recreate?','Does it start anew?','Yes, it does','No: made in the form of Recreate','What the form did not show'],'Copy and Recreate are told apart: what a person left in the form of Recreate stays')
    else: f.drop()
except BaseException as e: say('STOPPED',(str(e) or repr(e))[:700]); f.drop(); raise SystemExit(1)
