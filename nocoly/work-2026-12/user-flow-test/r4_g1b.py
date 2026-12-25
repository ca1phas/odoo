from fixlib import *
import subprocess
for wn in ('Stages','Sources'):
    W=Sheet(wn); A=W.c('Active')['controlId']
    q=lambda: (lambda d:d if isinstance(d,list) else d.get('data',[]))((lambda r:r.get('data',r))(s.api_call('Worksheet','GetFilterRows',{'worksheetId':W.id,'viewId':W.id,'appId':APP,'pageSize':300,'pageIndex':1,'status':1,'searchType':1,'filterControls':[]})))
    ids=[x['rowid'] for x in q() if x.get(A)!='1']
    for i in ids:
        r=subprocess.run(['hap','--profile','nocoly','worksheet','record','update',W.id,i,'-a',APP,'--ignore-rules','-f',f'{A}=1'],capture_output=True,text=True)
        if r.returncode: print(r.stdout[-300:],r.stderr[-300:]); break
    x=q(); print(wn,len(ids),'filled;',sum(y.get(A)=='1' for y in x),'of',len(x),'active')
    change_log(kind='records',id=W.id,name=wn,finding='CRM-G1',lane='crm',what=f'the new field Active ticked on the {len(ids)} records that were there',before='')
