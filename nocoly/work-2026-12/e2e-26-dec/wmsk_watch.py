#!/usr/bin/env python3
"""./wmsk_watch.py [secs=235]   waits; ends at once when one of my flows has ended or a step was not right; prints only what is new since the last look"""
import json,os,sys,time,glob
R='/tmp/claude-0/s/540252497051/scratchpad/uft'; T=int(sys.argv[1]) if len(sys.argv)>1 else 235; M=f'{R}/wmsk_watch.json'; st=json.load(open(M)) if os.path.exists(M) else {}; t0=time.time(); out=[]; stop=False
while True:
    for rnd in ('4.1','4.2'):
        for key,f in ((f'{rnd}s',f'{R}/rounds/{rnd}/wms.jsonl'),(f'{rnd}l',f'{R}/rounds/{rnd}/wmsk.log'),(f'{rnd}Ll',f'{R}/rounds/{rnd}/wmsl.log'),(f'{rnd}Ml',f'{R}/rounds/{rnd}/wmsm.log')):
            if not os.path.exists(f): continue
            pos=st.get(key,0); b=open(f,'rb').read(); new=b[pos:]
            if not new or not new.endswith(b'\n'): continue
            st[key]=len(b)
            for l in new.decode('utf-8','replace').splitlines():
                if key[-1]=='l': out.append(('END ' if l.startswith('E2E-') else '- ')+l[:330]); stop=stop or l.startswith(('E2E-','STOP','end of')); continue
                r=json.loads(l)
                if r['tag'] not in ('wmsk','wmsl','wmsm'): continue
                bad=[c for c in r['checks'] if not c['pass']]; out.append(f"{rnd} {r['flow'][8:]}.{r['no']} {r['result']} {r['secs']}s"+(f" | {r['note'][:200]}" if r['result']!='pass' and r['note'] else '')+''.join(f"\n     x {c['label'][:80]} | got {c['got'][:150]} | want {c['want'][:110]}" for c in bad[:6]))
                pass
    json.dump(st,open(M,'w'))
    if stop or time.time()-t0>T: break
    time.sleep(10)
# steps that passed go on one line
line=[x for x in out if ' pass ' in x and '\n' not in x and x[0] in '0123456789']; rest=[x for x in out if x not in line]
if line: print('ok:',' '.join(x.split(' ')[1]+'('+x.split(' ')[3]+')' for x in line))
print('\n'.join(rest) if rest else ('' if line else 'nothing new'),'| load',open('/proc/loadavg').read().split()[0],time.strftime('%H:%M',time.gmtime(time.time()+28800)))
