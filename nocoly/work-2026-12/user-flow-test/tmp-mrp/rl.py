import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
def rows(wid, size=1000):
    r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':wid,'viewId':wid,'appId':APP,'pageSize':size,'pageIndex':1,'status':1,'searchType':1,'filterControls':[]}); d=r.get('data',r); return d if isinstance(d,list) else d.get('data',[])
def ctrls(name):
    wid=ws_id(name); w=Sheet.__new__(Sheet); 
    return s.api_call('Worksheet','GetWorksheetInfo',{'worksheetId':wid,'getTemplate':True,'getViews':True,'getRules':True})
def show_cols(name):
    i=ctrls(name); i=i.get('data',i); cs=i['template']['controls']
    for c in sorted(cs,key=lambda c:(c.get('sectionId') or '',c['row'],c['col'])):
        src=c.get('dataSource') or ''
        print(c['controlId'],c['type'],c['controlName'],'| p',c.get('fieldPermission'),'| r',c['row'],c['col'],c.get('size'),'| s',(c.get('sectionId') or '')[-5:],'|',c.get('alias'),'|',(src if c['type'] in (29,30,34,37,31) else '')[:60], '|', ','.join(o['value']+'='+o['key'][:8] for o in (c.get('options') or []) if not o.get('isDeleted'))[:260])
    return i
