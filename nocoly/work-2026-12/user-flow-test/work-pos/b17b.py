import sys; sys.path.insert(0,'.')
from fixlib import *
f=Flow('6b175b917550ca82e60bd924','POS-B17','pos')
def cond(node,typ,name,fid,fname,ftype,cid,nid=None,nname='',ntype=None,act='',ctl='rowid',cname='Record ID',value=None):
    return {"nodeId":node,"nodeName":name,"nodeType":typ,"appType":1,"actionId":"406","filedId":fid,"filedValue":fname,"filedTypeId":ftype,"enumDefault":0,"conditionId":cid,
      "conditionValues":[{"nodeId":nid or "","nodeName":nname,"nodeType":ntype,"appType":1 if nid else None,"actionId":act,"controlId":ctl if nid else "","controlName":cname if nid else "","value":value}]}
try:
    shop=f.id('Its shop'); ses=f.id('The session'); wj=f.id('Which journal')
    tpl=f.d("The shop's cash method")
    n1='Another session of the shop that is closed'
    a=f.add(shop,SEARCH,n1,action='406',ws=ws_id('Sessions'))
    f.set(a,{'appId':ws_id('Sessions'),'actionId':'406','executeType':2,'filters':[{'spliceType':1,'conditions':[[
        cond(a,7,n1,'6ad9aacb8b55cec05721f233','POS Configuration',29,'33',shop,'Its shop',6,'20'),
        cond(a,7,n1,'6ad9aacb8b55cec05721f236','Status',11,'1',value={'key':'f409dc63-2a41-45f6-97d2-7b180c0f755d','value':'Closed & Posted'}),
        cond(a,7,n1,'rowid','Record ID',2,'2',ses,'The session',7,'406')]]}]})
    n2="The method's payment method line for money in"
    b=f.add(wj,SEARCH,n2,action='406',ws='6ac473560e590eb436fe48d5')
    f.set(b,{'appId':'6ac473560e590eb436fe48d5','actionId':'406','executeType':2,'filters':[{'spliceType':1,'conditions':[[
        cond(b,7,n2,'6ac473786f62fbbb4fe70097','Journal',29,'33',wj,'Which journal',14,'102','journal','journal'),
        cond(b,7,n2,'6ac473816f62fbbb4fe700a2','Payment Type',2,'1',value='Inbound')]]}]})
    n3='The account its payments are booked on'
    t=f.d("The method's intermediary account")
    fl=copy.deepcopy(t['fields']); fl[0]['fieldId']='6ac473756f62fbbb4fe70087'; fl[0].pop('fieldName',None)
    c=f.add(b,ACTION,n3,action='20',ws='6ac473560e590eb436fe48d5')
    f.set(c,{'appId':'6ac473560e590eb436fe48d5','selectNodeId':b,'fields':fl,'executeType':2,'relation':True})
    def ch(d):
        s0=d['code']
        def rep(x,y):
            nonlocal s0
            assert s0.count(x)==1,(s0.count(x),x[:60]); s0=s0.replace(x,y)
        rep("  if (str(input.kind) === 'open' && !none(input.opened)) why = 'The session is not opened yet.';\n",
            "  if (str(input.kind) === 'open' && !none(input.opened)) why = 'The session is not opened yet.';\n  // the first float of a shop is its own money put in the drawer: there is no earlier count it could differ from\n  else if (str(input.kind) === 'open' && !none(input.before)) why = 'The first float of the shop is not a difference.';\n")
        rep("    // amount: what the payments come to less what was counted\n",
            "    // amount: what the payments come to less what was counted. The payments are booked in full, so the difference comes\n    // off the account they were booked on: the bank side ends at what was counted and nothing stays open on a customer\n")
        rep("    var pm = str(input.mint) || str(input.posrec);\n","    var pm = str(input.jout) || str(input.jdef);\n")
        d['code']=s0; i=d['inputDatas'][0]
        d['inputDatas']+= [{**i,'name':'before','value':f'${a}-rowid$'},{**i,'name':'jout','value':f'${c}-rowid$'}]
    f.set('What the entry holds',ch)
    for x in (a,b): print([[(k['filedValue'],k['conditionId'],k['conditionValues'][0].get('nodeName'),k['conditionValues'][0].get('controlId'),k['conditionValues'][0].get('value')) for k in g] for g in f.d(x)['filters'][0]['conditions']])
    print(f.d(c)['selectNodeId'],f.check()[1][:200]); print({k:len(v) for k,v in f.diff(True).items()})
    open('work-pos/entry_new.js','w').write(f.code('What the entry holds'))
    if '--go' in sys.argv: f.publish([n1,n2,n3,'What the entry holds'],'first float of a shop is not booked; a bank count difference comes off the bank account, not the receivable')
    else: f.drop()
except BaseException as e: print('ERR',repr(e)[:900]); f.drop()
