from fixlib import *
from wms_codetest import codetest
W='6ac5be1dacc2cad9b036c5d4'
f=Flow(W,'MRP-B11','purchase')
try:
    bom='Which bill of materials?'; how='How much is made, and for whom?'
    def c1(d):
        d['code']=d['code'].replace("|| 'none' };","|| 'none', op: id(input.op) || 'none' };",1)
        d['code']=d['code'].replace("gives bill, 'none' without any: a search on nothing stops a run.","gives bill, 'none' without any: a search on nothing stops a run; op (the record id of the operation the rule was made for) gives op.",1)
        d['inputDatas'].append({'name':'op','value':'$6ac5be31acc2cad9b036c967-6b2caf0660452c88e559baa4$','type':None,'nodeId':''}); d['testMap']=dict(d['testMap'],op='')
    f.set(bom,c1); assert "op: id(input.op)" in f.code(bom)
    codetest(f,f.id(bom),{'mode':'bill','own':'','variant':'','product':'','op':''})
    q=f.d('The bill of materials to make it by'); q=json.loads(json.dumps(q))
    cond=copy.deepcopy(q['filters'][0]['conditions'][0][0]); print({k:v for k,v in cond.items() if k!='advancedSetting'})
    op=f.add('The sales order of the transfer',SEARCH,'The operation the rule was made for',None,'406',f.d('An operation that waits for the product here')['appId'])
    cond['nodeId']=op; cond['nodeName']='The operation the rule was made for'
    cond['conditionValues'][0]['controlId']='op'; cond['conditionValues'][0]['controlName']='op'
    f.set(op,{'filters':[{'spliceType':1,'conditions':[[cond]]}],'executeType':2})
    def rel(after,name,src,fld,ws):
        return f.add(after,ACTION,name,{'selectNodeId':src,'actionId':'20','fields':[{'fieldId':fld,'type':29,'enumDefault':1,'notEmptyActionField':True}],'executeType':2},'20',ws)
    mv=f.d('The transfer it is on')['appId']; tr=f.d('The sales order of the transfer')['appId']; mo=f.d('The sales order of that')['appId']
    a=rel(op,'The transfer of that operation',op,'6ac327555e337edf2bf1bf5c',mv)
    b=rel(a,'The sales order of its transfer',a,'6ac313b75e337edf2bf1ba17',tr)
    c=rel(b,'The manufacturing order of that operation',op,'6b200bc17b41a95eb722be58',mv)
    e=rel(c,'The sales order of its manufacturing order',c,'6b2b5d634c38d63d3e808687',mo)
    def c2(d):
        x="sale: recent ? id(input.sale1) || id(input.sale2) : ''"; assert x in d['code']
        d['code']=d['code'].replace(x,"sale: id(input.sale3) || id(input.sale4) || (recent ? id(input.sale1) || id(input.sale2) : '')",1)
        y="order the waiting transfer, or the waiting manufacturing order, is for);"; assert y in d['code']
        d['code']=d['code'].replace(y,y+" sale3, sale4 (the same of the one operation the rule was made for: always taken);",1)
        d['inputDatas']+= [{'name':'sale3','value':f'${b}-rowid$','type':None,'nodeId':''},{'name':'sale4','value':f'${e}-rowid$','type':None,'nodeId':''}]
    f.set(how,c2)
    json.dump([op,a,b,c,e],open('purchase-work/b11.ids','w'))
    f.diff()
except Exception as x:
    print('ERR',repr(x)[:600]); f.drop(); raise SystemExit
import pickle; pickle.dump(dict(info=f.info,before=f.before,backup=f.backup,added=f.added),open('purchase-work/b11.pkl','wb'))
