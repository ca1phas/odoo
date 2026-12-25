import sys; sys.path.insert(0,'tmp-mrp'); sys.path.insert(0,'.')
from tv import rows
r=rows('Product Variants',['Display Name','On Hand','Cost','Total Value','Unit Value (Service)','Quantity to Value (Service)'])
f=lambda v: float(v) if v not in (None,'') else None
bad=[x for x in r.values() if (f(x['Unit Value (Service)']) or 0)!=(f(x['Cost']) or 0) or (f(x['Quantity to Value (Service)']) or 0)!=(f(x['On Hand']) or 0)]
print(len(r),'differ',len(bad)); print(bad[:4]); print([x for x in r.values() if f(x['On Hand'])][:2])
