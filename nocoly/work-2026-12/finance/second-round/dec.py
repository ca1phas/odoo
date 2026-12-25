from c18 import *
inv,=get('Invoices')
for per in('2026-01','2026-11','2026-12'):
  c=collections.defaultdict(lambda:[0,0.0,0.0])
  for x in inv:
    if x['Status']=='Posted' and x['Accounting Date'][:7]==per and x['Type'] not in('Journal Entry',):
        v=f(x['Total']) if not x['Currency'] else f(x['Total (MYR)']); u=f(x['Untaxed Amount']) if not x['Currency'] else f(x['Untaxed Amount (MYR)'])
        c[x['Type']][0]+=1; c[x['Type']][1]+=v; c[x['Type']][2]+=u
  print(per,{k:(a,round(b,2),round(d,2)) for k,(a,b,d) in c.items()})
