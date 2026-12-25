from c18 import *
inv,=get('Invoices')
S1={'Customer Invoice':1,'Sales Receipt':1,'Customer Credit Note':-1}; V1={'Vendor Bill':1,'Purchase Receipt':1,'Vendor Credit Note':-1}
print([k for k in inv[0] if 'nvoiced' in k or 'Date' in k])
for nmx,M in(('S',S1),('V',V1)):
  for key in('Invoice Date','Accounting Date'):
    m=collections.defaultdict(lambda:[0,0,0,0])
    for x in inv:
      if x['Status']!='Posted' or x['Type'] not in M: continue
      k=(x[key] or 'none')[:7]; v=f(x['Total']) if not x['Currency'] else f(x['Total (MYR)'])
      m[k][0]+=v*M[x['Type']]; m[k][1]+= v if M[x['Type']]>0 else 0; m[k][2]+=f(x['Total (MYR)'])*M[x['Type']]; m[k][3]+=f(x['Invoiced (MYR)'])
    print(nmx,key,'net|gross|TotalMYR|InvoicedMYR'); 
    for k in sorted(m): print('  ',k,[round(z,2) for z in m[k]])
