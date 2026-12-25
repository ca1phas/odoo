import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *; import fixlib; from fixlib import _fn,_wf
f=Flow('6b16255b9f49f7a967bc502a','FIN-B12','finance'); JI=ws_id('Journal Items'); NOTE='6b16308037de72479d02c4ed'
try:
    no='6b16258a406cffbe8ade0fff'; doc=f.id('The document'); print('NO',json.dumps(f.d(no))[:200])
    m0=f.d('The matches just made'); its=f.d('Its items on that account'); opn=f.d('Open documents of the same customer or vendor')
    q=f.add(no,MANY,"The entry's items with a customer or vendor",action='400',ws=JI)
    d=json.loads(json.dumps(its)); g=d['filters'][0]['conditions'][0]; entry=[c for c in g if c['filedValue']=='Journal Entry'][0]; part=json.loads(json.dumps([c for c in opn['filters'][0]['conditions'][0] if c['filedValue']=='Partner'][0]))
    entry.update(nodeId=q,nodeName="The entry's items with a customer or vendor"); part.update(nodeId=q,nodeName=entry['nodeName'],conditionId='31',conditionValues=[])
    d['filters']=[{'spliceType':1,'conditions':[[entry,part]]}]; d.pop('name'); d.pop('id',None); f.set(q,d)
    u=f.add(q,SUB,'The open documents of each take note',ws=JI)
    f.set(u,{'appId':JI,'appType':1,'selectNodeId':q,'executeType':3,'nextExecute':True,'executeAll':False,'executeAllCount':50000,'fromTrigger':True,'fields':[],'subProcessId':''})
    kid=f.d(u)['subProcessId']; assert kid; KN='Invoicing Sub - Open documents take note of an item of an entry'; print('KID',kid)
    _wf.rename_process(s,kid,name=KN,explain='The open documents of the same customer or vendor, on the same account, list this item among their outstanding credits or debits.')
    k=Flow.__new__(Flow); k.wid,k.finding,k.lane,k.added,k.replaced=kid,'FIN-B12','finance',set(),set(); k.info=dict(name=KN); k._read()
    st=next(i for i,r in k.nodes.items() if r['type']==START)
    x=k.add(st,MANY,'Open documents of the same customer or vendor',action='400',ws=JI)
    t=json.dumps(opn).replace(f.id('Open documents of the same customer or vendor'),x).replace(f.id('Its receivable or payable item'),st).replace('Its receivable or payable item','Subprocess'); d=json.loads(t); d.pop('name'); d.pop('id',None); k.set(x,d)
    y=k.add(x,SUB,'Note what each has outstanding',ws=JI)
    o=f.d('Note what each has outstanding'); o.pop('name'); o.pop('id',None); o.update(selectNodeId=x); k.set(y,o)
    ok=k.check(); print('kid ok',ok[0],k.d(y)['subProcessId']); assert ok[0]
    print('kid published',(_wf.publish(s,kid,True) or {}).get('isPublish')); change_log(kind='workflow',id=kid,name=KN,finding='FIN-B12',lane='finance',what='new sub-process of Match a document',before='',after=wf_info(kid)['version'])
    f.publish(["The entry's items with",'The open documents of each take note'],'An entry typed by hand is offered at once on the open documents of its customer or vendor')
except Exception as e: print('ERR',repr(e)[:900]); f.drop()
