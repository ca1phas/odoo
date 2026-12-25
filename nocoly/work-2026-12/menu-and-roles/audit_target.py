import sys; sys.argv=['x','none']
from roles_set import *
import collections
OKOLD={('POS Configs','Consolidate Orders'),('POS Configs','Open Session'),('Products','Compute Cost from Bill'),('Product Variants','Replenish'),('Work Centers','Block'),('Work Centers','Unblock'),('Reconciliations','Unreconcile'),('Journals','Consolidate Invoices'),('Projects','Add to Favourites'),('Projects','New Update'),('Projects','Remove from Favourites'),('Label Prints','Print')}|{x for x in ceo.OPEN if x[0] not in('Purchase Orders','Expenses','Time Off','Allocations','Activities','Accounting Reports')}
def audit(models):
    odd=collections.OrderedDict()
    for r,m in models.items():
        for s in m['sheets']:
            i=s['sheetId']; o=[v for v in s['views'] if v['canRead']]
            if not o or i not in B: continue
            look=not(s['editLevel'] and any(v['canEdit'] for v in o)); off={x['buttonId'] for x in s['unableCustomButtons'] or []}
            for b in B[i]:
                if b['status']==1 and not b.get('disabled') and b['btnId'] not in off and look and (W[i]['name'],b['name']) not in OKOLD: odd.setdefault((W[i]['name'],b['name']),[]).append(r)
    return odd
if __name__=='__main__':
    ms={r:target(r,copy.deepcopy(M[r])) for r in M}; ms['CEO']=ceo_model(copy.deepcopy(M['Member'])); 
    for k,v in audit(ms).items(): print(' ',k,v)
    from rl import diff as dd
    for r in ('POS Cashier','Accountant','Salesperson - Personal Pipeline'):
        x=dd(M[r],ms[r]); print('==',r); [print('   ',k,a,'→',b) for k,(a,b) in sorted(x.items(),key=lambda z:str(z[0])) if k[-1] in('canRead','canAdd','readLevel','editLevel','removeLevel','unableCustomButtons','notRead')][:0]; print('   ',collections.Counter((k[0],k[1] if len(k)<4 else k[3]) for k in x))
    c=rights(ms['CEO']); print('CEO sees',sum(x[0]>0 for x in c.values()),'may add or change',[W[i]['name'] for i,x in c.items() if x[1] or x[2]],'deletes',[W[i]['name'] for i,x in c.items() if x[3]]); print('CEO open buttons',sum(len([b for b in B.get(s['sheetId'],[]) if b['status']==1 and b['btnId'] not in {x['buttonId'] for x in s['unableCustomButtons']}]) for s in ms['CEO']['sheets'] if any(v['canRead'] for v in s['views'])))
