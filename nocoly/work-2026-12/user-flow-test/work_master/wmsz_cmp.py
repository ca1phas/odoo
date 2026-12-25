import sys,glob,json
sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat/work_master')
from rl import *
L={m['name']:m for m in (json.load(open(f)) for f in glob.glob(UAT+'/work_master/wmsz_live/*.json'))}
def sh(r,w): return next(x for x in L[r]['sheets'] if x['sheetName']==w)
def brief(r,w):
    x=sh(r,w); return dict(r=x['readLevel'],e=x['editLevel'],d=x['removeLevel'],add=x['canAdd'],views=[v['viewName'] for v in x['views'] if v.get('canRead')],nov=[v['viewName'] for v in x['views'] if not v.get('canRead')],off=[b.get('name') or b.get('btnName') or b for b in x.get('unableCustomButtons') or []][:12])
if __name__=='__main__':
    for r in('Purchase User','Purchase Administrator','Inventory User'):
        for w in('Reordering Rules','Packaging Barcodes'): print(r,'|',w,brief(r,w))
    for w in('Delivery Methods','Delivery Price Rules'): print('SM',w,brief('Sales Manager',w))
    pg=lambda n:[r for r in L if any(p['name']==n and p.get('checked',p.get('canRead')) for p in L[r]['pages'])]
    print(L['Invoicing']['pages'][0])
    for n in('Invoice Analysis','Sales Performance','Settings','Sales Performance Dashboard','Configuration Dashboard'): print(n,pg(n))
    for r in L:
        try: x=sh(r,'Products')
        except StopIteration: continue
        o=json.dumps(x.get('unableCustomButtons'))
        if x['readLevel'] and '6b2b7900ee32e0febcf23565' not in o: print('compute cost open:',r,x['readLevel'],x['editLevel'])
    for r in L:
        x=sh(r,'Employees')
        f=[y for y in x['fields'] if y.get('fieldName')=='Hourly Cost']
        if x['readLevel'] and any(v.get('canRead') for v in x['views']) and f and not f[0].get('notRead'): print('hourly open',r,f[0])
    print('SP lines',brief('Salesperson - Personal Pipeline','Invoice Lines')); print('SP inv',brief('Salesperson - Personal Pipeline','Invoices'))
    m=L['Member']
    for w in('Invoices','Invoice Lines','Payments','Orders','Contacts'): print('Member',w,brief('Member',w))
    print({k:v for k,v in m.items() if k not in('sheets','pages')})
