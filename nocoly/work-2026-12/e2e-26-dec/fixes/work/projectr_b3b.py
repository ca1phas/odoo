"""E2E-WMS-B3: whoever reads the contents of a package again goes on to the package around it, as far as there is one"""
from projectr_lib import *
PK='Packages'; CON='6ac3275a0e590eb436fe2fa4'; S_='6b0f0799cfa34af4ca2de803'; SN='Inventory Sub - refresh package contents'; UN='6ac61d12f43c1c6efbfb7d0e'
L,X='The package that holds it','That one reads its contents again'
Q,CQ,Y,N='Does the package around it have to follow?','It follows?','Yes, it follows','No, it stands right'
CODE_="""// The package around this one follows only when one of the two has a place and the other has none: a box that was left empty leaves its container empty too,
// and a box that holds goods again gives its container a place. So this ends by itself, also when packages lie in a circle.
// In: act (stock, kids or empty: what this package holds), id and place of the package around it. Out: go, 1 or 0.
function e(v){ v = (v === undefined || v === null) ? '' : String(v).trim(); return (v === '' || v === '[]' || v === 'null') ? '' : v; }
var placed = !!e(input.act) && e(input.act) !== 'empty';
output = { go: e(input.id) && placed !== !!e(input.place) ? '1' : '0' };"""
def sub():
    from projectr_b3 import branch
    f=Flow(S_,'E2E-WMS-B3','projectr'); st=next(i for i,n in f.nodes.items() if n['type']==START); LOC='6ac3275a0e590eb436fe2f98'
    k=f.d('A package inside it'); say('inside:',[[(c['filedValue'],c['conditionId']) for c in g] for g in k['conditions']]); act=f.id('Stock, packages only, or empty?')
    l=f.add('What is in it?',ACTION,L,None,action='20',ws=ws_id(PK)); f.set(l,dict(appId=ws_id(PK),appType=1,selectNodeId=st,actionId='20',executeType=2,fields=[dict(fieldId=CON,type=29,enumDefault=1,notEmptyActionField=True)]))
    c=f.add(l,CODE,Q,None,action='102'); f.set(c,dict(actionId='102',maxRetries=1,code=CODE_,inputDatas=[dict(name='act',value=f'${act}-act$'),dict(name='id',value=f'${l}-rowid$'),dict(name='place',value=f'${l}-{LOC}$')])); f.results(c,dict(act='empty',id='x',place='y'))
    v=dict(nodeId=c,nodeName=Q,nodeType=CODE,appType=12,actionId='102',filedId='go',filedValue='go',filedTypeId=2,enumDefault=0,sourceType=0,advancedSetting=None,conditionId='1',value=None,conditionValues=[dict(nodeId='',nodeName='',nodeType=None,appType=None,actionId='',controlId='',controlName='',sourceType=None,value='1',type=None)],ignoreEmpty=None,ignoreValueEmpty=None,ignoreCase=None,fromValue=None,toValue=None)
    p=branch(f,c,CQ,Y,[[v]],N)
    x=f.add(p[0],SUB,X,ws=ws_id(PK)); f.set(x,{'appId':ws_id(PK),'appType':1,'selectNodeId':l,'executeType':1,'subProcessId':S_,'subProcessName':SN,'nextExecute':True,'fields':[],'executeAllCount':50000})
    say('branch:',f.d(Y).get('conditions'),'|',f.d(c).get('inputDatas'))
    return f,[L,Q,CQ,Y,N,X],'after a package has read its contents again, the package that holds it follows, as far as there is one: an outer package left empty loses its place, one whose box holds goods again gets it back'
def unpack():
    f=Flow(UN,'E2E-WMS-B3','projectr'); A='The package around it reads its contents again'
    x=f.add('Unpack Finished',SUB,A,ws=ws_id(PK)); f.set(x,{'appId':ws_id(PK),'appType':1,'selectNodeId':f.id('Current'),'executeType':1,'subProcessId':S_,'subProcessName':SN,'nextExecute':True,'fields':[],'executeAllCount':50000})
    return f,[A],'after Unpack the package and the one around it read again what they hold'
f,may,what={'sub':sub,'unpack':unpack}[sys.argv[1]]()
for r in f.rows[-7:] if sys.argv[1]=='sub' else [r for r in f.rows if r['name'] in ('Unpack Finished','The package around it reads its contents again','Is anything left in the package?')]: say('   ','  '*r['depth']+r['name'],r['type'],r.get('action'))
say(f.check()[0],{k:[y[:120] for y in v[:4]] for k,v in f.diff(quiet=True).items()})
if 'publish' in sys.argv: f.publish(may,what)
