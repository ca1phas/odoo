from fixlib import *
W='6b2b9df6f628c04aa3705fa6'; D=Sheet('Purchase Order Lines').c('Down payment')['controlId']
f=Flow(W,'PURCHASE-B10','purchase')
try:
    c=[i for i,n in f.nodes.items() if f.det.get(i,{}).get('actionId')=='1' and f.det[i].get('appId')==ws_id('Purchase Order Lines')]; print([(f.nodes[i]['name'],f.det[i].get('appId')) for i in f.nodes if f.det.get(i,{}).get('actionId')=='1']); assert len(c)==2; print(c)
    ST=[i for i,n in f.nodes.items() if n['type']==START][0]
    def ch(d):
        s_=[x for x in d['fields'] if x['nodeId']==ST][0]
        n={k:copy.deepcopy(v) for k,v in s_.items()}; n.update(fieldId=D,type=36,fieldValueId=D,fieldValueName='Down payment',fieldValueType='36',nodeId=ST,sureNodeId=ST)
        h=[x for x in d['fields'] if x['fieldId']==D]
        if h: h[0].update({k:n[k] for k in ('nodeId','sureNodeId','nodeAppType','nodeAppId','nodeName','nodeTypeId','nodeActionId','fieldValueId','fieldValueName','fieldValueType')}|{'notEmptyActionField':False})
        else: d['fields'].append(n)
    [f.set(i,ch) for i in c]; f.publish([f.nodes[i]['name'] for i in c],'a down payment line stays one on the duplicate')
except BaseException as e: print('ERR',repr(e)); f.drop(); raise
