from fixlib import *
import concurrent.futures as cf
W=ws_id('Leads'); D='6aad111d7d58b0f449314227'; N='6b2e247bbb0a1fd6d9c6e14a'
rows=json.load(open('fixes/backup/leads_rows_g11.json')); todo=[x for x in rows if x.get(D)]
def one(x):
    k='00000000-0000-4000-8000-000000'+x[D][:4]+x[D][5:7]
    r=subprocess.run(['hap','--profile','nocoly','worksheet','record','update',W,x['rowid'],'-a',APP,'--fields-json',json.dumps([{'id':N,'value':[k]}]),'--ignore-rules'],capture_output=True,text=True)
    return x['rowid'],r.returncode,(r.stdout+r.stderr)[-200:]
if sys.argv[1:]==['1']: print(one(todo[0])); sys.exit()
with cf.ThreadPoolExecutor(6) as ex: res=list(ex.map(one,todo))
print(len(res),[r for r in res if r[1]][:3])
r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':W,'viewId':W,'appId':APP,'pageIndex':1,'pageSize':500,'status':1,'searchType':1,'filterControls':[]})
rows=r.get('data'); rows=rows.get('data',rows) if isinstance(rows,dict) else rows
print('wrong:',[(x.get(D),x.get(N)) for x in rows if x.get(D) and (x[D][:4]+x[D][5:7]) not in str(x.get(N))][:5], 'filled', sum(1 for x in rows if '4000' in str(x.get(N))))
change_log(kind='records',id=W,name='Leads',finding='CRM-G11',lane='crm',what='helper field Closing Month filled on the old opportunities that have a closing date',steps=[x['rowid'] for x in todo])
