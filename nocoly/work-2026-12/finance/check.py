import json,collections
D='/tmp/claude-0/s/904649822862/scratchpad/fin/data/'
L=lambda n: json.load(open(D+n+'.json'))
inv=L('Invoices'); it=L('Journal Items'); pay=L('Payments'); rec=L('Reconciliations'); lin=L('Invoice Lines')
f=lambda v: float(str(v).replace(',','') or 0) if v not in ('',None,False,True) else 0.0
I={x['_id']:x for x in inv}
print('invoices by status/type',collections.Counter((x['Status'],x['Type']) for x in inv).most_common(30))
# duplicate numbers
c=collections.Counter(x['Number'] for x in inv if x['Number'] not in ('Draft','')); print('duplicate numbers',[k for k,v in c.items() if v>1])
c=collections.Counter(x['Number'] for x in pay if x['Number'] not in ('Draft','')); print('duplicate payment numbers',[k for k,v in c.items() if v>1])
by=collections.defaultdict(list)
for x in it:
    e=x['Journal Entry'][0]['id'] if x['Journal Entry'] else None
    by[e].append(x)
print('items without entry',len(by.get(None,[])), 'items whose entry is gone',sum(len(v) for k,v in by.items() if k and k not in I))
bad=[]
for k,v in by.items():
    if k is None or k not in I: continue
    m=I[k]; ps=[x for x in v if x['Status']=='Posted']
    d=round(sum(f(x['Debit']) for x in ps),2); c_=round(sum(f(x['Credit']) for x in ps),2)
    if d!=c_: bad.append((m['Number'],m['Type'],m['Status'],d,c_))
    st=set(x['Status'] for x in v)
    if m['Status']=='Posted' and st!={'Posted'}: print('status differs: posted entry with items',m['Number'],m['Type'],collections.Counter(x['Status'] for x in v))
    if m['Status']!='Posted' and 'Posted' in st: print('NOT posted entry with posted items',m['Number'],m['Type'],m['Status'],collections.Counter(x['Status'] for x in v))
print('unbalanced posted entries',bad)
# posted documents without items
for m in inv:
    if m['Status']=='Posted' and m['_id'] not in by: print('posted without journal items',m['Number'],m['Type'],m['Total'],m['_ctime'])
# totals vs receivable
n=0
for m in inv:
    if m['Status']=='Posted' and m['Type']!='Journal Entry':
        v=[x for x in by.get(m['_id'],[]) if x['Status']=='Posted']; t=round(abs(sum(f(x['Debit'])-f(x['Credit']) for x in v if x['Display Type']=='Payment Term')),2)
        tot=f(m['Total']); myr=f(m['Total (MYR)']) or tot
        if not m['Currency'] and abs(t-abs(tot))>0.005: print('total differs',m['Number'],m['Type'],tot,'items',t)
        if m['Currency'] and abs(t-abs(myr))>0.005: print('foreign total differs',m['Number'],tot,m['Total (MYR)'],'items',t)
        res=round(sum(f(x['Residual Amount']) for x in v if x['Display Type']=='Payment Term'),2); due=f(m['Amount Due'])
        if not m['Currency'] and abs(abs(res)-abs(due))>0.005: print('amount due differs',m['Number'],m['Type'],m['Payment Status'],'due',due,'residual',res)
        ps=m['Payment Status']
        exp='Not Paid' if abs(due-tot)<0.005 and tot else ('Partially Paid' if due>0.005 else 'Paid/Reversed')
        if (exp=='Paid/Reversed') != (ps in ('Paid','Reversed')) or (exp in ('Not Paid','Partially Paid') and ps!=exp): print('payment status odd',m['Number'],m['Type'],ps,'total',tot,'due',due)
