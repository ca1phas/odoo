from fixlib import *
import collections
C=Sheet('Contacts','PURCHASE-B18','purchase'); co=json.load(open('purchase-work/b18.co.json')); a,b,r=[co[k] for k in('Received Lines Ordered (Service)','Received on Time (Service)','On-time Rate')]
def all_():
    out=[];p=1
    while True:
        x=s.api_call('Worksheet','GetFilterRows',{'worksheetId':C.id,'appId':APP,'viewId':C.id,'pageSize':500,'pageIndex':p,'searchType':1,'filterControls':[],'fastFilters':[],'navGroupFilters':[],'sortControls':[],'notGetTotal':True}); d=x.get('data',x); d=d.get('data',d) if isinstance(d,dict) else d; out+=d; p+=1
        if len(d)<500: return out
print('before',collections.Counter(str(x.get(r)) for x in all_()))
expr=f'IF(ISBLANK(${a}$),"No data yet",IF(${a}$>0,CONCAT(ROUND(IF(ISBLANK(${b}$),0,${b}$)/${a}$*100,0),"%"),"No data yet"))'
C.change({'On-time Rate':{'dataSource':json.dumps({'type':'mdfunction','expression':expr,'status':1})}},'computed on every contact')
time.sleep(30); print('after',collections.Counter(str(x.get(r)) for x in all_()))
