"""asrun.py <role> <tag> <script.js>   one own script in the browser as that role; always switches back"""
import sys,json,subprocess,os,time
sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat'); os.chdir('/tmp/claude-0/s/904649822862/scratchpad/uat')
from hap_cli.core.session import Session
s=Session.load('nocoly'); APP='6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9'; IDS=json.load(open('../nav/real/ids.json')); role,tag,js=sys.argv[1:4]
def switch(l): return s.api_call('AppManagement','SetDebugRoles',{'appId':APP,'roleIds':l})
def state(): a=s.api_call('HomeApp','GetApp',{'appId':APP,'getSection':False}); a=a.get('data',a); return a.get('permissionType'),len((a.get('debugRole') or {}).get('selectedRoles') or [])
try:
    switch([IDS[role]]); time.sleep(1.5); st=state(); print('as',role,st,flush=True)
    if st[1]!=1 or st[0]==100: raise SystemExit('the role is not on: nothing was done')
    print(subprocess.run(f'timeout 80 ./e -t 75 {tag} < {js}',shell=True,capture_output=True,text=True).stdout)
finally:
    for k in range(5):
        try: switch([]); print('back as',state()); break
        except Exception as e: print('again:',str(e)[:80]); time.sleep(3)
