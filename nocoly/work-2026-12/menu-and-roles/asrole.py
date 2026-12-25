"""asrole.py <role> <shot page> "<p1|p2>" "<p3>" …   switches the account to the role, looks (one browser per group of pages), switches back"""
import sys,json,subprocess,os,time
sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat'); os.chdir('/tmp/claude-0/s/904649822862/scratchpad/uat')
from hap_cli.core.session import Session
s=Session.load('nocoly'); APP='6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9'; IDS=json.load(open('../nav/real/ids.json')); role,shot,*groups=sys.argv[1:]; t0=time.time()
def switch(l): return s.api_call('AppManagement','SetDebugRoles',{'appId':APP,'roleIds':l})
def state():
    a=s.api_call('HomeApp','GetApp',{'appId':APP,'getSection':False}); a=a.get('data',a); return a.get('permissionType'),[x.get('name') if isinstance(x,dict) else x for x in (a.get('debugRole') or {}).get('selectedRoles') or []]
try:
    switch([IDS[role]]); print('as',role,state())
    ps=[]
    for tag,g in zip(('ga','gb','gc','plug'),groups):
        code=f"const ROLE={json.dumps(role)}, PAGES={json.dumps(g.split('|'))}, SHOT={json.dumps(shot)};\n"+open('real.js',encoding='utf-8').read(); f=open(f'../nav/real/in_{tag}.js','w',encoding='utf-8'); f.write(code); f.close()
        ps.append(subprocess.Popen(f'timeout 100 ./e -t 94 {tag} < ../nav/real/in_{tag}.js',shell=True,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True))
    for p in ps: o=p.communicate()[0]; print('\n'.join(l[:900] for l in o.splitlines() if 'NOTE' not in l))
finally:
    for k in range(5):
        try: switch([]); st=state(); break
        except Exception as e: print('switching back failed, again:',str(e)[:100]); time.sleep(3)
    print('back as',st,f'{time.time()-t0:.0f} s')
