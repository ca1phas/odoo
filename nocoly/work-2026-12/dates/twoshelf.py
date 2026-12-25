"""python3 twoshelf.py <label> <lot rowid>    receipt of 10 TEST UAT WMS B Paint, one lot, 6 on Shelf A and 4 on Shelf B; then what the two balances say"""
import sys,json,time,subprocess; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
TR,SM,SML,ST='6ac303825e337edf2bf1b7b4','6ac3228d6f62fbbb4fe6e613','6ac323960e590eb436fe2dd9','6ac323b20e590eb436fe2e1c'; UN='1c6ae984-a3ca-4721-be6f-e04481d8310c'
OT,CT,PV,STK='79d7003e-c3cf-4e66-a9de-3a8bc07f563d','4b9b6d87-4e05-42ed-9a56-a77b985d34e3','fc44f216-dc42-4b7c-9a5a-dc7431333b53','be88c5b3-e16b-4b72-bed1-0638cd1e2982'; VEN='d5fc02a4-f9c3-4583-87af-2c1f4d67da0e'; SH=['e9869e72-7f1c-401e-b3bb-c0c6c31e8d80','3a7236fd-dacc-41f8-a94e-cfb7986485f8']
L=Sheet('Stock Move Lines','LOOK','dates'); LC={}
for c in L.controls: LC.setdefault(c['controlName'],c['controlId'])
sid=lambda v:json.loads(v)[0]['sid'] if v and str(v).startswith('[{') else ''
def hap(*a):
    r=subprocess.run(['hap','--profile','nocoly','--json',*a],capture_output=True,text=True)
    if r.returncode: raise RuntimeError(r.stderr[-300:]+r.stdout[-300:])
    return json.loads(r.stdout)
def cli(ws,f): d=hap('worksheet','record','create',ws,'-a',APP,'--fields-json',json.dumps(f),'--ignore-rules'); d=d.get('data',d); return d.get('rowid') or d.get('rowId') or d
def row(ws,i): g=s.api_call('Worksheet','GetRowDetail',{'worksheetId':ws,'rowId':i,'getType':1,'appId':APP}); g=g.get('data',g); return json.loads(g['rowData'])
def press(b,i): s.workflow_call('process/startProcess',{'appId':TR,'sources':[i],'triggerId':b,'pushUniqueId':str(int(time.time()*1000))})
def lines(t):
    c=[c for c in Sheet('Transfers','LOOK','dates').controls if c.get('dataSource')==SML and c['type']==29][0]['controlId']; r=s.api_call('Worksheet','GetRowRelationRows',{'worksheetId':TR,'rowId':t,'controlId':c,'appId':APP,'pageIndex':1,'pageSize':50,'getType':7}); d=r.get('data',r); return (d.get('data') if isinstance(d,dict) else d) or []
def status(t): v=json.loads(row(TR,t).get('6ac313b75e337edf2bf1ba0a') or '[""]')[0]; return {'80fb3e6b-7f0a-49cb-b451-43160eead301':'?'}.get(v,v)
if __name__=='__main__':
    lab,lot=sys.argv[1],sys.argv[2]; print({k:v for k,v in LC.items() if 'ocation' in k or 'alance' in k})
    t=cli(TR,[{'id':'6ac3275b896787ba36304b44','value':[OT]},{'id':'6ac313b75e337edf2bf1ba05','value':[CT]},{'id':'6ac3275b896787ba36304b3e','value':[VEN]},{'id':'6ac3275b896787ba36304b3c','value':[STK]},{'id':'6ac313b75e337edf2bf1ba09','value':lab}])
    m=cli(SM,[{'id':'6ac327555e337edf2bf1bf5c','value':[t]},{'id':'6ac327555e337edf2bf1bf62','value':[PV]},{'id':'6ac322a60e590eb436fe2d92','value':10},{'id':'6ac327555e337edf2bf1bf66','value':[UN]},{'id':'6ac327555e337edf2bf1bf4c','value':[VEN]},{'id':'6ac327555e337edf2bf1bf48','value':[STK]}])
    print('transfer',t,'move',m); press('6ac628e091143e1169ed160f',t)
    for i in range(20):
        time.sleep(1.5); l=lines(t)
        if l: break
    print('after To Do',row(TR,t).get([c['controlId'] for c in Sheet('Transfers','LOOK','dates').controls if c['controlName']=='Reference'][0]),len(l),'lines'); json.dump({'t':t,'m':m,'lines':[x['rowid'] for x in l]},open('/tmp/claude-0/s/904649822862/scratchpad/dates/twoshelf.json','w'))
