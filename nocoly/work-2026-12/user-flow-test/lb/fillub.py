"""python3 lb/fillub.py <order>|all   the lots of a done unbuild order go into Lots Used and Lots Made; the order is locked before and after (only empty fields are filled)"""
import json,sys,subprocess
W=sys.argv[1]
from lib import *
from hap_cli.core import record as RC
UB='6b29ff7360452c88e554e7f3'; K=json.load(open('lb/ub.json')); USED,MADE=K['U'],K['K']; P=json.load(open('lb/plan_ub.json')); LOG='lb/fill_ub_log.jsonl'
def raw(i):
    x=s.api_call('Worksheet','GetRowDetail',{'worksheetId':UB,'rowId':i,'getType':1,'appId':APP,'getTemplate':False}); d=x.get('data',x); return json.loads(d['rowData'])
names=lambda v: sorted(x['name'] for x in json.loads(v)) if v and v.startswith('[{') else []
SKIP={'utime','uaid','rq','_id'}|{p+f for p in ('rc','rq') for f in (USED,MADE)}
for q in P:
    if W!='all' and q['ref']!=W: continue
    if set(q['had_used'])-{u[0] for u in q['used']} or set(q['had_made'])-{u[0] for u in q['made']}: print(q['ref'],'has some already, left alone'); continue
    b=raw(q['id']); locked=bool(b.get('sys_lock'))
    if locked: RC.set_record_lock(s,UB,q['id'],locked=False,app_id=APP)
    vals=[{'id':f,'value':[u[0] for u in l]} for f,l in ((USED,q['used']),(MADE,q['made'])) if l]
    try:
        x=subprocess.run(['hap','--profile','nocoly','worksheet','record','update',UB,q['id'],'-a',APP,'--fields-json',json.dumps(vals),'--ignore-rules','--no-defaults'],capture_output=True,text=True); err=x.stderr[-200:] if x.returncode else ''
    finally:
        if locked: RC.set_record_lock(s,UB,q['id'],locked=True,app_id=APP)
    a=raw(q['id']); ch=[k for k in set(a)|set(b) if a.get(k)!=b.get(k) and k not in SKIP]
    ok=names(a.get(USED))==sorted(u[1] for u in q['used']) and names(a.get(MADE))==sorted(u[1] for u in q['made']) and bool(a.get('sys_lock'))==locked and set(ch)<={USED,MADE}
    l=dict(ref=q['ref'],id=q['id'],before={USED:b.get(USED),MADE:b.get(MADE)},used=names(a.get(USED)),made=names(a.get(MADE)),locked_before=locked,locked_after=bool(a.get('sys_lock')),other_changes=[k for k in ch if k not in (USED,MADE)],ok=ok,err=err)
    open(LOG,'a').write(json.dumps(l,ensure_ascii=False)+'\n'); print(q['ref'],'OK' if ok else 'LOOK',l['used'],l['made'],'locked',locked,'->',l['locked_after'],'other',l['other_changes'],err)
