exec(open('wmslib/g1_wf.py').read().split("if len(f.nodes)==1:")[0].split("js='const F")[0])
exec("st=F['st']; S0='A delivery is finished'\n"+open('wmslib/g1_wf.py').read().split("S0='A delivery is finished'")[1].split("SO='6ac3")[0])
o,t,c=F['o'],F['t'],F['c']; SAL='6ab0bff27d58b0f449316ae1'
fld=lambda n,**k:{'fieldId':A[n]['controlId'],'type':A[n]['type'],'enumDefault':A[n].get('enumDefault',0),**k}
def fr(n,node,name,label,cid,ws,typ,act='406',nt=7): return fld(n,nodeAppType=1,nodeAppId=ws,nodeId=node,sureNodeId=node,fieldValueId=cid,nodeName=name,fieldValueName=label,nodeTypeId=nt,nodeActionId=act,fieldValueType=str(typ))
key=lambda n,v:next(x['key'] for x in A[n]['options'] if x['value']==v)
if not any(r['type']==BRANCH for r in f.rows):
    b=f.add(c,BRANCH,'Is something missing, and is there a salesperson?',extra={'gatewayType':2}); ps=[x['id'] for x in f.rows if x['type']==PATH]
    cs=[[{**cond(c,'What was not sent',14,'102','note','note',2,'7'),'appType':12},cond(o,'Its order',7,'406',SAL,'Salesperson',26,'7')]]
    f.set(ps[0],lambda d:d.update(name='Yes',operateCondition=cs,conditions=cs)); f.set(ps[1],lambda d:d.update(name='No',operateCondition=[],conditions=[]))
    now_={'nodeAppType':100,'nodeTypeId':100,'sureNodeId':'5d39140d381d42d20db0c4da','nodeId':'5d39140d381d42d20db0c4da','fieldValueId':'nowTime','fieldValueName':'Current time','nodeName':'System'}
    n=f.add(ps[0],ACTION,'A to-do for the salesperson',action='1',ws=AC)
    f.set(n,{'appId':AC,'appType':1,'actionId':'1','executeType':0,'fields':[fr('Activity Types',t,'The activity type To-Do','Record ID','rowid',AT,2),fr('Order',o,'Its order','Record ID','rowid',O,2),fld('About',fieldValue=key('About','Order')),fld('Summary',fieldValue=f'Delivery ${st}-6ac313b75e337edf2bf1ba04$ was closed short'),fld('Due Date',**now_),fr('Assigned To',o,'Its order','Salesperson',SAL,O,26),fld('Status',fieldValue=key('Status','Scheduled')),fld('Active',fieldValue='1'),fld('Notes',fieldValue=f'${c}-note$')]})
f.show(); print(json.dumps(f.d(ps[0]).get('conditions') if 'ps' in dir() else '')[:700])
r=subprocess.run(['hap','--profile','nocoly','workflow','validate',wid,'-a',APP],capture_output=True,text=True); print(r.stdout[-500:],r.stderr[-300:])
