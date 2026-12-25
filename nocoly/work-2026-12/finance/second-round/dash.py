from c18 import *
import datetime as dt
inv,bt,jr=get('Invoices','Bank Transactions','Journals'); T='2026-12-25'
S1={'Customer Invoice':1,'Sales Receipt':1,'Customer Credit Note':-1}; V1={'Vendor Bill':1,'Purchase Receipt':1,'Vendor Credit Note':-1}
myr=lambda x,k: f(x[k]) if not x['Currency'] else f(x.get(k+' (MYR)') or 0)
po=[x for x in inv if x['Status']=='Posted']
print([k for k in inv[0] if 'MYR' in k or 'Due' in k])
def rep(name,M):
    o=[x for x in po if x['Type'] in M and abs(f(x['Amount Due']))>.005]
    for lab,sel in (('all',o),('late',[x for x in o if (x['Due Date'] or x['Invoice Date'])<T])):
        c=collections.defaultdict(float)
        for x in sel: c[x['Type']]+=myr(x,'Amount Due')
        print(name,lab,len(sel),{k:round(v,2) for k,v in c.items()},'net',round(sum(v*M[k] for k,v in c.items()),2),'foreign',[(x['Number'],x['Amount Due'],x.get('Amount Due (MYR)'),nm(x['Currency'])) for x in sel if x['Currency']][:4])
    print(name,'drafts',collections.Counter(x['Type'] for x in inv if x['Status']=='Draft' and x['Type'] in M))
    m=collections.defaultdict(float); g=collections.defaultdict(float)
    for x in po:
        if x['Type'] in M: m[(x['Invoice Date'] or x['Accounting Date'])[:7]]+=M[x['Type']]*myr(x,'Total'); g[(x['Invoice Date'] or x['Accounting Date'])[:7]]+=M[x['Type']]*(myr(x,'Untaxed Amount'))
    print(name,'by month total',{k:round(v,2) for k,v in sorted(m.items())}); print('   untaxed',{k:round(v,2) for k,v in sorted(g.items())})
rep('SALES',S1); rep('BILLS',V1)
bc=[x for x in posted if A[rid(x['Account'])]['Type']=='Bank and Cash']; print('bank and cash',round(sum(f(x['Debit'])-f(x['Credit']) for x in bc),2)); 
c=collections.defaultdict(lambda:[0,0])
for x in bt:
    if not x['Is Reconciled']: c[nm(x['Journal'])][0]+=1; c[nm(x['Journal'])][1]+=f(x['Amount'])
print('open tx',dict(c)); print([(x['Label'],x['Date'],x['Amount'],nm(x['Journal']),x['Creator'],x['_ctime'],x['Number'] if 'Number' in x else '') for x in bt if not x['Is Reconciled'] and nm(x['Journal'])in('','TEST UAT FIN Bank')])
