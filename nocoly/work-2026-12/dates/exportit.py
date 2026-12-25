import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
import requests, io, openpyxl
W='6b2ad4f960452c88e555ba8b'; sh=Sheet(W,'DATES','dates'); rid=json.load(open('../dates/row2.json')); i=sh.info(); i=i.get('data',i); base=i['downLoadUrl']; view=i['views'][0]['viewId']; names=['Name','TEST date old','TEST date new','TEST time old','TEST time new']; ids=[sh.c(n)['controlId'] for n in names]
tok=s.api_call('AppManagement','GetToken',{'worksheetId':W,'viewId':view,'tokenType':8}); tok=tok.get('data',tok) if isinstance(tok,dict) else tok
body={'token':tok,'accountId':'f6e0fd6a-2667-4397-a758-e7333e49f24d','worksheetId':W,'appId':APP,'viewId':view,'projectId':'f887b7cc-6832-416c-8e7e-c730aec70a21','exportControlsId':ids,'rowIds':[rid]}
import subprocess,base64
js="await page.goto('https://www.nocoly.com/favicon.ico').catch(()=>{}); const r=await page.evaluate(async([u,b])=>{ const x=await fetch(u,{method:'POST',credentials:'include',headers:{'Content-Type':'application/json','X-Requested-With':'XMLHttpRequest'},body:JSON.stringify(b)}); const a=new Uint8Array(await x.arrayBuffer()); let s=''; for(let i=0;i<a.length;i+=8000) s+=String.fromCharCode(...a.subarray(i,i+8000)); return [x.status,x.headers.get('content-type'),btoa(s)]; },"+json.dumps([base+'/ExportExcel/Export',body])+"); process.mainModule.require('fs').writeFileSync('/tmp/claude-0/s/904649822862/scratchpad/dates/export.b64',r[2]); log(r[0],r[1],r[2].length);"
print(subprocess.run('timeout 50 ./e -t 45 gb',shell=True,input=js,capture_output=True,text=True).stdout[:500]); b=base64.b64decode(open('../dates/export.b64').read()); print(b[:60])
if b[:2]==b'PK':
    ws=openpyxl.load_workbook(io.BytesIO(b)).active
    for row in ws.iter_rows(): print([(c.value,c.number_format) if c.value.__class__.__name__ in('datetime','date','float','int') else c.value for c in row])
