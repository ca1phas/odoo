import sys; sys.path.insert(0,'.')
from fixlib import *
R=json.load(open('work-pos/r2/return_nodes.json'))
W='6adb01a466b2b75000f6e8bc'; T='6adb01a466b2b75000f6e8b8'
OPT='6ac3228791143e1169ecc0aa'; LOC='6ac322810e590eb436fe2d65'; TR='6ac303825e337edf2bf1b7b4'; LINES='6ad9d4bfcf181d9d8633a2aa'; MV='6ac3228d6f62fbbb4fe6e613'; ORD='6ad9d4a58b55cec05721fde6'
RT='6b2e2af84c38d63d3e83f3b4'
f=Flow(W,'POS-B11','pos2'); M={}; N={}
def tr(x):
    t=json.dumps(x,ensure_ascii=False)
    for a,b in M.items(): t=t.replace(a,b)
    for a,b in N.items(): t=t.replace(f'"nodeName": "{a}"',f'"nodeName": "{b}"')
    return json.loads(t)
def cp(after,old,name,ws,edit=None):
    o=R[old]; nid=f.add(after,o['type'],name,action=o['action'] or '',ws=ws); M[o['id']]=nid; N[old]=name
    d=tr(o['d']); d['name']=name
    if edit: edit(d)
    if o['type']==CODE:
        c=d['code']
        try: c=base64.b64decode(c).decode()
        except Exception: pass
        d['code']=c
    f.set(nid,lambda x:(x.clear(),x.update(d))); return nid
def get(after,name,ws,src,field):
    nid=f.add(after,ACTION,name,action='20',ws=ws)
    f.set(nid,{'appId':ws,'appType':1,'actionId':'20','selectNodeId':src,'fields':[{'fieldId':field}],'executeType':2,'relation':True}); return nid
used=set()
def branch(after,name,yes,cond,no):
    b=f.add(after,BRANCH,name,extra={'gatewayType':2}); p=[r['id'] for r in f.rows if r['type']==PATH and r['id'] in f.added and r['id'] not in used]; used.update(p)
    f.set(p[0],lambda d:d.update(name=yes,operateCondition=cond)); f.set(p[1],lambda d:d.update(name=no,operateCondition=[])); return b,p[0],p[1]
def gt0(node): return [[{'nodeId':node,'nodeName':f.nodes[node]['name'],'nodeType':9,'appType':1,'actionId':'105','filedId':'number_fx_id','filedValue':'Result','sourceType':0,'filedTypeId':6,'enumDefault':0,'conditionId':'12','conditionValues':[{'value':'0'}]}]]
try:
    M[R['Refund Status -> Paid']['id']]=T; N['Refund Status -> Paid']='Status Changed'
    M[R["The shop's operation type"]['id']]=f.id("The shop's operation type")
    M[R["Where the shop's goods are"]['id']]=f.id('Get Source Location'); N["Where the shop's goods are"]='Get Source Location'
    M[R['Get Source']['id']]=f.id('Get Destination Location'); N['Get Source']='Get Destination Location'
    a=cp('Count Stock Moves','Find Refunded Lines','Lines that come back',LINES)
    c=cp(a,'Count Return Moves','How many lines come back',MV,lambda d:d.update(appId=LINES,selectNodeId=a))
    M.pop(R['Count Return Moves']['id']); N.pop('Count Return Moves')
    b,y,n=branch(c,'Does anything come back?','Goods come back',gt0(c),'Nothing comes back')
    dest=re.search(r'"controlId": "([0-9a-f]{24})", "controlName": "Destination Location"',json.dumps(R['Where the returns type puts goods']['d'])).group(1)
    t1=get(y,'Its returns type',OPT,f.id("The shop's operation type"),'6ac327605e337edf2bf1bff0'); M[R['Its returns type']['id']]=t1
    t2=get(t1,'Where the returns type puts goods',LOC,t1,dest); M[R['Where the returns type puts goods']['id']]=t2
    k=cp(t2,'On which type, and to where?','On which type, and to where?','')
    f.results(k,{'type':'a','ret':'b','a':'c','b':'d'})
    t3=cp(k,'The type the return is made on','The type the return is made on',OPT)
    t4=cp(t3,'Get Destination','Where the returned goods go',LOC)
    def mk(d):
        for x in d['fields']:
            if x['fieldId']=='6ac3275b896787ba36304b48': x.update(nodeAppType=0,nodeId='',nodeAppId='',fieldValueId='',fieldValue='',nodeName='',fieldValueName='',nodeTypeId=0,nodeActionId='',sureNodeId='')
            if x['fieldId']=='6ac313b75e337edf2bf1ba1d': x['fieldValue']=f'Return created by POS for the goods taken back on order ${T}-6ad9d4a68b55cec05721fdf0$. Stock is posted when Inventory validates this return.'
    m=cp(t4,'Create Draft Return Transfer','Create Return Transfer',TR,mk)
    s1=cp(m,'Create Return Move per Line','A stock move for each line that comes back',LINES)
    l=cp(s1,'Find Return Moves Created','Return moves created',MV)
    c2=cp(l,'Count Return Moves','Count the return moves',MV)
    b2,y2,n2=branch(c2,'Any goods to take back?','Goods to take back',gt0(c2),'Services only')
    rm=cp(n2,'Remove Empty Return','Remove the empty return',TR)
    cp(rm,'Refund: Not Applicable','No goods come back: Not Applicable',ORD)
    b3,y3,n3=branch(y2,'Did the order also hand goods over?','Yes, an exchange',gt0(f.id('Count Stock Moves')),'No, a return')
    L=R['Link Refund to Return (To Deliver)']
    cp(y3,'Link Refund to Return (To Deliver)','The order names its return beside its delivery',ORD,lambda d:d.update(fields=[{**x,'fieldId':RT,'alias':'return_picking_id'} for x in d['fields'] if x['type']==29]))
    cp(n3,'Link Refund to Return (To Deliver)','The order names its return',ORD)
    cp(b3,'Validate the return at once','Validate the return at once',TR)
    g=f.add('Remove Empty Delivery',BRANCH,'Did a return set the status?',extra={'gatewayType':2,'moveType':1}); p=[r['id'] for r in f.rows if r['type']==PATH and r['id'] in f.added and r['id'] not in used]; used.update(p)
    z=gt0(c); z[0][0]['conditionId']='13'
    f.set(p[0],lambda d:d.update(name='No: nothing came back',operateCondition=z)); f.set(p[1],lambda d:d.update(name='Yes',operateCondition=[]))
    f.show(); print('leftover ids:',[v['id'] for v in R.values() if v['id'] in json.dumps([f.det[i] for i in f.added]) and v['id'] not in M.values()])
    print('code results',[x['controlId'] for x in f.det[k].get('controls') or []])
    json.dump({'added':list(f.added)},open('work-pos/r2/w2.json','w'))
    json.dump({i:f.det[i] for i in f.added},open('work-pos/r2/w2_new.json','w'),ensure_ascii=False)
    ok,t=f.check(); print(ok,t[:600])
    if '--pub' in sys.argv:
        f.publish([f.nodes[i]['name'] for i in f.added],'goods given back on a till order without an old sale come back to stock on a return of their own')
    else: f.drop()
except Exception as e:
    import traceback; traceback.print_exc(); f.drop()
