"""a full copy of the seven buttons, of the workflows behind them (every step) and of the purchase views that name one, before anything changes"""
import sys,json,time; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat'); sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/buttons')
from fixlib import *
from seven import SEVEN
import os
D='/tmp/claude-0/s/904649822862/scratchpad/buttons/seven_before/'; os.makedirs(D,exist_ok=True); W=json.load(open('/tmp/claude-0/s/904649822862/scratchpad/buttons/seven_wf.json')); B=[]
for i,(w,n) in SEVEN.items():
    S_=Sheet(w,'LOOK','dates'); b=[x for x in S_.buttons() if x['btnId']==i][0]; B.append({'worksheet':w,'worksheetId':S_.id,'workflow':W.get(i),**b})
json.dump(B,open(D+'buttons.json','w'),ensure_ascii=False,indent=1); print(len(B),'buttons kept')
P=Sheet('Purchase Orders','LOOK','dates'); V=[v for v in P.views() if '6b1fa9917b41a95eb722a70c' in json.dumps(v)]; json.dump(V,open(D+'purchase-views.json','w'),ensure_ascii=False); print(len(V),'views kept')
def keep(p):
    f=Flow.__new__(Flow); f.wid,f.finding,f.lane,f.added,f.replaced=p,'LOOK','dates',set(),set(); f.info=dict(name=''); f._read(); o={'info':wf_info(p),'steps':[{**f.nodes[k],'detail':f.d(k)} for k in f.nodes]}; json.dump(o,open(D+f'workflow.{p}.json','w'),ensure_ascii=False); return o['info']['name'],len(o['steps'])
for p in('6ab3475b789584ded34a29cf','6b1fa991406cffbe8aa21ec9','6b2b5a6cfde3866cd8ef14c3'): print(keep(p))
