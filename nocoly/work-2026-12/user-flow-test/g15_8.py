from fixlib import *
from fixlib import _wf
pid=open('g15.id').read().strip(); S='6b2e308de4b29d3f7deeb984'
for p in (S,pid):
    r=_wf.publish(s,p,True); print(p,json.dumps(r,ensure_ascii=False)[:400]); i=wf_info(p); print(i)
    change_log(kind='new workflow',id=p,name=i['name'],finding='CRM-G15',lane='crm',what='published',before='(new)',after=i['version'])
