"""step 2: deletes the five free buttons, one after the other, into the trash; stops at the first surprise"""
import sys,json,time; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat'); sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/buttons')
from btnlib import *
from fixlib import _ws,_wf
from seven import SEVEN
D='/tmp/claude-0/s/904649822862/scratchpad/buttons/seven_before/'; ALL=json.load(open(D+'all-buttons.json')); W=json.load(open('/tmp/claude-0/s/904649822862/scratchpad/buttons/seven_wf.json'))
FREE=['6ab0cbf4bd43f55762c78575','6ab3475bbd43f55762240a11','6b1fa9917b41a95eb722a70c','6b2ac95760452c88e555b6c7','6b2b5a6cbb0a1fd6d9c352b8']
assert not set(FREE)&{'6ac5be1d5e337edf2bf1f756','6b20d6d96833155b66a66d18'}
for i in FREE:
    w,n=SEVEN[i]; ws=ws_id(w); was={b['btnId']:b for b in ALL[ws]}; cur={b['btnId']:b for b in buttons(ws)}
    if i not in cur: print(w,n,'was gone already'); continue
    b=cur[i]; assert b['isAllView']==0 and not b.get('displayViews') and json.loads((b.get('advancedSetting') or {}).get('detailviews') or '[]')==[] and json.loads((b.get('advancedSetting') or {}).get('listviews') or '[]')==[],'it is shown somewhere'
    r=_ws.delete_button(s,ws,i,app_id=APP); time.sleep(1); now_={b['btnId']:b for b in buttons(ws)}; t=_ws.get_buttons(s,ws,app_id=APP,status=9); t=t.get('data',t) if isinstance(t,dict) else t
    lost=[was[k]['name'] for k in was if k not in now_ and k not in FREE]; moved=[(was[k]['name'],same(was[k],now_[k])) for k in was if k in now_ and same(was[k],now_[k])]
    p=W.get(i); pi=_wf.get_process_by_id(s,p) if p else None; pi=(pi.get('data',pi) if isinstance(pi,dict) else pi) if pi else None
    print(w,'›',b['name'],'| answer',r,'| gone',i not in now_,'| in the trash',any(x['btnId']==i for x in t or []),'| others lost',lost or 'none','| others changed',moved or 'none','| its workflow',(pi.get('name'),'deleted' if pi.get('deleted') else 'STILL THERE') if pi else 'had none',flush=True)
    change_log(kind='button',id=i,name=f"{w}: {b['name']}",finding='BUTTONS',lane='dates',what="hidden leftover deleted on Travis's word (26 Dec); it lies in the trash of the worksheet (Custom Action › trash)"+(', its workflow '+p+' went with it' if p else ''),before='')
    if i in now_ or lost or moved: raise SystemExit('STOP')
