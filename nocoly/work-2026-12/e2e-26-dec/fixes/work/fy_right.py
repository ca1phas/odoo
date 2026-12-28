"""own TEST payments booked wrong by the version before: a touch on Write-off Label (not used without a write-off) starts the repaired workflow; before and after.   fy_right.py <payment> …"""
import sys; A=sys.argv[1:]; sys.argv=['x']; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work')
from fy_b12 import *
JI='6b1520bb6833155b66a413d8'
def full(p):
    x=one(PAY,p); assert 'TEST' in val(PAY,'Memo',x) and val(PAY,'Write-off Amount',x) in('','0','0.00') and val(PAY,'Write-off Label',x)=='',(p,val(PAY,'Memo',x),val(PAY,'Write-off Label',x))
    r=look(p); it=sorted((val(JI,'Label',i),val(JI,'Debit',i),val(JI,'Credit',i),val(JI,'Status',i)) for i in (linked(JI,'Journal Entry',r['entry']) if r.get('entry') else [])); return {k:r.get(k) for k in('status','number','entries','estatus','enumber','total','entry')},it
def go(p):
    b=full(p); upd(PAY,p,{'Write-off Label':'x'}); time.sleep(22); upd(PAY,p,{'Write-off Label':''}); time.sleep(14); return p,b,full(p)
with cf.ThreadPoolExecutor(8) as ex: R=list(ex.map(go,A))
for p,b,a in R:
    say(p); say('   before',b[0]); say('   after ',a[0],'| same entry' if a[0]['entry']==b[0]['entry'] else '| entry made now','| items unchanged' if a[1]==b[1] else f'| items {len(b[1])} -> {len(a[1])}')
    with open(f'{FIX}/work/fy/right.jsonl','a') as h: h.write(json.dumps(dict(at=stamp(),p=p,before=b,after=a),ensure_ascii=False)+'\n')
