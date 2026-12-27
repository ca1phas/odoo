import sys; sys.path[:0]=['/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/salesr']
from new_b5 import *
b=w.button('Send Receipt'); F=has(F1)['controlId']; new=json.dumps([{"rcid":"","cid":F,"staticValue":"","isAsync":False}])
if b['writeControls'][0].get('defsource')!=new:
    src=open('/home/user/odoo/nocoly/build/buttons.py').read(); i=src.index('def ids('); j=src.index('def save_look('); ns={'re':re,'copy':copy,'json':json}; exec(src[i:j],ns)
    json.dump(b,open(f'{FIX}/backup/button-SendReceipt-{now():%d%H%M%S}.json','w'),ensure_ascii=False); wc=copy.deepcopy(b['writeControls']); assert [x['controlId'] for x in wc]==[EM]; wc[0]['defsource']=new
    p={k:b.get(k) for k in ('btnId','name','isAllView','relationControl','writeType','writeObject','clickType','showType','enableConfirm','verifyPwd','workflowType','isBatch','color','icon')}
    p.update(worksheetId=w.id,appId=APP,filters=[ns['cond'](x) for x in b.get('filters') or []],confirmMsg=b.get('confirmMsg') or '',sureName=b.get('sureName') or '',cancelName=b.get('cancelName') or '',workflowId=b.get('workflowId') or '',desc=(b.get('desc') or '').strip(),writeControls=wc,addRelationControlId=b.get('addRelationControl') or '',advancedSetting=b.get('advancedSetting') or {},displayViews=b.get('displayViews') or [])
    s.api_call('Worksheet','SaveWorksheetBtn',p); a=w.button('Send Receipt'); moved=[k for k in set(a)|set(b) if k not in ('updateTime','updateAccountId','iconUrl') and (a.get(k) or '')!=(b.get(k) or '')]; say('differs after saving:',moved,a['writeControls'][0])
    change_log(kind='button',id=b['btnId'],name='POS Orders › Send Receipt',finding='E2E-NEW-B5',lane='salesr',steps=moved,what='The window proposes the address on the order, else the one of the customer')
L=has(L1)['controlId']; pick={}
for r in rows():
    o=s.api_call('Worksheet','GetRowDetail',{'worksheetId':w.id,'rowId':r['rowid'],'getType':1,'appId':APP}); o=o.get('data',o); z=json.loads(o['rowData']) if isinstance(o['rowData'],str) else o['rowData']; k=('own' if z.get(EM) else 'no own')+(', customer has one' if z.get(L) else ', customer none')
    if k not in pick and '33b849b3' in str(r.get(w.c('Status')['controlId']))+' 33b849b3': pick[k]=r['rowid']
    if len(pick)==4: break
json.dump(pick,open(f'{UAT}/fixes/salesr/b5_pick.json','w')); say({k:v[:8] for k,v in pick.items()})
