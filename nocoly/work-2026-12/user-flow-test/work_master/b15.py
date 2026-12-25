import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat/work_master')
from rl import *
import subprocess
NM='Product Manager'; AA='Accounting Administrator'
DON={**{w:AA for w in('Products','Product Variants','Product Categories','Units & Packagings','Packaging Barcodes','Attributes','Attribute Values','Product Attribute Lines','Template Attribute Values','Product Tags','Product Combos','Combo Items')},'Vendor Pricelists':'Purchase Administrator','Pricelists':'Sales Manager','Price Rules':'Sales Manager'}
VIEW=['Chart of Accounts','Taxes','Routes','Companies','POS Categories','Contacts','Currencies']
live={}
def lm(n):
    if n not in live: live[n]=model(ids()[n])
    return live[n]
def sh(m,w): return [x for x in m['sheets'] if x['sheetName']==w][0]
D=json.load(open(UAT+'/work_master/live/all.json'))
for w in VIEW:
    c=[(sum(f['notRead'] for f in sh(D[n],w)['fields']),n) for n in D if (lambda x:(x['readLevel'],x['editLevel'],x['removeLevel'],x['canAdd'])==(100,0,0,False) and any(v['canRead'] for v in x['views']))(sh(D[n],w))]
    print(w,sorted(c)[-1:] , len(c)); DON[w]=max(c)[1] if c else None
if 'go' in sys.argv:
    assert NM not in ids() and all(DON.values()),DON
    intent=[{'worksheetId':ws_id(w),'recordDataScope':dict(zip(('read','edit','delete'),(100,0,0) if w in VIEW else (100,100,100))),'recordActions':{'add':w not in VIEW},'worksheetActions':{'export':False}} for w in DON]
    r=subprocess.run(['hap','--profile','nocoly','--json','app','role','create-fine',APP,'-n',NM,'-d','Keeps the product list: products and their variants, categories, units, attributes, tags, barcodes, combos, vendor prices and price lists. No rights on orders, stock or accounting documents.','--worksheet-permissions',json.dumps(intent)],capture_output=True,text=True); print(r.stdout[:300],r.stderr[:300])
