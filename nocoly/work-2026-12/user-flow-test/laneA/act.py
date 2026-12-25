"""activities for tests, by API.  mk(name, start, end, reminder, typ='Meeting') -> row id;  upd(id, {field: value});  get(id)"""
from fixlib import *
W=Sheet('Activities'); F={c['controlName'].strip():c['controlId'] for c in W.controls}; F['RT']=F['Reminder Time (Service)']
ME_ID='f6e0fd6a-2667-4397-a758-e7333e49f24d'
def types():
    t=ws_id('Activity Types'); r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':t,'appId':APP,'viewId':t,'pageIndex':1,'pageSize':100,'searchType':1,'status':1}); d=r.get('data',r); l=d.get('data') if isinstance(d,dict) else d
    c=next(x for x in Sheet('Activity Types').controls if x.get('attribute')==1)['controlId']; return {x[c]:(x['rowid'],x.get('6ab21016bd43f55762c7998a')) for x in l}
def _w(cmd,vals,*a):
    c=['hap','--profile','nocoly','worksheet','record',cmd,W.id,*a,'-a',APP,'--ignore-rules','--no-defaults','--json','--fields-json',json.dumps([{'id':F[k],'value':v} for k,v in vals.items()])]
    r=subprocess.run(c,capture_output=True,text=True); t=r.stdout+r.stderr
    m=re.search(r'"rowid": *"([0-9a-f-]{36})"',t) or re.search(r'([0-9a-f]{8}-[0-9a-f-]{27})',t)
    if r.returncode: print(t[:500])
    return m.group(1) if m else t[:300]
def mk(name,start,end,rem=15,typ='Meeting',**k): 
    T=types(); return _w('create',{'Summary':name,'Activity Types':[T[typ][0]],'Meeting Start':start,'Meeting End':end,'Due Date':start,'Reminder':rem,'Assigned To':[ME_ID],'Status':['e57ab284-3be1-44a3-b670-c07a92dabfb4'],'Active':1,**k})
def upd(i,vals): return _w('update',vals,i)
def get(i,names=('Summary','Meeting Start','Due Date','Reminder','RT','Status','Active','Type creates a calendar event')):
    d=s.api_call('Worksheet','GetRowDetail',{'worksheetId':W.id,'rowId':i,'getType':1,'appId':APP,'getTemplate':False}); d=d.get('data',d); r=json.loads(d['rowData']) if d.get('rowData') else {}
    return {n:r.get(F[n]) for n in names}
def hm(minutes): return (now()+datetime.timedelta(minutes=minutes)).strftime('%Y-%m-%d %H:%M:00')
if __name__=='__main__': print(types())
