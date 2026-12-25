from c18 import *
inv,=get('Invoices'); T='2026-12-25'
for nmx,M,late in(('late',('Customer Invoice','Sales Receipt','Customer Credit Note'),1),('topay',('Vendor Bill','Purchase Receipt','Vendor Credit Note'),0)):
    for t in M:
        r=[x for x in inv if x['Status']=='Posted' and x['Type']==t and abs(f(x['Amount Due']))>.005 and (not late or (x['Due Date'] or x['Invoice Date'])<T)]
        print(nmx,t,len(r),round(sum(f(x['Amount Due']) for x in r),2),collections.Counter(x['Payment Status'] for x in r))
a=[x for x in inv if x['Status']=='Posted' and x['Type']=='Customer Invoice' and x['Payment Status'] in('Not Paid','Partially Paid') and f(x['Amount Due'])==0]; print('open but 0 due',len(a))
