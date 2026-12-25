import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
import subprocess
PAY,INV=('97255391-6add-4488-8361-2261f5d3c1a9',),('8533f5e2-2001-42af-bfe1-57183f04d767',); P=Sheet('Payments','LOOK','dates'); I=Sheet('Invoices','LOOK','dates')
def val(sh,rid,names):
    g=s.api_call('Worksheet','GetRowDetail',{'worksheetId':sh.id,'rowId':rid,'getType':1,'appId':APP}); g=g.get('data',g); y=json.loads(g['rowData']); o={}
    for n in names:
        c=[c for c in sh.controls if c['controlName'].strip()==n][0]; v=y.get(c['controlId']); op={q['key']:q['value'] for q in c.get('options') or []}; o[n]=[op.get(k,k) for k in json.loads(v)] if op and str(v).startswith('[') else v
    return o
look=lambda: (val(P,PAY[0],['Status']),val(I,INV[0],['Payment Status','Amount Due']))
def press(b,tag):
    js='const X='+json.dumps(dict(w=P.id,row=PAY[0],b=b))+';\n'+open('../dates/press.js').read(); print(subprocess.run(f'timeout 40 ./e -t 36 {tag}',shell=True,input=js,capture_output=True,text=True).stdout.strip()[-700:])
print('before',look()); press(sys.argv[1],sys.argv[2])
for i in range(6): time.sleep(4); x=look(); print((i+1)*4,'s',x)
