from fixlib import *
from fixlib import _fn,_wf
import r5_new as N; N.LANE='sales2'
from r5_new import cond,ref
F='SVC-G1'; R='6b20174da62994a5e39a4485'; MF='6b2e3062bb0a1fd6d9c6eb23'; ACT='6b20174da62994a5e39a44a6'; RST='6b20174da62994a5e39a4490'
sub=open('work-sales2-g1.id').read(); f=N.mk(sub,F); q=f.id('The operation type for repairs')
def ig(d): d['filters'][0]['conditions'][0][2]['ignoreEmpty']=1
f.set(q,ig); print('ignore',f.d(q)['filters'][0]['conditions'][0][2]['ignoreEmpty'])
r=_wf.publish(s,sub,True); print('sub',(r or {}).get('isPublish'),wf_info(sub)); change_log(kind='new workflow',id=sub,name=wf_info(sub)['name'],finding=F,lane='sales2',what='makes, reopens or cancels the repair order of an order line',before=None)
B=sorted(__import__('glob').glob('fixes/backup/6b2b411df628c04aa336eb31.25165941.json'))[-1]; b=json.load(open(B))
p=N.mk('6b2b411df628c04aa336eb31',F); p.before=b['details']; p.info=b['info']; p.backup=B
print(p.diff(quiet=True).keys()); p.publish(['Which lines make something?','Is a service sold that is a repair?','Yes, a repair','No repair','Its repairs','It makes its repair order'],'a service with Create on Order Repair Order makes a repair order')
c=Flow('6b2aa533becccd95cf88821c',F,'sales2')
try:
    st=next(i for i,x in c.nodes.items() if x['type']==START); K=[('f95e339d-2450-4423-bd90-f1b9a9dbd6e8','New'),('b5c1930b-86af-4adb-94f2-578361696632','Confirmed'),('628d0205-a0f2-4d25-9ef6-0592986a6046','Under Repair')]
    m=c.add('Cancel each of them',MANY,'The repairs its services made are cancelled',action='412',ws=R)
    c.set(m,{'appId':R,'appType':1,'actionId':'412','executeType':2,'filters':[{'spliceType':1,'conditions':[[cond(m,13,'6b2aee1860452c88e555c09b','Sales Order',29,'33',[ref(st,0,'rowid','Record ID')],'412',1),cond(m,13,MF,'Order line it was made for (Service)',2,'7',[],'412'),cond(m,13,RST,'Status',11,'1',[{'value':{'key':k,'value':v}} for k,v in K],'412')]]}],'fields':[{'fieldId':ACT,'type':2,'fieldValue':'Cancel Repair'}]})
    print([(k['filedId'][-4:],k['conditionId'],len(k['conditionValues'])) for k in c.d(m)['filters'][0]['conditions'][0]],[(x['fieldId'][-4:],x['fieldValue']) for x in c.d(m)['fields']])
    c.publish(['The repairs its services made are cancelled'],'a cancelled order cancels the open repairs its services made')
except BaseException as e: print('ERR',e); c.drop()
