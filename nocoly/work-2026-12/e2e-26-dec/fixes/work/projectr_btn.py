"""change the words (or other plain keys) of one custom button; everything else goes back as it was read, and every key is compared afterwards"""
import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
def save_button(w,bt,change,what,finding,lane='projectr'):
    b=w.button(bt); src=open('/home/user/odoo/nocoly/build/buttons.py').read(); i=src.index('def ids('); j=src.index('def save_look('); ns={'re':re,'copy':copy,'json':json}; exec(src[i:j],ns)
    json.dump(b,open(f"{FIX}/backup/button-{b['btnId']}-{now():%d%H%M%S}.json",'w'),ensure_ascii=False)
    p={k:b.get(k) for k in ('btnId','name','isAllView','relationControl','writeType','writeObject','clickType','showType','enableConfirm','verifyPwd','workflowType','isBatch','color','icon')}
    p.update(worksheetId=w.id,appId=APP,filters=[ns['cond'](x) for x in b.get('filters') or []],confirmMsg=b.get('confirmMsg') or '',sureName=b.get('sureName') or '',cancelName=b.get('cancelName') or '',workflowId=b.get('workflowId') or '',desc=(b.get('desc') or '').strip(),writeControls=copy.deepcopy(b.get('writeControls') or []),addRelationControlId=b.get('addRelationControl') or '',advancedSetting=b.get('advancedSetting') or {},displayViews=b.get('displayViews') or [])
    p.update(change); lock(w.id,finding,lane)
    try: s.api_call('Worksheet','SaveWorksheetBtn',p)
    finally: unlock(w.id)
    a=w.button(b['btnId']); moved=[k for k in set(a)|set(b) if k not in ('updateTime','updateAccountId','iconUrl') and (a.get(k) or '')!=(b.get(k) or '')]; say('button',b['name'],'| differs after saving:',moved,{k:str(a.get(k))[:200] for k in moved})
    change_log(kind='button',id=b['btnId'],name=f"{w.name} › {b['name']}",finding=finding,lane=lane,steps=moved,what=what)
    if set(moved)-set(change): raise Stop(f'more than meant has changed: {moved}')
