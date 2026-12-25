import json,collections as C
a=json.load(open('/tmp/claude-0/s/904649822862/scratchpad/uat/work_project/al.json'))
n=lambda x: float(str(x or 0).replace(',','') or 0)
p=[x for x in a if 'Projects' in str(x.get('Plan (Service)'))]
print(len(a),len(p),'rev',sum(max(n(x['Amount']),0) for x in p),'cost',sum(-min(n(x['Amount']),0) for x in p),'margin',sum(n(x['Amount']) for x in p), 'parts',sum(n(x.get('Credit part')) for x in p),sum(n(x.get('Debit part')) for x in p))
k=C.Counter()
for x in p: k[(x['Billable Type'],str(x['Date'])[:7])]+=n(x['Amount'])
print({str(q):v for q,v in k.items()})
print('no kind',[(x['Date'],x['Description'][:30],x['Amount'],x['Analytic Account'][:30],x['_created']) for x in p if not x['Billable Type']][:8])
