"""Fields, rules and buttons of every worksheet as they are now -> health/ws/<id>.json, same shape as snap/ws (read only, about a minute).   dump_ws.py"""
import json,glob,os,time,concurrent.futures as cf
from hap_cli.core.session import Session
R='/tmp/claude-0/s/540252497051/scratchpad/uft'; APP='6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9'; s=Session.load('nocoly')
def one(p):
    old=json.load(open(p)); i=old['info']['worksheetId']
    for k in range(4):
        try:
            d=s.api_call('Worksheet','GetWorksheetInfo',{'worksheetId':i,'getTemplate':True,'getViews':True,'getRules':True,'getSwitchPermit':True,'appId':APP}); d=d.get('data',d) if 'template' not in d else d
            b=s.api_call('Worksheet','GetWorksheetBtns',{'worksheetId':i,'appId':APP}); b=b.get('data',b) if isinstance(b,dict) else b
            assert d['template']['controls']; json.dump({'menu':old['menu'],'info':d,'btns':b},open(f'{R}/health/ws/{i}.json','w'),ensure_ascii=False); return len(d['template']['controls']),len(b or []),len(d.get('rules') or [])
        except Exception as e: err=repr(e)[:200]; time.sleep(1+k)
    print('not read',old['info']['name'],err); return 0,0,0
with cf.ThreadPoolExecutor(7) as ex: r=list(ex.map(one,sorted(glob.glob(f'{R}/snap/ws/*.json'))))
print(len(r),'worksheets,',sum(x[0] for x in r),'fields,',sum(x[1] for x in r),'buttons,',sum(x[2] for x in r),'rules')
