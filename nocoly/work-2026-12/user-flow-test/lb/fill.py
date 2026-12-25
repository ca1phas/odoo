"""python3 lb/fill.py <order>|all   the lots of a finished order go into Lots Used and Lots Made; the order is locked before and after"""
import json,sys,subprocess
from lib import *
from hap_cli.core import record as RC
MO=ws_id('Manufacturing Orders'); USED,MADE='6b2e2dc1bb0a1fd6d9c6e88e','6b2e2dc1bb0a1fd6d9c6e890'
P=json.load(open('lb/plan_lots.json')); LOG='lb/fill_log.jsonl'
def raw(i):
    x=s.api_call('Worksheet','GetRowDetail',{'worksheetId':MO,'rowId':i,'getType':1,'appId':APP,'getTemplate':False}); d=x.get('data',x); return json.loads(d['rowData'])
names=lambda v: sorted(x['name'] for x in json.loads(v)) if v and v.startswith('[{') else []
SKIP={'utime','uaid','rq','_id'}|{p+f for p in ('rc','rq') for f in (USED,MADE)}
for q in P:
    if sys.argv[1]!='all' and q['ref']!=sys.argv[1]: continue
    if sorted(q['had_used'])==sorted(u[1] for u in q['used']) and sorted(q['had_made'])==sorted(u[1] for u in q['made']): print(q['ref'],'is filled already'); continue
    b=raw(q['id']); locked=bool(b.get('sys_lock'))
    if locked: RC.set_record_lock(s,MO,q['id'],locked=False,app_id=APP)
    vals=[{'id':f,'value':[u[0] for u in l]} for f,l in ((USED,q['used']),(MADE,q['made'])) if l]
    try:
        x=subprocess.run(['hap','--profile','nocoly','worksheet','record','update',MO,q['id'],'-a',APP,'--fields-json',json.dumps(vals),'--ignore-rules','--no-defaults'],capture_output=True,text=True); err=x.stderr[-200:] if x.returncode else ''
    finally:
        if locked: RC.set_record_lock(s,MO,q['id'],locked=True,app_id=APP)
    a=raw(q['id']); ch=[k for k in set(a)|set(b) if a.get(k)!=b.get(k) and k not in SKIP]
    ok=names(a.get(USED))==sorted(u[1] for u in q['used']) and names(a.get(MADE))==sorted(u[1] for u in q['made']) and bool(a.get('sys_lock'))==locked and set(ch)<={USED,MADE}
    json_line=dict(ref=q['ref'],id=q['id'],before={USED:b.get(USED),MADE:b.get(MADE)},used=names(a.get(USED)),made=names(a.get(MADE)),locked_before=locked,locked_after=bool(a.get('sys_lock')),other_changes=[k for k in ch if k not in (USED,MADE)],ok=ok,err=err)
    open(LOG,'a').write(json.dumps(json_line,ensure_ascii=False)+'\n'); print(q['ref'],'OK' if ok else 'LOOK',json_line['used'],json_line['made'],'locked',locked,'->',json_line['locked_after'],'other',json_line['other_changes'],err)
