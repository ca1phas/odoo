from fixlib import *
from fixlib import _ws
w=Sheet('Activities','CRM-G9','crm'); A='6b2e1354bb0a1fd6d9c6d2a0'; B='6b2e13ab4c38d63d3e83e0ad'; by={c['controlId']:c for c in w.controls}
w.change({A:{'row':25,'col':0,'size':12},B:{'controlName':'ZZ obsolete – Feedback','fieldPermission':'000','desc':'Not used.','hint':''},'Source Plan Launch':{'row':26},'Document':{'row':27},'Kind':{'row':28}},'Feedback stands below Notes; the second Feedback, made twice by mistake today, is hidden')
b=w.button('Mark Done'); w._backup('buttons',w.buttons())
d={k:v for k,v in b.items() if k not in('updateTime','updateAccountId')}
d.update(clickType=3,enableConfirm=False,writeObject=1,writeType=1,writeControls=[{'controlId':A,'type':2,'defsource':''}],desc='Complete this activity, note what came out of it and record the completion date.')
_ws.save_button(s,w.id,d,btn_id=b['btnId'],app_id=APP); n=w.button('Mark Done'); print({k:(b.get(k),n.get(k)) for k in n if n.get(k)!=b.get(k)})
change_log(kind='button',id=b['btnId'],name='Activities: Mark Done',finding='CRM-G9',lane='crm',what='asks for the feedback',before='only a question')
l=Sheet('Leads','CRM-G9','crm'); sc=l.c('Activities')['showControls']
if A not in sc: l.change({'Activities':{'showControls':sc+[A]}},'the activities of an opportunity show their feedback')
