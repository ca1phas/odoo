import sys; sys.argv=['x','none']; exec(open('/tmp/claude-0/s/904649822862/scratchpad/dates/lost_check.py').read().split("tot=0")[0])
R_=json.load(open('/tmp/claude-0/s/904649822862/scratchpad/dates/lost_check.json'))
nm=lambda v:json.loads(v)[0]['name'] if v and str(v).startswith('[{') else str(v)
ID={n:k for k,n in W.items()}
# order lines
OL,IL=ID['Order Lines'],ID['Invoice Lines']; il=every(IL); ol=every(OL); back='6ab2cbdfbd43f55762240235'; st=[k[1] for k in F if k[0]==IL and F[k]['controlName']=='Status'][0]; dt=[k[1] for k in F if k[0]==IL and F[k]['controlName']=='Document Type'][0]; tt=[k[1] for k in F if k[0]==IL and F[k]['controlName']=='Total'][0]
f=[x for x in R_ if x[1]=='On posted invoices'][:4]
for a in f:
    i=a[3]; kids=[x for x in il.values() if i in sids(x.get(back))]; print(a[4],'kids by the invoice line',len(kids),[(x.get(tt),x.get(st),x.get(dt)) for x in kids[:3]])
    g=s.api_call('Worksheet','GetRowRelationRows',{'worksheetId':OL,'rowId':i,'controlId':[k[1] for k in F if k[0]==OL and F[k]['controlName']=='Invoice Lines'][0],'appId':APP,'pageIndex':1,'pageSize':50,'getType':7}); d=g.get('data',g); d=(d.get('data') if isinstance(d,dict) else d) or []; print('   by the order line',len(d),[(x['rowid'][:8],x['rowid'] in il,x.get(tt),x.get(st),x.get(dt),str(x.get(back))[:80]) for x in d[:3]])
print(collections.Counter(type(x.get(back)).__name__+str(x.get(back))[:2] for x in il.values()))
