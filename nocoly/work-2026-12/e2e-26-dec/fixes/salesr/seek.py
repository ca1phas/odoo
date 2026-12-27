import sys; sys.path[:0]=['/tmp/claude-0/s/540252497051/scratchpad/uft']
from fixlib import *
ws,name=sys.argv[1],sys.argv[2]; w=Sheet(ws,'LOOK','salesr'); M=json.load(open(f'{UAT}/fixes/salesr/state.json'))
print('controls',len(w.controls),w.version,[c['controlId'] for c in w.controls if name in c['controlName']])
for a in ({'resultType':1},{'resultType':2},{'resultType':3,'getControlType':1},{'getTemplate':True}):
    try: r=s.api_call('Worksheet','GetWorksheetControls',{'worksheetId':w.id,**a}); d=r.get('data',r); print(a,len(d.get('controls') or []),d.get('version'),[c['controlId'] for c in d.get('controls') or [] if name in c['controlName']])
    except Exception as e: print(a,str(e)[:80])
try:
    r=s.api_call('Worksheet','GetWorksheetsControls',{'worksheetIds':[w.id]}); d=r.get('data',r); d=d if isinstance(d,list) else [d]; print('plural',[(len(x.get('controls') or []),[c['controlId'] for c in x.get('controls') or [] if name in c['controlName']]) for x in d])
except Exception as e: print('plural',str(e)[:80])
o=s.api_call('Worksheet','GetRowDetail',{'worksheetId':w.id,'rowId':M['cust'],'getType':1,'appId':APP,'getTemplate':True}); o=o.get('data',o); print('row',len(o.get('templateControls') or []),[c['controlId'] for c in o.get('templateControls') or [] if name in c['controlName']])
