from fixlib import *
import common
W=Sheet('Product Categories','MASTER-B7',lane='finance'); key=W.c('Stock account key'); pth=W.c('Path'); pp=W.c("Parent's path")
def clone(c,**k):
    c=copy.deepcopy(c); [c.pop(x,None) for x in ('controlId','sourceControl','lastEditTime')]; c.update(k); return c
def fx(e): return json.dumps({'type':'mdfunction','expression':e,'status':1})
out={}
for side in ('Income','Expense'):
    low=side.lower(); own,use,par=f"{side} account's key (Service)",f'{side} account to use (Service)',f"Parent's {low} account to use (Service)"
    has=lambda n:[c for c in W.controls if c['controlName']==n]
    if not has(own): W.add([clone(key,controlName=own,alias=f'x_invoicing__{low}_account_key',dataSource='$'+W.c(side+' Account')['controlId']+'$')],'The key of its own account')
    o=W.c(own)['controlId']
    if not has(use): W.add([clone(pth,controlName=use,alias=f'x_invoicing__{low}_account_use',dataSource=fx(f'CONCAT("",${o}$)'))],'The account of the category, or of the nearest category above that has one')
    u=W.c(use)['controlId']
    if not has(par): W.add([clone(pp,controlName=par,alias=f'x_invoicing__parent_{low}_account_use',sourceControlId=u)],'The account of the nearest category above that has one')
    p=W.c(par)['controlId']; e=fx(f'IF(CONCAT("",${o}$)=="",CONCAT("",${p}$),CONCAT("",${o}$))')
    if W.c(use)['dataSource']!=e: W.change({use:{'dataSource':e}},'The account of the category, or of the nearest category above that has one')
    out[side]=(o,u,p)
print(out); json.dump(out,open('tmp_fin/b7_ids.json','w')); time.sleep(8)
for r in common.all_rows(W.id): print(r['rowid'][:8],r.get('6aaa6336805aef7032866545'),'|',*[str(r.get(x))[:10] for x in out['Income']],'|',*[str(r.get(x))[:10] for x in out['Expense']])
