#!/usr/bin/env python3
"""keeps verdicts/crm.json; edit V (flows) and D (findings) and run"""
import json, os
R=os.path.dirname(os.path.abspath(__file__))
V=[]; D=[]; N=[]
def v(id,verdict,why,records): V.append({"id":id,"verdict":verdict,"why":why,"records":records})
def d(id,flow,step,kind,title,happens,should,repeat,cause,where,owner,effect,evidence,seen_twice=True):
    D.append({"id":id,"flow":flow,"step":step,"kind":kind,"title":title,"happens":happens,"should":should,"repeat":repeat,"cause":cause,"where":where,"owner":owner,"effect":effect,"evidence":evidence,"seen_twice":seen_twice})
exec(open(f"{R}/crm_verdicts_data.py").read())
json.dump({"module":"crm","flows":V,"findings":D,"noticed":N},open(f"{R}/verdicts/crm.json","w"),ensure_ascii=False,indent=1)
print(len(V),"flows",{k:sum(x["verdict"]==k for x in V) for k in("satisfied","partly","bug")},len(D),"findings",len(N),"noticed")
