from fixlib import *
from fixlib import _ws
def save_btn(w,old,new,what,finding):
    lock(w.id,finding,'pos')
    try:
        allb={b['btnId']:b for b in w.buttons()}; bk=w._backup('button',old)
        send={k:v for k,v in new.items() if k not in('updateTime','updateAccountId')}; send['appId']=APP
        r=_ws.save_button(s,w.id,send,btn_id=old['btnId'],app_id=APP); print(str(r)[:200])
        after={b['btnId']:b for b in w.buttons()}
        for i in allb:
            for k in allb[i]:
                if allb[i][k]!=after[i].get(k) and k!='updateTime': print('  ',allb[i]['name'],k,'->',str(after[i].get(k))[:500])
        change_log(kind='button',id=old['btnId'],name=w.name+': '+old['name'],finding=finding,lane='pos',what=what,backup=bk)
    finally: unlock(w.id)
