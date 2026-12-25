import sys; sys.path.insert(0,'.')
from fixlib import *
from hap_cli.core import flow_node as _fn, workflow as _wf
wid=open('work-sales/dpwf.id').read(); od='6b2df481f628c04aa3d932a8'
f=Flow.__new__(Flow); f.wid,f.finding,f.lane,f.added,f.replaced=wid,'SALES-B5','sales',set(),set(); f._read(); lock(wid,'SALES-B5','sales')
try:
    f.set(od,{'appId':ws_id('Orders'),'appType':1}); print(f.d(od).get('appId'))
    t=hapout=subprocess.run(['hap','--profile','nocoly','workflow','validate',wid,'-a',APP,'--json'],capture_output=True,text=True).stdout; v=json.loads(t)['data']; print(v['valid'],v['canPublish'],[(i['severity'],i['code']) for i in v['issues']])
    if v['canPublish']:
        _wf.publish(s,wid,True); i=wf_info(wid); print(i)
        if i['on']: change_log(kind='workflow',id=wid,name=i['name'],finding='SALES-B5',lane='sales',steps=[x['name'] for x in f.rows],what='new workflow',before='',after=i['version'])
finally: unlock(wid)
