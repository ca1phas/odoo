"""refresh the stored buttons of worksheets (read-only for the app): python3 btns.py "A,B" """
import sys,json,os
sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
for n in sys.argv[1].split(','):
    p=f'{UAT}/snap/ws/{ws_id(n)}.json'; o=json.load(open(p)); b=s.api_call('Worksheet','GetWorksheetBtns',{'worksheetId':ws_id(n),'appId':APP}); b=b.get('data',b) if isinstance(b,dict) else b
    assert isinstance(b,list); a={x['btnId']:x['name'] for x in o.get('btns') or []}; c={x['btnId']:x['name'] for x in b}; print(n,len(a),'->',len(c),'new',[v for k,v in c.items() if k not in a],'gone',[v for k,v in a.items() if k not in c]); o['btns']=b; json.dump(o,open(p,'w'),ensure_ascii=False)
