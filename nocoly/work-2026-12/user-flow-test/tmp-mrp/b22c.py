import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
from hap_cli.core import flow_node as fn
f=Flow('6b2a0235ffa867db911675d4','MRP-B22','mrp')
try:
    q=f.id('The lots that went through it'); c=f.id('How much of each lot comes back'); m=f.id('The lots that come back'); st='6b2a0235ffa867db911675d6'
    ins=[('lot',f'${q}-6ac327555e337edf2bf1bfaa$'),('qty',f'${q}-6ac3239c0e590eb436fe2de4$'),('moved',f'${st}-6ac322a60e590eb436fe2d93$'),('demand',f'${f.id("Its part of the quantity")}-demand$')]
    code=open('tmp-mrp/lots_code.js').read()
    def ch(d): d['code']=code; d['inputDatas']=[{'name':k,'value':v} for k,v in ins]
    f.set(c,ch)
    for t in ({'lot':'["LOT-A","LOT-B"]','qty':'["2","3"]','moved':'5','demand':'2.5'},):
        r=fn.test_code(s,f.wid,c,code,[{'name':k,'value':t[k]} for k,_ in ins],action_id='102'); print([(x['controlId'],x['value']) for x in r['data']['controls']])
    mv=f.id('Its stock move (Draft)')
    def cl(d):
        for x in d['fields']:
            i=x['fieldId']
            if i=='6ac327555e337edf2bf1bfaa': x['fieldValue']=''
            if i=='6ac3239c0e590eb436fe2de9': x['fieldValue']=f'${m}-lot$'
            if i=='6ac327555e337edf2bf1bfba': x.update(fieldValue='',nodeId=mv,sureNodeId=mv,nodeAppType=1,nodeTypeId=6,nodeActionId='1',nodeAppId='6ac3228d6f62fbbb4fe6e613',fieldValueId='6ac327555e337edf2bf1bf66',fieldValueType='29')
    g=f.set('Their detailed operations',cl)
    print([(x['fieldId'][-4:],x.get('nodeName'),x.get('fieldValueName'),x.get('fieldValue')) for x in g['fields'] if x.get('fieldValue') or x.get('nodeId')])
    print(f.check()[1][:120].replace('\n',' '))
    f.publish(['How much of each lot comes back','Their detailed operations'],'the lot goes with its number, which Inventory links to the lot')
except Exception as e: print('ERR',repr(e)[:700]); f.drop()
