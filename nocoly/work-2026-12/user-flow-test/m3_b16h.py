from fixlib import *
from r5_new import cond,ref,search
BL='6b200b8a050e3b2a11d0d37e'; BM='6b200bba6833155b66a63a3c'; ST='6b200bba6833155b66a63a39'; B=ws_id('Bills of Materials'); M=ws_id('Manufacturing Orders')
OPEN=[{'value':{'key':'4dfdd124-39de-4fa5-b94b-d7c1090db781','value':'Draft'}},{'value':{'key':'49a2402f-930c-4ab4-a601-ac0ef8e7f391','value':'Confirmed'}}]
for k,i in enumerate(open('m3_b16m.id').read().split(',')):
    f=Flow(i,'MRP-B16','mrp2')
    try:
        st=next(x for x,n in f.nodes.items() if n['type']==START); src=(st,0,'rowid','Record ID'); nm=['Its open orders']
        if k<2:
            q=search(f,st,'The bill',B,[('rowid','Record ID',2,'1',[ref(st,0,BL,'Bill of Materials')])]); src=(q,7,'rowid','Record ID','406'); nm.append('The bill')
        g=f.id('Its open orders')
        f.set(g,{'filters':[{'spliceType':1,'conditions':[[cond(g,13,BM,'Bill of Material',29,'33',[ref(*src)],'400',1),cond(g,13,ST,'State',11,'1',OPEN,'400')]]}]})
        d=f.d(g); print([(c['filedValue'],c['conditionId'],[(v.get('nodeId','')[-4:],v.get('controlId'),(v.get('value') or {}).get('value') if isinstance(v.get('value'),dict) else v.get('value')) for v in c['conditionValues']]) for c in d['filters'][0]['conditions'][0]])
        f.publish(nm,'finds the draft and confirmed orders of the bill')
    except BaseException as e: print('ERR',repr(e)); f.drop(); raise
f=Flow(open('m3_b16.id').read(),'MRP-B16','mrp2'); n='The order, while its bill can be taken over'
try:
    q=f.id(n); st=next(x for x,y in f.nodes.items() if y['type']==START)
    f.set(q,{'filters':[{'spliceType':1,'conditions':[[cond(q,7,'rowid','Record ID',2,'1',[{**ref(st,0,'rowid','Record ID'),'appType':8}],'406'),cond(q,7,ST,'State',11,'1',OPEN,'406')]]}]}); f.publish([n],'draft or confirmed')
except BaseException as e: print('ERR',repr(e)); f.drop(); raise
