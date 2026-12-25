from c18 import *
inv,=get('Invoices')
M={'Customer Invoice':('S',1),'Sales Receipt':('S',1),'Customer Credit Note':('S',-1),'Vendor Bill':('V',1),'Purchase Receipt':('V',1),'Vendor Credit Note':('V',-1)}
o=collections.defaultdict(float)
for x in inv:
    if x['Status']!='Posted' or x['Type'] not in M: continue
    k,s=M[x['Type']]; u=s*(f(x['Untaxed Amount']) if not x['Currency'] else f(x['Untaxed Amount (MYR)']))
    o[k+' all']+=u
    if x['Accounting Date'][:7]=='2026-12':
        o[k+' dec']+=u
        if 'Merlion' in nm(x['Customer / Vendor']): o['Merlion']+=u
print({k:round(v,2) for k,v in o.items()})
b=[x for x in posted if A[rid(x['Account'])]['Type']=='Bank and Cash']
for lab,r in(('all',b),('dec',[x for x in b if x['Date'][:7]=='2026-12']),('210900 all',[x for x in b if nm(x['Account'])[:6]=='210900']),('210900 dec',[x for x in b if nm(x['Account'])[:6]=='210900' and x['Date'][:7]=='2026-12'])):
    d,c=sum(f(x['Debit']) for x in r),sum(f(x['Credit']) for x in r); print('cash',lab,round(d,2),round(c,2),round(d-c,2))
