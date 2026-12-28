"""E2E-WMS-B7: Stock Operation on a done scrap opens the stock move itself, so it goes on working when the scrap is closed.   python3 fixes/work/financer_wms_b7.py look | set | back"""
import sys, glob; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
w=Sheet('Scrap','E2E-WMS-B7','financer'); BT='6ac540ef5e337edf2bf1f025'; REL='6ac5b6886f62fbbb4fe71c18'; SHOW=['Product','Quantity','Unit','Source Location','Destination Location','Status','Valuation Date','Value','Unit Cost','Value Description']
b=w.button(BT); M=Sheet('Stock Moves')
if 'look' in sys.argv:
    say([(c['controlName'],c['controlId'],c['type'],c.get('fieldPermission')) for c in M.controls if any(k.lower() in c['controlName'].lower() for k in ('refer','product','lot','quant','unit','from','to','location','status','date','value','source')) and '(Service)' not in c['controlName'] and 'ZZ' not in c['controlName'] and (c.get('fieldPermission') or '111')[0]=='1'][:40])
def save(change,what):
    src=open('/home/user/odoo/nocoly/build/buttons.py').read(); i=src.index('def ids('); j=src.index('def save_look('); ns={'re':re,'copy':copy,'json':json}; exec(src[i:j],ns)
    json.dump(b,open(f'{FIX}/backup/button-Scrap-StockOperation-{now():%d%H%M%S}.json','w'),ensure_ascii=False)
    p={k:b.get(k) for k in ('btnId','name','isAllView','relationControl','writeType','writeObject','clickType','showType','enableConfirm','verifyPwd','workflowType','isBatch','color','icon')}
    p.update(worksheetId=w.id,appId=APP,filters=[ns['cond'](x) for x in b.get('filters') or []],confirmMsg=b.get('confirmMsg') or '',sureName=b.get('sureName') or '',cancelName=b.get('cancelName') or '',workflowId=b.get('workflowId') or '',desc=(b.get('desc') or '').strip(),writeControls=copy.deepcopy(b['writeControls']),addRelationControlId=b.get('addRelationControl') or '',advancedSetting=b.get('advancedSetting') or {},displayViews=b.get('displayViews') or [])
    p.update(change); lock(w.id,'E2E-WMS-B7','financer')
    try: s.api_call('Worksheet','SaveWorksheetBtn',p)
    finally: unlock(w.id)
    a=w.button(BT); moved=[k for k in set(a)|set(b) if k not in ('updateTime','updateAccountId','iconUrl') and (a.get(k) or '')!=(b.get(k) or '')]; say('differs after saving:',moved,{k:a.get(k) for k in moved if k!='writeControls'}); change_log(kind='button',id=BT,name='Scrap › Stock Operation',finding='E2E-WMS-B7',lane='financer',steps=moved,what=what)
if 'set' in sys.argv:
    ids=[]; 
    for n in SHOW:
        l=[c for c in M.controls if c['controlName']==n]
        if l: ids.append(l[0]['controlId'])
        else: say('no field',n)
    save(dict(writeObject=2,writeType=1,relationControl=REL,writeControls=[{'controlId':i,'type':1,'defsource':''} for i in ids]),'opens the stock move of the scrap instead of two fields of the scrap')
if 'back' in sys.argv:
    o=json.load(open(sorted(glob.glob(f'{FIX}/backup/button-Scrap-StockOperation-*.json'))[0])); save({k:o.get(k) for k in ('writeObject','writeType','relationControl','writeControls')},'taken back')
