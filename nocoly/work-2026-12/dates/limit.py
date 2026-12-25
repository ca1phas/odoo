import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
import subprocess
CO=Sheet('Companies','LOOK','dates'); CT=Sheet('Contacts','LOOK','dates'); FLAG='6b2ad20c3c113f17705fa4a3'; HOLD='6b2ad20e60452c88e555b8e1'; REG='d46e30eb-2b3b-4af4-85ff-ee9cd1af9652'
def det(sh,i): g=s.api_call('Worksheet','GetRowDetail',{'worksheetId':sh.id,'rowId':i,'getType':1,'appId':APP}); g=g.get('data',g); return json.loads(g['rowData'])
r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':CO.id,'appId':APP,'viewId':CO.id,'pageIndex':1,'pageSize':5,'searchType':1,'status':1,'getType':7,'sortControls':[],'filterControls':[],'keyWords':''}); d=r.get('data',r); ID=(d.get('data') if isinstance(d,dict) else d)[0]['rowid']
def put(v): s.api_call('Worksheet','UpdateWorksheetRow',{'worksheetId':CO.id,'appId':APP,'rowId':ID,'newOldControl':[{'controlId':FLAG,'controlName':'Sales Credit Limit','type':36,'value':v}],'projectId':'f887b7cc-6832-416c-8e7e-c730aec70a21'}); x=det(CO,ID).get(FLAG); print(now().strftime('%H:%M:%S'),'Sales Credit Limit is',x,flush=True); return x
def lim(v): s.api_call('Worksheet','UpdateWorksheetRow',{'worksheetId':CT.id,'appId':APP,'rowId':REG,'newOldControl':[{'controlId':'6b2ad20e60452c88e555b8dc','controlName':'Credit Limit','type':6,'value':v}],'projectId':'f887b7cc-6832-416c-8e7e-c730aec70a21'}); print(now().strftime('%H:%M:%S'),'own limit of the test customer',v,flush=True)
JS=r"""const p=page,f=TILL; const txt=async()=>(await f.evaluate(()=>document.body.innerText)).replace(/\s+/g,' '); const row=f.getByText('TEST UAT POS Regular',{exact:true}).last(); await row.click(); await sleep(2500);
for(let i=0;i<2;i++){ await f.getByText('UAT Relay Stool',{exact:true}).last().click(); await sleep(900); } const t1=await txt(); log('order',t1.slice(0,260)); await f.locator('button',{hasText:/^Payment$/}).first().click(); await sleep(1500); await f.locator('button',{hasText:'On account'}).first().click(); await sleep(1200); const t=await txt(); const i=t.indexOf('PAYMENT METHODS')<0?t.toUpperCase().indexOf('PAYMENT METHODS'):t.indexOf('PAYMENT METHODS'); log('payment',t.slice(Math.max(0,i),i+420)); await p.screenshot({path:'/tmp/claude-0/s/904649822862/scratchpad/dates/till2.jpg',type:'jpeg',quality:65});
const x=f.locator('button:visible',{hasText:/^✕$/}).first(); if(await x.count()) await x.click(); await sleep(400); await f.locator('button',{hasText:'Back to order'}).first().click(); await sleep(600); await f.locator('button',{hasText:/^Clear$/}).first().click(); await sleep(900); const y=f.locator('button:visible',{hasText:/^(Clear order|Yes|OK|Clear the order|Discard)$/}); if(await y.count()) await y.first().click(); await sleep(900); log('after clearing',(await txt()).slice(0,200));"""
try:
    put('1'); lim('90'); t0=time.time(); v=''
    while time.time()-t0<30:
        v=det(CT,REG).get(HOLD)
        if float(v or 0)==90: break
        time.sleep(1.5)
    print(now().strftime('%H:%M:%S'),'limit that holds for the test customer',v,round(time.time()-t0),'s',flush=True)
    print(subprocess.run('timeout 34 ./e -t 30 ga',shell=True,input=JS,capture_output=True,text=True).stdout[-1700:],flush=True)
finally:
    put('0'); lim('100')
    for i in range(12):
        time.sleep(1.5); y=det(CT,REG)
        if float(y.get(HOLD) or 0)==0 and float(y.get('6b2ad20e60452c88e555b8dc') or 0)==100 and i>2: break
    print('test customer at the end: limit',y.get('6b2ad20e60452c88e555b8dc'),'holds',y.get(HOLD))
