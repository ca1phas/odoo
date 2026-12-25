import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
from hap_cli.core import flow_node as fn
LINE='6ac323960e590eb436fe2dd9'
CODEJS=open('tmp-mrp/lots_code.js').read()
PL='6b0f81ded8ba16a402f3b622'
def tmpl():
    raw=fn.get_nodes(s,PL)
    r=[r for r in fn.summarize_flow_nodes(raw,PL)['nodes'] if r['name']=='Line for the rest (no lot or package)'][0]
    d=fn.get_node_detail(s,PL,r['id'],r['type']); d=d.get('data',d); return d['fields']
TF=tmpl()
def from_node(fl,node,typ,act,app,fid,ctype):
    fl.update(nodeId=node,sureNodeId=node,nodeAppType=1,nodeTypeId=typ,nodeActionId=act,nodeAppId=app,fieldValueId=fid,fieldValueType=str(ctype),fieldValue='',isClear=False)
def lines_step(f,a,m,move,transfer,lot):
    """a = the create step; m = the list; move/transfer = (node, type, action); lot = text template or (node, field)"""
    def ch(d):
        out=[]
        for x in copy.deepcopy(TF):
            i=x['fieldId']
            if i=='6ac327555e337edf2bf1bfaa': x['fieldValue']='' ; 
            if x.get('nodeId')=='6b0f81ded8ba16a402f3b624': from_node(x,move[0],move[1],move[2],'6ac3228d6f62fbbb4fe6e613',x['fieldValueId'],x['fieldValueType'] or 29)
            elif x.get('nodeId')=='6b0f8227d65a9e3ec9a2a8ec': from_node(x,transfer[0],transfer[1],transfer[2],'6ac303825e337edf2bf1b7b4',x['fieldValueId'],x['fieldValueType'] or 29)
            if i=='6ac3239c0e590eb436fe2de4': x['fieldValue']=f'${m}-qty$'
            if i=='6ac327555e337edf2bf1bfba' and isinstance(lot,str): x.update(nodeId='',sureNodeId='',fieldValueId='',fieldValueType='',nodeAppId='',nodeAppType=0,nodeTypeId=0,nodeActionId='',fieldValue=f'${m}-unit$')
            if i=='6ac327555e337edf2bf1bfaa':
                if isinstance(lot,str): x['fieldValue']=lot
                else: from_node(x,lot[0],0,'','6b29ff7360452c88e554e7f3',lot[1],29)
            out.append(x)
        d.update(appId=LINE,appType=1,actionId='1',selectNodeId=m,fields=out)
    g=f.set(a,ch)
    for x in g['fields']:
        if x.get('fieldValue') or x.get('nodeId'): print('    ',x['fieldId'][-4:],x.get('alias'),'<-',x.get('nodeName'),x.get('fieldValueName'),str(x.get('fieldValue'))[:70])
def put(f,after,name,inputs,test,code):
    n=f.add(after,CODE,name,action='102')
    def ch(d): d['code']=code; d['inputDatas']=[{'name':k,'value':v} for k,v in inputs]; d['maxRetries']=1
    f.set(n,ch); r=fn.test_code(s,f.wid,n,code,[{'name':k,'value':test[k]} for k,_ in inputs],action_id='102'); assert r['status']==1; print('   test',[(c['controlId'],str(c['value'])[:160]) for c in r['data']['controls']]); return n
EXL=(lambda d:d.get('data',d))(fn.get_node_detail(s,PL,'6b214f41663670b2ce5d5b34',MANY))['fields']
EXC=(lambda d:d.get('data',d))(fn.get_node_detail(s,PL,'6b2a493ffde3866cd818b46a',MANY))['filters']
def lst(f,c,name):
    m=f.add(c,MANY,name,action='404'); fl=json.loads(json.dumps(EXL).replace('6b214f26663670b2ce5d5206',c).replace(PL,f.wid))
    f.set(m,{'appId':f'{f.wid}_{c}','appType':12,'selectNodeId':c,'actionId':'404','fields':fl}); return m
def components(go):
    f=Flow('6b2a0235ffa867db911675d4','MRP-B22','mrp')
    try:
        st='6b2a0235ffa867db911675d6'; q=f.add('Its stock move (Draft)',MANY,'The lots that went through it',action='400',ws=LINE)
        fl=json.loads(json.dumps(EXC).replace('6b2a493ffde3866cd818b46a',q).replace('6b0f81ded8ba16a402f3b624',st))
        f.set(q,{'appId':LINE,'appType':1,'actionId':'400','filters':fl,'sorts':[{'controlId':'ctime','isAsc':True}]})
        c=put(f,q,'How much of each lot comes back',[('lot',f'${q}-6ac327555e337edf2bf1bfaa$'),('qty',f'${q}-6ac3239c0e590eb436fe2de4$'),('unit',f'${q}-6ac327555e337edf2bf1bfba$'),('share','$6038a1cbf18158039fb40e68-e2f01a000000000000000002$')],
          {'lot':'["aaaaaaaa-1111-4111-8111-111111111111","bbbbbbbb-1111-4111-8111-111111111111"]','qty':'["2","3"]','unit':'["cccccccc-1111-4111-8111-111111111111","cccccccc-1111-4111-8111-111111111111"]','share':'0.5'},CODEJS)
        m=lst(f,c,'The lots that come back'); a=f.add(m,ACTION,'Their detailed operations',action='1',ws=LINE)
        lines_step(f,a,m,(f.id('Its stock move (Draft)'),6,'1'),(f.id('The transfer it goes on'),7,'406'),f'${m}-lot$')
        if go: f.publish(['The lots that went through it','How much of each lot comes back','The lots that come back','Their detailed operations'],'goods with lots or serial numbers move back in the lots the manufacturing order used')
        else: print(re.findall(r'(code .*|nodeId .*|message .*)',f.check()[1])); f.drop()
    except Exception as e: print('ERR',repr(e)[:900]); f.drop()
ONE='''// One entry when the unbuild order names a lot or serial number, so that this one leaves the stock; none when it names no lot, and Inventory then chooses.
var l=String(input.lot===undefined||input.lot===null?'':input.lot).trim(),units=[];
if(l&&l!=='[]'&&l!=='null')units.push({qty:parseFloat(String(input.qty).replace(/,/g,''))||0});
output={n:units.length,units:units};
'''
def product(go):
    f=Flow('6b2a022dffa867db9116646b','MRP-B21','mrp')
    try:
        st='6b2a022dffa867db9116646d'
        c=put(f,"The product's stock move (Draft)",'Does the order name a lot?',[('lot',f'${st}-6b2de9a24c38d63d3e83c091$'),('qty',f'${st}-6b29ff743c113f17705ed42b$')],{'lot':'x','qty':'2'},ONE)
        m=lst(f,c,'The lot to take apart'); a=f.add(m,ACTION,'The detailed operation of that lot',action='1',ws=LINE)
        lines_step(f,a,m,(f.id("The product's stock move (Draft)"),6,'1'),(f.id("Make the product's transfer (Draft)"),6,'1'),(st,'6b2de9a24c38d63d3e83c091'))
        if go: f.publish(['Does the order name a lot?','The lot to take apart','The detailed operation of that lot',"Make the components' transfer (Draft)"],'the lot or serial number of the unbuild order is the one that leaves the stock')
        else: print(re.findall(r'(code .*|nodeId .*|message .*)',f.check()[1])); f.drop()
    except Exception as e: print('ERR',repr(e)[:900]); f.drop()
if __name__=='__main__':
    go='go' in sys.argv
    if 'c' in sys.argv: components(go)
    if 'p' in sys.argv: product(go)
