"""Read-only: all rows of a worksheet as dicts by control name (raw values)."""
import json, concurrent.futures as cf
from hap_cli.core.session import Session
APP='6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9'
menu=json.load(open('/tmp/claude-0/s/904649822862/scratchpad/uat/snap/menu.json')); IDS={x['name']:x['id'] for x in menu if x.get('type')==0}
s=Session.load('nocoly')
def controls(ws): return json.load(open(f'/tmp/claude-0/s/904649822862/scratchpad/uat/snap/ws/{IDS[ws]}.json'))['info']['template']['controls']
def page(ws,i,size=1000):
    for k in range(4):
        try:
            d=s.api_call('Worksheet','GetFilterRows',{'worksheetId':IDS[ws],'viewId':IDS[ws],'appId':APP,'searchType':1,'status':1,'pageSize':size,'pageIndex':i,'keyWords':'','filterControls':[],'sortControls':[],'isGetWorksheet':False}); return d
        except Exception as e: err=e
    raise err
def rows(ws):
    out=[]; i=1
    while True:
        d=page(ws,i); r=d.get('data') or []; out+=r
        if len(r)<1000: break
        i+=1
    return out
def rel(v):
    try: a=json.loads(v or '[]'); return [(x.get('sid'),x.get('name')) for x in a] if isinstance(a,list) else []
    except Exception: return []
