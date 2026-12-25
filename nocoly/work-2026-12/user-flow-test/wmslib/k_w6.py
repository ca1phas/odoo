import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat/wmslib')
from k_w import *
from fixlib import _fn,_wf
N='Manufacturing - A set is counted again when a part is removed'
if 'w3' not in F:
    r=subprocess.run(['hap','--profile','nocoly','--json','workflow','create','-a',APP,'--type','worksheet','-n',N,'-d','When a component is deleted from the bill of a set, On Hand and Forecasted of the set are worked out again from the parts that are left.'],capture_output=True,text=True)
    d=json.loads(r.stdout); d=d.get('data',d); F['w3']=d.get('id') if isinstance(d,dict) else d; sv()
print(F['w3'])
f=mk(F['w3'],N); st=next(i for i,r in f.nodes.items() if r['type']==0)
if len(f.nodes)==1:
    S0='A part of a set is deleted'
    _fn.save_node(s,f.wid,st,0,{'appId':BL,'appType':1,'triggerId':'3','assignFieldIds':[],'returns':[],'operateCondition':[[cond(st,S0,0,'',lT,'Bill Type (Service)',11,'9',KIT)]]},name=S0); f._read()
    B='Its bill of materials'; b=f.add(st,SEARCH,B,action='406',ws=BM)
    f.set(b,{'appId':BM,'appType':1,'actionId':'406','filters':[{'spliceType':1,'conditions':[[cond(b,B,7,'406','rowid','Record ID',2,'9',[ref(st,S0,0,'',lB,'Bill of Materials')])]]}]})
    x=f.add(b,SUB,'The set is counted again',ws=BM); f.set(x,{'appId':BM,'appType':1,'selectNodeId':b,'executeType':1,'subProcessId':F['sub'],'subProcessName':'Manufacturing Sub - How many sets the parts are enough for','nextExecute':False,'fields':[],'executeAllCount':50000})
f.show(); f._read(); print(f.det[st].get('triggerId'),[(c['filedValue'],c['conditionId'],c['filedTypeId']) for c in (f.det[st].get('operateCondition') or [[]])[0]])
w=F['w3']; r=subprocess.run(['hap','--profile','nocoly','workflow','validate',w,'-a',APP],capture_output=True,text=True)
if not re.search(r'canPublish\s+true',r.stdout): sys.exit(r.stdout[-700:])
print((_wf.publish(s,w,True) or {}).get('isPublish')); i=wf_info(w); print(i['name'],i['on'],i['status'],i['version'])
change_log(kind='new workflow',id=w,name=i['name'],finding='MRP-B13',lane='wms',what='On Hand and Forecasted of a set follow a component that is deleted',before='',after=i['version'])
