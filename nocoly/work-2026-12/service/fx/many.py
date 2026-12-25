from fixlib import *
from fixlib import _wf
A=ws_id('Analytic Accounts'); I={'many':'6b2a784760452c88e555a4ca','cnall':'6b2de8c6ee32e0febcf4ec21','rfall':'6b2de8c6ee32e0febcf4ec22','R':'6b2de8c760452c88e55a2099','K':'6b2de8c760452c88e55a209a'}
row=[r for r in s.api_call('Worksheet','GetFilterRows',{'worksheetId':A,'viewId':A,'appId':APP,'pageSize':200,'pageIndex':1})['data'] if r['rowid'].startswith('2982cc44')][0]['rowid']
def rd():
    r=[x for x in s.api_call('Worksheet','GetFilterRows',{'worksheetId':A,'viewId':A,'appId':APP,'pageSize':200,'pageIndex':1})['data'] if x['rowid']==row][0]; return {k:r.get(v) for k,v in I.items()}
def setm(v): r=subprocess.run(['hap','--profile','nocoly','worksheet','record','update',A,row,'--ignore-rules','-a',APP,'-f',I['many']+'='+v],capture_output=True,text=True); print((r.stdout+r.stderr)[:200])
print(row,rd()); setm('1'); print(rd())
print(str(_wf.start_process_by_id(s,'6b2a78d8becccd95cf5c32d0'))[:200]); time.sleep(25); print(rd()); setm('0'); time.sleep(2); print(rd())
