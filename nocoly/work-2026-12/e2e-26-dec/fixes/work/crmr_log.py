"""write a repair down: one line in REPAIRS.md, one entry in repaired.json (what stands there stays)"""
import json,fcntl,datetime
R='/tmp/claude-0/s/540252497051/scratchpad/uft/fixes'
def log(id,line,repair,retest):
    now=datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=8))).strftime('%Y-%m-%d %H:%M')
    with open(f'{R}/work/.crmr.lock','w') as l:
        fcntl.flock(l,fcntl.LOCK_EX); p=f'{R}/REPAIRS.md'; t=open(p,encoding='utf8').read(); H='## Lane crmr, 26 December 2026, from 20:35 (meetings, approvers, project templates, payments, organisation chart)'
        with open(p,'a',encoding='utf8') as h:
            if H not in t: h.write(('' if t.endswith('\n') else '\n')+'\n'+H+'\n\nScripts: `fixes/work/crmr_*.py`.\n\n')
            h.write(f'- **{id}** · {line}\n')
        p=f'{R}/repaired.json'; d=json.load(open(p,encoding='utf8')); d[id]={**d.get(id,{}),'repaired':now,'repair':repair,'retest':retest}
        open(p+'.crmr','w',encoding='utf8').write(json.dumps(d,ensure_ascii=False,indent=1)); json.load(open(p+'.crmr',encoding='utf8')); import os; os.replace(p+'.crmr',p)
    print('logged',id,now,len(d),'in repaired.json')
