from g7_lib import *
from fixlib import _fn,_wf
U=json.load(open('g7_sub.json'))['U']
_wf.rename_process(s,U,'CRM Sub - Merge an opportunity into another','Moves what one opportunity has to the one that stays, then marks it Merged and archives it. Called by CRM - Merge opportunities.')
_wf.rename_process(s,W,'CRM - Merge opportunities','The most advanced of the ticked opportunities stays and takes over the activities, orders, notes and tags of the others, which are archived.')
for w in (U,W):
    ok=subprocess.run(['hap','--profile','nocoly','workflow','validate',w,'-a',APP],capture_output=True,text=True).stdout
    r=_wf.publish(s,w,True); print(w,r.get('isPublish'),str(r.get('processWarnings')),('valid       true' in ok)); i=wf_info(w); print(i)
    change_log(kind='new workflow',id=w,name=i['name'],finding='CRM-G7',lane='crm',what='merging opportunities',before='')
