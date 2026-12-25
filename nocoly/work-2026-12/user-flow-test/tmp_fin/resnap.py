# refresh the field snapshot of the named worksheets for the browser helper (read-only on the app)
from fixlib import *
menu=json.load(open(f'{UAT}/snap/menu.json'))
for n in sys.argv[1:]:
    r=[m for m in menu if m['type']==0 and m['name']==n][0]
    d=s.api_call('Worksheet','GetWorksheetInfo',{'worksheetId':r['id'],'getTemplate':True,'getViews':True,'getRules':True,'getSwitchPermit':True,'appId':APP}); b=s.api_call('Worksheet','GetWorksheetBtns',{'worksheetId':r['id'],'appId':APP})
    p=f"{UAT}/snap/ws/{r['id']}.json"; old=json.load(open(p))
    d=d.get('data',d) if 'template' not in d else d; b=b.get('data',b) if isinstance(b,dict) else b
    assert set(old)=={'menu','info','btns'} and d['template']['controls']
    json.dump({'menu':r,'info':d,'btns':b},open(p+'.tmp','w'),ensure_ascii=False); os.replace(p+'.tmp',p); print(n,len(d['template']['controls']))
