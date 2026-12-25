import sys; sys.path.insert(0,'.')
from fixlib import *
P='6ad9d4d8fe0c0b51fb8e347c'
for n in ('POS Orders','Sessions','Payment Methods','POS Configs','POS System'):
    w=Sheet(n,'POS-B13','pos')
    for c in w.controls:
        if c.get('dataSource')==P: print(n,c['controlId'],c['controlName'],'view',c.get('viewId'),c.get('enumDefault'),c.get('enumDefault2'),{k:c['advancedSetting'].get(k) for k in('showtype','allowdelete','allowcancel','allowedit')}, c['fieldPermission'])
w=Sheet('POS Orders','POS-B13','pos')
for r in w.rules():
    if r['name'].startswith(('A paid','A posted','An invoiced')): print(r['name'],json.dumps(r['filters'])[:900]); print([ (i['type'],[next((c['controlName'] for c in w.controls if c['controlId']==x['controlId']),x['controlId']) for x in i['controls']]) for i in r['ruleItems']])
e=ws_id('Expenses')
sp=s.api_call('Worksheet','GetSwitchPermit',{'appId':APP,'worksheetId':e}); sp=sp.get('data',sp) if isinstance(sp,dict) else sp
print([x for x in sp if x['viewIds']])
print(sorted(k for k in _menu if 'POS' in k or 'Session' in k or 'Cash' in k))
