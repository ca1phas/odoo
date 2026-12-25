import json,collections
D='/tmp/claude-0/s/904649822862/scratchpad/fin/data/'
L=lambda n: json.load(open(D+n+'.json'))
inv=L('Invoices'); it=L('Journal Items'); pay=L('Payments'); rec=L('Reconciliations'); lin=L('Invoice Lines'); acc=L('Chart of Accounts'); bt=L('Bank Transactions'); tax=L('Taxes'); al=L('Analytic Lines'); aa=L('Analytic Accounts'); mi=L('MyInvois Documents'); st=L('Bank Statements')
f=lambda v: float(str(v).replace(',','') or 0) if v not in ('',None,False,True) else 0.0
rid=lambda v: v[0]['id'] if isinstance(v,list) and v else None
I={x['_id']:x for x in inv}; A={x['_id']:x for x in acc}; T={x['_id']:x for x in tax}
# account balances
s=collections.defaultdict(lambda:[0,0])
for x in it:
    if x['Status']=='Posted': a=rid(x['Account']); s[a][0]+=f(x['Debit']); s[a][1]+=f(x['Credit'])
for a,(d,c) in s.items():
    r=A.get(a)
    if not r: print('account gone',a,d,c); continue
    if abs(f(r['Debit'])-d)>0.005 or abs(f(r['Credit'])-c)>0.005: print('account figure differs',r['Code'],r['Account Name'],'shown',r['Debit'],r['Credit'],'items',round(d,2),round(c,2))
# line sums
by=collections.defaultdict(list)
for x in lin: by[rid(x['Invoice'])].append(x)
for m in inv:
    if m['Type']=='Journal Entry': continue
    v=[x for x in by.get(m['_id'],[]) if x['Display Type']=='Product']
    if not v: 
        if m['Status']=='Posted': print('posted without lines',m['Number'],m['Total'])
        continue
    t=round(sum(f(x['Total']) for x in v),2); u=round(sum(f(x['Subtotal']) for x in v),2)
    if abs(t-f(m['Total']))>0.005 or abs(u+f(m['Rounding'])*0-f(m['Untaxed Amount']))>0.005: print('lines differ from document',m['Number'],m['Type'],m['Status'],'doc',m['Untaxed Amount'],m['Tax'],m['Total'],'lines',u,t, 'rounding',m['Rounding'])
    for x in v:
        tx=[T.get(y['id']) for y in x['Taxes']] if isinstance(x['Taxes'],list) else []
        if len(tx)>1: print('line with several taxes',m['Number'],[y and y['Tax Name'] for y in tx],x['Subtotal'],x['Total'])
# tax grids: posted tax items on 470200 without grid
no=[x for x in it if x['Status']=='Posted' and rid(x['Account']) and A[rid(x['Account'])]['Code']=='470200' and not x['Tax Grids']]
print('items on the SST account without a tax grid',len(no),[(x['Number'],x['Debit'],x['Credit'],x['Label']) for x in no][:20])
no=[x for x in it if x['Status']=='Posted' and x['Originator Tax'] and not x['Tax Grids']]
print('tax items without a grid',len(no),collections.Counter((x['Originator Tax'][0]['name'],A[rid(x['Account'])]['Code']) for x in no))
# bank transactions
for x in bt:
    e=I.get(rid(x['Journal Entry']))
    print('BT',x['Label'],x['Date'],x['Amount'],x['Journal'][0]['name'] if x['Journal'] else '-', 'rec',x['Is Reconciled'],'left',x['Residual Amount'],e and (e['Number'],e['Status']),(x['Message'] or '')[:80])
for x in st: print('ST',x['Reference'],x['Date'],x['Journal'] and x['Journal'][0]['name'],x['Starting Balance'],x['Ending Balance'],x['Computed Balance'],x['Is Complete'],x['Is Valid'],x['Problem'])
# analytic
b=collections.defaultdict(float)
for x in al: b[rid(x['Analytic Account'])]+=f(x['Amount'])
for x in aa:
    if abs(b[x['_id']]-f(x['Balance']))>0.005: print('analytic balance differs',x['Analytic Account'],x['Balance'],round(b[x['_id']],2))
# e-invoices
M=collections.defaultdict(list)
for x in mi:
    for y in x['Invoices'] or []: M[y['id']].append(x)
for k,v in M.items():
    m=I.get(k)
    if not m: print('e-invoice of an invoice that is gone',[ (x['Name'],x['MyInvois State']) for x in v]); continue
    v=sorted(v,key=lambda x:x['_ctime']); last=[x for x in v if not x['Is Superseded']] or v
    if m['MyInvois State']!=last[-1]['MyInvois State']: print('state differs',m['Number'],m['Status'],m['MyInvois State'],[(x['Name'],x['MyInvois State'],x['Is Superseded']) for x in v])
print('e-invoice states',collections.Counter(x['MyInvois State'] for x in mi))
print('rec zero',sum(1 for x in rec if f(x['Amount'])==0),'of',len(rec))
print('payments status',collections.Counter(x['Status'] for x in pay))
for x in pay:
    e=I.get(rid(x['Journal Entry']))
    if x['Status']=='Paid' and (not e or e['Status']!='Posted'): print('payment without posted entry',x['Number'],e and e['Status'])
