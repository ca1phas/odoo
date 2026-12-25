# saves a custom button as HAP's own page does, with only some keys changed, and proves that nothing else moved
import sys,json,copy; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
KEYS=['isAllView','color','icon','relationControl','writeType','writeObject','clickType','showType','enableConfirm','verifyPwd','workflowType','isBatch']; LOOSE={'updateTime','updateAccountId','iconUrl'}; SAVED='/tmp/claude-0/s/904649822862/scratchpad/buttons/backup/'
def buttons(ws): r=s.api_call('Worksheet','GetWorksheetBtns',{'worksheetId':ws,'appId':APP}); return (r.get('data',r) if isinstance(r,dict) else r) or []
def ids(v):                      # a relation in a condition is read back as text {"id","name"}: HAP wants the id
    if isinstance(v,str) and v.startswith('{'):
        try: j=json.loads(v); return j.get('id') or j.get('sid') or v
        except Exception: return v
    return v
def cond(f):
    f=copy.deepcopy(f)
    if f.get('groupFilters'): f['groupFilters']=[cond(x) for x in f['groupFilters']]
    f['values']=[ids(v) for v in f.get('values') or []]; return f
def same(a,b):
    A,B=copy.deepcopy(a),copy.deepcopy(b); return [k for k in sorted(set(A)|set(B)) if k not in LOOSE and (A.get(k) or '')!=(B.get(k) or '')]
def save(ws,b,change):
    """b: the button as GetWorksheetBtns gives it now; change: the keys to change. Returns the button after it."""
    p={'btnId':b['btnId'],'name':b['name'],'worksheetId':ws,'appId':APP,'filters':[cond(f) for f in b.get('filters') or []],'confirmMsg':b.get('confirmMsg') or '','sureName':b.get('sureName') or '','cancelName':b.get('cancelName') or '','workflowId':b.get('workflowId') or '','desc':(b.get('desc') or '').strip(),
       'writeControls':b.get('writeControls') or [],'addRelationControlId':b.get('addRelationControl') or '','advancedSetting':b.get('advancedSetting') or {},'displayViews':b.get('displayViews') or [],**{k:b.get(k) for k in KEYS}}
    p.update(change); json.dump(b,open(f"{SAVED}{b['btnId']}.{now():%d%H%M%S}.json",'w'),ensure_ascii=False)
    s.api_call('Worksheet','SaveWorksheetBtn',p); a=next((x for x in buttons(ws) if x['btnId']==b['btnId']),None)
    if a is None: raise SystemExit(f"{b['name']} is gone")
    moved=[k for k in same(b,a) if k not in change]; missed=[k for k in change if (a.get(k) or '')!=(change[k] or '')]
    return a,moved,missed
