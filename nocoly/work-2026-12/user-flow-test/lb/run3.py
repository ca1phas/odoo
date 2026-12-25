import sys,time
from lib import *
from lib import _wf,_fn
F=json.load(open('lb/turn.json')); X=F['trial3']; rid='00ab8219-46b2-4fc5-b281-e060108596ee'; OWN='6ac3275b896787ba36304b40'
def val():
    x=s.api_call('Worksheet','GetRowDetail',{'worksheetId':TR,'rowId':rid,'getType':1,'appId':APP,'getTemplate':False}); d=x.get('data',x); return json.loads(d['rowData']).get(OWN)[:90]
def put():
    x=subprocess.run(['hap','--profile','nocoly','worksheet','record','update',TR,rid,'-a',APP,'--fields-json',json.dumps([{'id':OWN,'value':['4b9b6d87-4e05-42ed-9a56-a77b985d34e3']}]),'--ignore-rules','--no-defaults'],capture_output=True,text=True); print(x.returncode,x.stderr[-100:])
def go():
    info=_wf.get_process_api_info(s,X); inp=[dict(c,value='x') for c in (info.get('inputs') or info.get('controls') or [])]; s.workflow_call('process/startProcessByPBC',{'processId':X,'appId':APP,'title':'empty','controls':inp}); time.sleep(5)
put(); print('set      ',val()); go(); print('node with nothing found ->',val())
f=mk(X); u=f.id('Two empty values'); a=f.id('The transfer')
f.set(u,lambda d:d.update(fields=[{'fieldId':OWN,'type':29,'enumDefault':1,'nodeAppType':1,'nodeAppId':TR,'nodeId':a,'sureNodeId':a,'nodeName':'The transfer','nodeTypeId':7,'nodeActionId':'406','fieldValueId':'6ac3275b896787ba36304b38','fieldValueName':'Backorder Of','fieldValueType':'29','fieldValue':''}])); _wf.publish(s,X,True)
put(); print('set      ',val()); go(); print('empty field of a record ->',val())
