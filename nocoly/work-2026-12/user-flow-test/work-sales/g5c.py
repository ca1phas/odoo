from fixlib import *
from fixlib import _fn,_wf
wid='6b2e1bb7ffa867db916ce6de'; OL=ws_id('Order Lines')
f=Flow.__new__(Flow); f.wid,f.finding,f.lane,f.added,f.replaced=wid,'SALES-G5','sales',set(),set(); f._read(); lock(wid,'SALES-G5','sales')
try:
    st=[i for i in f.det if f.nodes[i]['type']==0][0]
    C=lambda n,name,fid,fn,ft,src,cid,vals:{"nodeId":n,"nodeName":name,"nodeType":13,"appType":1,"actionId":"400","filedId":fid,"filedValue":fn,"sourceType":src,"filedTypeId":ft,"enumDefault":0,"conditionId":cid,"conditionValues":vals}
    nm='Its shipping lines that are not invoiced'
    m=[i for i in f.det if f.nodes[i]['name']==nm]
    m=m[0] if m else f.add(st,13,nm,None,action='400',ws=OL)
    def g(d):
        d['appId']=OL; d['execute']=True; d['appType']=1
        d['filters']=[{"spliceType":1,"conditions":[[
          C(m,nm,"6ab0c740e43d174ab37535b1","Orders",29,33,"33",[{"nodeId":st,"nodeName":f.nodes[st]['name'],"nodeType":0,"appType":1,"controlId":"rowid","controlName":"Record ID"}]),
          C(m,nm,"6b2529d53c113f17705cee29","Is a Delivery",36,0,"29",[]),
          C(m,nm,"6ab0c864e43d174ab37535fc","Quantity Invoiced",31,0,"9",[{"value":"0"}])]]}]
    f.set(m,g)
    x=[i for i in f.det if f.nodes[i]['name']=='The shipping charge goes'] or [f.add(m,ACTION,'The shipping charge goes',{'selectNodeId':m,'appId':OL},action='3',ws=OL)]
    f._read(); f.show(); d=f.d(m); print(json.dumps([(c['filedValue'],c['filedTypeId'],c['conditionId'],[ (v.get('value'),v.get('controlName')) for v in c['conditionValues']]) for c in d['filters'][0]['conditions'][0]])); print({k:f.d(x[0]).get(k) for k in('selectNodeId','actionId','appId')})
    assert len(d['filters'][0]['conditions'][0])==3 and d['appId']==OL
    ok,t=f.check(); print(ok,t[-500:])
    if ok:
        print(_wf.publish(s,wid,True)); i=wf_info(wid); print(i)
        change_log(kind='new workflow',id=wid,name=i['name'],finding='SALES-G5',lane='sales',what='button Remove Shipping 6b2e1bb73c113f17706434a7 on Orders and its workflow',before='',after=i['version'])
finally: unlock(wid)
