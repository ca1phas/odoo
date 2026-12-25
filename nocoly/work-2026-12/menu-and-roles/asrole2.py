"""asrole2.py <role> <page> <menus|…> : one detailed look, and direct questions to the server"""
import sys,json,subprocess,os,time
sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat'); os.chdir('/tmp/claude-0/s/904649822862/scratchpad/uat')
from hap_cli.core.session import Session
s=Session.load('nocoly'); APP='6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9'; IDS=json.load(open('../nav/real/ids.json')); role,page,menus=sys.argv[1:4]; asks=json.loads(sys.argv[4]) if len(sys.argv)>4 else []; R=json.load(open('../nav/real/'+role.replace(' ','_')+'.json')); t0=time.time()
def switch(l): return s.api_call('AppManagement','SetDebugRoles',{'appId':APP,'roleIds':l})
def ask(ws,view,**k):
    try: d=s.api_call('Worksheet','GetFilterRows',{'appId':APP,'worksheetId':ws,'viewId':view,'searchType':1,'status':1,'pageIndex':1,'pageSize':3,'keyWords':'','filterControls':[],'sortControls':[],**k}); return d.get('resultCode'),d.get('count'),len(d.get('data') or []),len((d.get('data') or [{}])[0])
    except Exception as e: return 'ERR',str(e)[:90]
try:
    switch([IDS[role]]); print('as',role)
    for n in asks:
        ws=next(i for i,x in R.items() if x['n']==n); v=R[ws]['v']; print(n,'| whole:',ask(ws,ws),'| whole, type 7:',ask(ws,ws,getType=7),'| allowed view:',ask(ws,v[0]) if v else '-','| allowed view, type 7:',ask(ws,v[0],getType=7) if v else '-','| no view:',ask(ws,''),'| no view, type 7:',ask(ws,'',getType=7))
    code=f"const ROLE={json.dumps(role)}, PAGE={json.dumps(page)}, MENUS={json.dumps(menus.split('|'))};\n"+open('../nav/dbg.js',encoding='utf-8').read()
    print(subprocess.run('timeout 80 ./e -t 74 ga',shell=True,input=code,capture_output=True,text=True).stdout[:6000])
finally:
    for k in range(5):
        try: switch([]); a=s.api_call('HomeApp','GetApp',{'appId':APP,'getSection':False}); a=a.get('data',a); print('back as',a['permissionType'],a['debugRole'],f'{time.time()-t0:.0f} s'); break
        except Exception as e: print('again',str(e)[:80]); time.sleep(3)
