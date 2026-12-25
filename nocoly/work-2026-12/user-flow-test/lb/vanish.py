"""a look during which the new line vanishes, as in the old collision: the transfer must be Waiting"""
import sys,time
from lib import *
from state import rel,row
from hap_cli.core import instance as I
rid='9f515b52-d8c5-4e09-b3d3-c506922c9bfe'
def dele(i): x=subprocess.run(['hap','--profile','nocoly','worksheet','record','delete',SML,'--row-ids',i,'-a',APP,'--yes'],capture_output=True,text=True); return x.returncode
for l in rel(TR,rid,'6ac327555e337edf2bf1bfb5'): print('take out',l['rowid'][:8],dele(l['rowid']))
time.sleep(10); print('before:',row(TR,rid).get(TSTATUS)); t0=now().strftime('%Y-%m-%d %H:%M:%S')
F=json.load(open('lb/turn.json')); X=F['trial2']
from lib import _wf
info=_wf.get_process_api_info(s,X); inp=[dict(c,value='URY/STOR/04201') for c in (info.get('inputs') or info.get('controls') or [])]
s.workflow_call('process/startProcessByPBC',{'processId':X,'appId':APP,'title':'vanish','controls':inp}); a=time.time()
while time.time()-a<20:
    L=rel(TR,rid,'6ac327555e337edf2bf1bfb5')
    if L:
        r=s.api_call('Worksheet','DeleteWorksheetRows',{'worksheetId':SML,'rowIds':[l['rowid'] for l in L],'appId':APP,'viewId':'','isAll':False}); print(f'{time.time()-a:.1f}s line made and taken out',str(r)[:80]); break
time.sleep(9); print('after:',{'974fa785-5cd4-47d3-b43a-95b809fafeb0':'Ready','be5f6b70-28aa-46da-bd47-0d7aa857c302':'Waiting'}.get(json.loads(row(TR,rid).get(TSTATUS))[0]),'lines',len(rel(TR,rid,'6ac327555e337edf2bf1bfb5')))
R=[r for r in I.get_history_list(s,'6afc6b3d13d72f8ee4cd4ee6',page_size=5,start_date=t0)['data'] if r['title']=='URY/STOR/04201']; print(R[0]['id'])
