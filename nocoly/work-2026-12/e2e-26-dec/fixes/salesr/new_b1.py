"""E2E-NEW-B1 / B2: a signature on an offer that is over (expired, cancelled, confirmed already) confirms nothing; the salesperson is told"""
import sys; sys.path[:0]=['/tmp/claude-0/s/540252497051/scratchpad/uft']
from fixlib import *
O='6ab09897e43d174ab3752d7b'; NO='6ab0a141805aef703286cf7f'; ST='6ab0a847e54d2a34fa4e7b96'; PEXP='6ab4fe21805aef70328627be'; BY='6ab10089e54d2a34fa4e88c6'; SIG='6ab10089e54d2a34fa4e88c5'
CODE_JS=r"""// Can the offer still be accepted? As in Odoo: only a quotation that has not expired; the day of the Expiration itself still counts. ES5.
function txt(v){return v===undefined||v===null?'':(typeof v==='object'?JSON.stringify(v):String(v)).trim();}
var st=txt(input.status),m=txt(input.expiration).match(/(\d{2})\/(\d{2})\/(\d{4})/),my=new Date(Date.now()+8*3600*1000);
var today=my.getUTCFullYear()*10000+(my.getUTCMonth()+1)*100+my.getUTCDate(),last=m?Number(m[3])*10000+Number(m[2])*100+Number(m[1]):0;
var who=txt(input.number)+' was signed by '+(txt(input.signer)||'the customer'),over='no',say='-';
if(/cancelled|a3d06913/i.test(st)){over='yes';say=who+', but it had been cancelled before. It stays cancelled and the signature was not kept. Please tell the customer.';}
else if(/sales order|df9b6145/i.test(st)){over='yes';say=who+' when it was confirmed already. Nothing was changed and the signature was not kept.';}
else if(last&&last<today){over='yes';say=who+', but it was not confirmed: it expired on '+m[0]+'. The signature was not kept. Set a new Expiration and share it again, or confirm it yourself.';}
output={over:over,say:say};
"""
f=Flow('6ab28144e606b26d2601895f','E2E-NEW-B1',lane='salesr')
try:
    T=f.id('The customer signed'); old=f.d(T)['operateCondition']; keep=[[c for c in g if c['filedId']!=ST] for g in old]; assert [len(g) for g in old]==[3] and [len(g) for g in keep]==[2], old
    f.set(T,lambda d:d.update(operateCondition=keep))
    ref=lambda i:f'${T}-{i}$'; ins=[dict(name=n,value=ref(i),type=None,nodeId='') for n,i in (('status',ST),('expiration',PEXP),('number',NO),('signer',BY))]
    C=f.add(T,CODE,'Can the offer still be accepted?',action='102'); f.set(C,dict(actionId='102',code=CODE_JS,inputDatas=ins)); f.results(C,dict(status='Quotation',expiration='01/01/2026',number='S1',signer='X'))
    had=set(f.nodes); f.add(C,BRANCH,'Is the offer over?',extra={'gatewayType':2,'moveType':1}); p=[r['id'] for r in f.rows if r['type']==PATH and r['id'] not in had]; assert len(p)==2,p
    first=f.id('Set Signed On'); order=[r['id'] for r in f.rows]; dep={r['id']:r['depth'] for r in f.rows}
    a=[x for x in p if order.index(x)<order.index(first)][-1]; b=[x for x in p if x!=a][0]
    me=dict(nodeId=C,nodeName='Can the offer still be accepted?',nodeType=CODE,appType=12,actionId='102',filedId='over',filedValue='over',filedTypeId=2,enumDefault=0,sourceType=0)
    con=lambda v:[[{**me,'conditionId':'1','conditionValues':[dict(nodeId='',controlId='',value=v)]}]]
    f.set(a,lambda d:d.update(name='No, it can be accepted',operateCondition=con('no'),conditions=con('no'))); f.set(b,lambda d:d.update(name='Yes, it is over',operateCondition=con('yes'),conditions=con('yes')))
    n=f.add(b,CC,'Signed too late'); f.set(n,{'appType':1,'sendContent':f'${C}-say$','showTitle':True,'accounts':f.d('Quotation signed, not confirmed')['accounts']})
    clr=lambda i,t:dict(fieldId=i,type=t,enumDefault=0,fieldValue='',isClear=True)
    u=f.add(n,ACTION,'The signature is taken off',action='2',ws=O); f.set(u,dict(appId=O,appType=1,actionId='2',selectNodeId=T,fields=[clr(SIG,42),clr(BY,2)]))
    f._read(); f.show()
except BaseException: f.drop(); raise
import pickle; pickle.dump(f.__dict__,open('fixes/salesr/new_b1.pkl','wb'))
