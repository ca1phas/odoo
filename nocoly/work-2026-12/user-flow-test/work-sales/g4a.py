from fixlib import *
OP='6ab0d4bbe43d174ab3753782'; SEEN='Optional seen (Service)'
w=Sheet('Order Lines','SALES-G4','sales')
if not [c for c in w.controls if c['controlName']==SEEN]:
    b=copy.deepcopy(w.c('Down payment'))
    for k in ('version','lastEditTime','controlId'): b.pop(k,None)
    b.update(controlName=SEEN,alias='is_optional_seen',desc='',hint='',row=34,col=0,size=6,fieldPermission='011'); w.add([b],'marks a heading whose lines were put to quantity 0')
def ch(c): c['desc']='Offers the products of this section as extras. They start with quantity 0, so the total leaves them out. Give a product its quantity when the customer takes it.'; c['fieldPermission']='111'
w.change({OP:ch},'description')
r=copy.deepcopy(w.rule('A section or a note carries no figures')); r['ruleItems'][0]['controls']=[c for c in r['ruleItems'][0]['controls'] if c['controlId']!=OP]; w.save_rule(r,'Optional Line belongs to a section')
r=copy.deepcopy(w.rule("Customer's Copy on a section or subsection only"))
if OP not in [c['controlId'] for c in r['ruleItems'][0]['controls']]:
    n=copy.deepcopy(r['ruleItems'][0]['controls'][0]); n['controlId']=OP; r['ruleItems'][0]['controls'].append(n); r['name']="Customer's Copy and Optional Line on a section or subsection only"; w.save_rule(r,'Optional Line shows on headings only')
t=copy.deepcopy(w.rule('6abfa02f6f62fbbb4fe6bc18')); c=t['ruleItems'][0]['controls']
if OP not in [x['controlId'] for x in c]:
    n=copy.deepcopy(c[0]); n['controlId']=OP; c.append(n); w.save_rule(t,'Optional Line is fixed too once the order is confirmed')
o=Sheet('Orders','SALES-G4','sales')
def g(c):
    l=json.loads(c['advancedSetting']['controlssorts']); X='6b2bb63860452c88e558016f'
    if OP not in l: l.insert(l.index(X),OP)
    c['advancedSetting']['controlssorts']=json.dumps(l)
    if OP not in c['showControls']: c['showControls']=c['showControls']+[OP]
o.change({'6ab0c740e43d174ab37535b0':g},'Optional Line is a column of the order lines')
f=Flow('6b10b5ef406cffbe8a9f8afa','SALES-G4','sales')
for i in f.det:
    if f.nodes[i]['type']==14: print(json.dumps([(x['name'],x['value'],x.get('type')) for x in f.det[i]['inputDatas']])[:700]); print(f.det[i].get('actionId'),f.det[i].get('executeType'))
f.drop()
for i in w.controls:
    if i['controlName'] in('Line position','Sequence','Orders'): print(i['controlName'],i['type'],i['controlId'],i['enumDefault'])
