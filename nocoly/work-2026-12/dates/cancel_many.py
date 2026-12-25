# cancels my test transfers with the app's own button, ten at a time:  python3 cancel_many.py <from> <to>
import sys,json,time; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
T='6ac303825e337edf2bf1b7b4'; BTN='6ac5b0220e590eb436fe63a1'; C=json.load(open('/tmp/claude-0/s/904649822862/scratchpad/dates/to_cancel.json')); a,b=int(sys.argv[1]),int(sys.argv[2])
def status(i): g=s.api_call('Worksheet','GetRowDetail',{'worksheetId':T,'rowId':i,'getType':1,'appId':APP}); g=g.get('data',g); return json.loads(g['rowData']).get('6ac313b75e337edf2bf1ba0a')
CAN='6b909437-554e-4490-8b79-f6f936c9ce72'
todo=[x for x in C[a:b]]
for k in range(0,len(todo),10):
    part=todo[k:k+10]; r=s.workflow_call('process/startProcess',{'appId':T,'sources':[x[0] for x in part],'triggerId':BTN,'pushUniqueId':str(int(time.time()*1000))}); print(now().strftime('%H:%M:%S'),[x[1] for x in part][:3],'…',str(r)[:80],flush=True); time.sleep(7)
time.sleep(4); st=[(x[1],status(x[0])) for x in todo]; import collections
opt={o['key']:o['value'] for c in Sheet('Transfers','LOOK','dates').controls if c['controlId']=='6ac313b75e337edf2bf1ba0a' for o in c['options']}; n=collections.Counter(opt.get(json.loads(v or '[""]')[0],'?') for _,v in st); print(n,[r for r,v in st if opt.get(json.loads(v or '[""]')[0])!='Cancelled'][:12])
