from fixlib import *
from fixlib import _ws
log_fix('crm','CRM-G4','done','An opportunity of a salesperson who is in no sales team now gets the first active sales team (the oldest: Sales) a few seconds after saving, as in Odoo. A team that was chosen stays.','销售员不属于任何团队时，商机保存几秒后会自动得到第一个启用的销售团队（最早建立的 Sales），与 Odoo 一致。已选的团队不变。',objects=['workflow CRM - An opportunity belongs to its salesperson 6b2abd6cffa867db918b6045'],undo="undo('6b2abd6cffa867db918b6045','6b2d8ffdbecccd95cf798b7f')",test='Made an opportunity as Travis, who is in no team; one more with a team chosen.',seen='The first got Sales, stage and status unchanged; the second kept its team. Both runs done.',left='Sales Team is still empty on the new form until it is saved. Opportunities made earlier without a team stay without one until their salesperson changes. Quotations made without an opportunity were not looked at.',records=['a2bd5c01-3385-4e31-be41-788a6647cec2','6542c13a-b383-4de6-8790-5e671b2f524d'])
w=Sheet('Activities','CRM-G9','crm')
if not any(c['controlName']=='Feedback' for c in w.controls):
    w.add([{'controlName':'Feedback','type':2,'enumDefault':1,'alias':'feedback','size':12,'hint':'Write Feedback','desc':'What came out of this activity.','fieldPermission':'110','advancedSetting':{'sorttype':'en','analysislink':'1'}}],'the outcome of an activity')
F=w.c('Feedback')
if F['row']!=25: w.change({'Feedback':{'row':25,'col':0,'size':12},'Source Plan Launch':{'row':26},'Document':{'row':27},'Kind':{'row':28}},'Feedback stands below Notes')
b=w.button('Mark Done'); w._backup('buttons',w.buttons()); FID=w.c('Feedback')['controlId']
d={k:v for k,v in b.items() if k not in('updateTime','updateAccountId')}
d.update(clickType=3,enableConfirm=False,writeObject=1,writeType=1,writeControls=[{'controlId':FID,'type':2,'defsource':''}],desc='Complete this activity, note what came out of it and record the completion date.')
_ws.save_button(s,w.id,d,btn_id=b['btnId'],app_id=APP); n=w.button('Mark Done'); print({k:(b.get(k),n.get(k)) for k in n if n.get(k)!=b.get(k)})
change_log(kind='button',id=b['btnId'],name='Activities: Mark Done',finding='CRM-G9',lane='crm',what='asks for the feedback',before='only a question')
l=Sheet('Leads','CRM-G9','crm'); sc=l.c('Activities')['showControls']
if FID not in sc: l.change({'Activities':{'showControls':sc+[FID]}},'the activities of an opportunity show their feedback')
