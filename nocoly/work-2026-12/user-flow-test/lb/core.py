"""python3 lb/core.py CHECK|BUTTON|RESERVE [publish]   one reservation of a transfer at a time, and the status from what is really reserved"""
import sys
from lib import *
from lib import _wf,_fn,_clean
T=json.load(open('lb/turn.json')); TURN=T['turn']
W={'CHECK':'6afc6b3d13d72f8ee4cd4ee6','BUTTON':'6ac5afa8f43c1c6efbf32dea','RESERVE':'6ac628f6f43c1c6efbfc45cd'}
LQ='6ac3239c0e590eb436fe2de4'; LS='6ac3239c0e590eb436fe2dec'; LT='6ac327555e337edf2bf1bfb4'; MT='6ac327555e337edf2bf1bf5c'; MD='6ac322a60e590eb436fe2d92'; MS='6ac322a60e590eb436fe2d95'
LDONE=('74349f32-44c3-4958-918a-76e94e66c1de','Done'); LCAN=('050a2ba8-ad7f-4337-9914-d89e9d25c587','Cancelled'); MDONE=('970f8058-d510-473a-aaa6-790ff3cfdedd','Done'); MCAN=('b8679c1c-9a44-4f34-8751-f6906ad30d9f','Cancelled')
key=sys.argv[1]; pub='publish' in sys.argv
opt=lambda o: [const({'key':o[0],'value':o[1]})]
f=Flow(W[key],'WMSB-B7','wmsb')
try:
    top=[r for r in f.rows if r['depth']==0]
    st=next(r['id'] for r in f.rows if r['type']==0); sn=f.nodes[st]['name']; cur=f.id('Current'); found=[r['id'] for r in top if r['name']=='Found Transfer'][0]
    # 1. its turn
    x=f.add(st,SUB,'It waits for its turn',ws=TR)
    f.set(x,{'appId':TR,'appType':1,'selectNodeId':st,'executeType':2,'subProcessId':TURN,'subProcessName':'Inventory Sub - one reservation of a transfer at a time','nextExecute':True,'executeAllCount':50000,'fields':[{'fieldId':'run','type':2,'enumDefault':0,'fieldValue':f'${SYS}-instanceId$'}]})
    mine=lambda n,nm,act: cond(n,nm,7,act,NOW_,'Reserving Now (Service)',2,'9',[sysref('instanceId','Execution instance ID')])
    f.set(cur,lambda d: d['conditions'][0].append(mine(cur,'Current','406')))
    def give(after,name='The next reservation may start'):
        n=f.add(after,SEARCH,name,action='421',ws=TR)
        f.set(n,{'appId':TR,'appType':1,'actionId':'421','executeType':2,'filters':[{'spliceType':1,'conditions':[[cond(n,name,7,'421','rowid','Record ID',2,'1',[ref(st,sn,0,'','rowid','Record ID')]),mine(n,name,'421')]]}],'fields':[{'fieldId':NOW_,'type':2,'enumDefault':0,'fieldValue':'','isClear':True}]}); return n
    # 2. the turn goes back: at the very end, and before the second look, which is a reservation of its own
    give(found)
    more=[r for r in f.rows if r['name']=='Let the balances add up']
    if more:
        yes=f.rows[[r['id'] for r in f.rows].index(more[0]['id'])-1]; assert yes['type']==PATH,yes
        give(yes['id'],'The second look may start')
    # 3. nothing reserved although goods are wanted: Waiting, never Ready
    rs=f.id('Ready Stock'); i=[r['id'] for r in f.rows].index(rs); p=f.rows[i-1]; assert p['type']==PATH,p
    ws_=f.det[f.id('Waiting Stock')]
    def find(after,name,ws,cs):
        n=f.add(after,SEARCH,name,action='406',ws=ws); f.set(n,{'appId':ws,'appType':1,'actionId':'406','executeType':2,'filters':[{'spliceType':1,'conditions':[[cond(n,name,7,'406',*c[:4],c[4],c[5] if len(c)>5 else 0) for c in cs]]}]}); return n
    C=[ref(cur,'Current',7,'406','rowid','Record ID')]
    a=find(p['id'],'A line with goods',SML,[(LT,'Transfer',29,'9',C,1),(LQ,'Quantity',6,'12',[const('0')]),(LS,'Status',11,'10',opt(LDONE)),(LS,'Status',11,'10',opt(LCAN))])
    b=find(a,'An operation that wants goods',SM,[(MT,'Transfer',29,'9',C,1),(MD,'Demand',6,'12',[const('0')]),(MS,'Status',11,'10',opt(MDONE)),(MS,'Status',11,'10',opt(MCAN))])
    had=set(f.nodes); f.add(b,BRANCH,'Is anything reserved?',extra={'gatewayType':2,'moveType':1}); ps=[r['id'] for r in f.rows if r['type']==PATH and r['id'] not in had]; assert len(ps)==2,ps
    ra=lambda n,nm,cid: cond(n,nm,7,'406','rowid','Record ID',2,cid)
    cy=[[ra(a,'A line with goods','7')],[ra(b,'An operation that wants goods','8')]]
    left=next(q for q in ps if f.rows[[r['id'] for r in f.rows].index(q)+1]['id']==rs); right=next(q for q in ps if q!=left)
    f.set(left,lambda d:d.update(name='Yes, or nothing is wanted',operateCondition=cy,conditions=cy)); f.set(right,lambda d:d.update(name='No',operateCondition=[],conditions=[]))
    nm='Nothing is reserved: it waits'; n=f.add(right,SEARCH,nm,action='421',ws=TR)
    fl=json.loads(json.dumps(ws_['filters']).replace(f.id('Waiting Stock'),n).replace('"nodeName": "Waiting Stock"',f'"nodeName": "{nm}"'))
    f.set(n,{'appId':TR,'appType':1,'actionId':'421','executeType':ws_['executeType'],'filters':fl,'fields':ws_['fields']})
    print('---- the tree now'); f.show()
    print('---- differences'); f.diff()
    if pub: f.publish(['It waits for its turn','Current','The next reservation may start','The second look may start','A line with goods','An operation that wants goods','Is anything reserved?','Yes, or nothing is wanted','No','Nothing is reserved: it waits','Is anything','Subprocess','Trigger by button'],'One reservation of a transfer at a time: it waits for its turn first and gives the turn back at the end. A transfer with nothing reserved although goods are wanted is Waiting, never Ready.')
    else: f.drop()
except Exception as e:
    print('ERROR',type(e).__name__,e); f.drop(); raise
