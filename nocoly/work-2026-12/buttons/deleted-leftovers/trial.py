"""What happens to a button's workflow when the button is deleted?  Two trial buttons of my own on TEST PT formulas.   python3 trial.py make | press | delete | look"""
import sys,json,time; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
from fixlib import _ws,_wf,_fn
P='/tmp/claude-0/s/904649822862/scratchpad/buttons/trial.json'; X=Sheet('TEST PT formulas','BUTTONS','dates'); ROW='180fe9be-dd98-466e-aaf4-cf288e90d726'; DESC='6b2ad4f960452c88e555ba8d'; step=sys.argv[1]
def raw(i):
    try: r=_wf.get_process_by_id(s,i); r=r.get('data',r) if isinstance(r,dict) else r; return {k:r.get(k) for k in('id','name','enabled','deleted','publishStatus','startAppType','lastPublishDate')} if isinstance(r,dict) else r
    except Exception as e: return 'ERR '+str(e)[:120]
def val(): g=s.api_call('Worksheet','GetRowDetail',{'worksheetId':X.id,'rowId':ROW,'getType':1,'appId':APP}); g=g.get('data',g); return json.loads(g['rowData']).get(DESC)
def listed(i): L=_wf.get_process_list(s,APP,page_size=5000); L=L if isinstance(L,list) else L['data']; h=[x for x in L if x['id']==i]; return (h[0]['name'],h[0]['enabled']) if h else 'not in the list'
if step=='make':
    out={}
    for n in('TEST trial A','TEST trial B'):
        _ws.save_button(s,X.id,{'name':n,'showType':1,'clickType':1,'confirmMsg':'','sureName':'OK','cancelName':'Cancel','isAllView':0,'displayViews':[],'workflowType':1,'writeObject':0,'writeType':0,'writeControls':[],'filters':[],'color':'#1677ff','icon':'','desc':'','advancedSetting':{'detailviews':'[]','listviews':'[]'}},app_id=APP); b=X.button(n); p=_wf_=None
        for k in range(8):
            p=_ws.get_process_by_trigger_id(s,X.id,b['btnId']); p=p.get('data',p) if isinstance(p,dict) else p
            if p: break
            time.sleep(1)
        out[n]=(b['btnId'],p[0]['id']); print(n,b['btnId'],'workflow',p[0]['id'],p[0].get('name')); change_log(kind='button',id=b['btnId'],name='TEST PT formulas: '+n,finding='BUTTONS',lane='dates',what='trial button of my own: what happens to the workflow of a deleted button',before='')
    json.dump(out,open(P,'w'))
def mk(w):
    f=Flow.__new__(Flow); f.wid,f.finding,f.lane,f.added,f.replaced=w,'BUTTONS','dates',set(),set(); f.info=dict(name=''); f._read(); return f
O=json.load(open(P)); A,WA=O['TEST trial A']; B,WB=O['TEST trial B']
if step=='flows':
    f=mk(WA); st=[i for i,r in f.nodes.items() if r['type']==START][0]; a=f.add(st,ACTION,'Note that A ran',action='2',ws=X.id); f.set(a,{'appId':X.id,'appType':1,'actionId':'2','selectNodeId':st,'fields':[{'fieldId':DESC,'type':2,'enumDefault':2,'fieldValue':'A ran $5d39140d381d42d20db0c4da-nowTime$'}]}); print(str(_wf.publish(s,WA,True))[:160])
    f=mk(WB); st=[i for i,r in f.nodes.items() if r['type']==START][0]; a=f.add(st,SUB,'Run A',ws=X.id); f.set(a,{'appId':X.id,'appType':1,'selectNodeId':st,'executeType':3,'subProcessId':WA,'subProcessName':'TEST trial A','nextExecute':True,'executeAllCount':50000}); print(str(_wf.publish(s,WB,True))[:160])
if step=='press':
    b4=val(); s.workflow_call('process/startProcess',{'appId':X.id,'sources':[ROW],'triggerId':B,'pushUniqueId':str(int(time.time()*1000))}); 
    for k in range(10):
        time.sleep(1.5); v=val()
        if v!=b4: break
    print('before:',b4,'| after pressing B:',v,'|','A RAN' if v!=b4 else 'A DID NOT RUN')
if step=='delete': print('answer',_ws.delete_button(s,X.id,A,app_id=APP)); change_log(kind='button',id=A,name='TEST PT formulas: TEST trial A',finding='BUTTONS',lane='dates',what='trial button deleted',before='')
if step=='restore': print('answer',s.api_call('Worksheet','OptionWorksheetBtn',{'appId':APP,'viewId':'','btnId':A,'worksheetId':X.id,'optionType':11})); time.sleep(2)
print('A',raw(WA),'|',listed(WA)); print('B',raw(WB),'|',listed(WB)); print('buttons',[b['name'] for b in X.buttons()])
