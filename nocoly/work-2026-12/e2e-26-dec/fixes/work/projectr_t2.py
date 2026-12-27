from projectr_b5_sub4 import *
S=json.load(open('state/E2E-PRJ-12.json'))['runs']; o,p=S['5']['o'],S['5']['p']; say('before',get('Projects',p,['Still to Invoice','Sales Order','Revenue']))
r=subprocess.run(['hap','--profile','nocoly','workflow','trigger','6b2b7e2bfde3866cd807f8ce','-s',o],capture_output=True,text=True); say((r.stdout+r.stderr).strip()[:120])
for i in range(16):
    time.sleep(5); g=get('Projects',p,['Still to Invoice'])
    if g['Still to Invoice'] not in ('',None): break
say('after',5*(i+1),'s',get('Projects',p,['Still to Invoice','Sales Order','Revenue'])); x=last('6b2b7e2bfde3866cd807f8ce')[0]; d=inst.get_history_detail(s,x.get('id') or x.get('instanceId')); say(d.get('title'),d.get('status'),[((q.get('flowNode') or {}).get('name'),q.get('status')) for q in d['works']])
