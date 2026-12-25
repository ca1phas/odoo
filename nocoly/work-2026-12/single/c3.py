from cj import *
STEP=sys.argv[1]; OLD="6b2b1fdf3c113f17705fc117"
N=['Tax ids (Service)','Originator tax id (Service)','Base of its tax (Service)','Tax grids (Service)']
if STEP=='fields':
  w=Sheet('Bank Reconciliation Lines','FIN-B11','finance'); base=copy.deepcopy([x for x in w.controls if x['controlId']==OLD][0]); L=[]
  for i,(n,a,t) in enumerate(zip(N,['x_invoicing__tax_ids','x_invoicing__tax_line_id','x_invoicing__tax_base_amount','x_invoicing__tax_tag_ids'],[2,2,6,2])):
    c=copy.deepcopy(base); c.pop('controlId'); c.update(controlName=n,alias=a,type=t,dot=2 if t==6 else 0,row=9999,col=0); L.append(c)
  if not any(x['controlName']==N[0] for x in w.controls): print(w.add(L,'What a write-off with a tax needs for its journal items'))
else:
  w=Sheet('Bank Reconciliation Lines','FIN-B11','finance'); ID={n:w.c(n)['controlId'] for n in N}; print(ID)
if STEP=='model':
  T='6b2b20fdbecccd95cff09c2f'; f=Flow('6b2b20f5fde3866cd8b39c44','FIN-B11','finance'); ok=False
  try:
    def ch(d):
      c=d['code']; o="  return {go: why ? '0' : '1', why: why, base: base,"; assert c.count(o)==1
      c=c.replace(o,"""  // what the journal items need for the tax return, as on a document (account_reconcile_model.py, account_tax.py): the base item carries the tax and its base grids, the tax item its origin,
  // its base (credit negative) and its grids; the refund grids when the money goes the other way than the tax is for. A tax without an account of its own is not split off, so it is not marked.
  var use = str(input.taxuse), into = total > 0, back = (/^Sales/.test(use) && !into) || (/^Purchase/.test(use) && into), marked = str(input.taxid) && (tax || rate === 0);
  var marks = {taxes: marked ? str(input.taxid) : '', gbase: marked ? str(back ? input.rgbase : input.gbase) : '', gtax: marked ? str(back ? input.rgtax : input.gtax) : '',
               tbase: marked ? ((into ? tax - all : all - tax) / 100).toFixed(2) : ''};
  return {taxes: marks.taxes, gbase: marks.gbase, gtax: marks.gtax, tbase: marks.tbase, go: why ? '0' : '1', why: why, base: base,""")
      h='//                Out: go, why, base, tax (typed amounts'; assert c.count(h)==1
      c=c.replace(h,'//                taxid taxuse gbase gtax rgbase rgtax (the tax: its id, Tax Type and tax grids)\n//                Out: taxes gbase gtax tbase (tax marks of the journal items); go, why, base, tax (typed amounts')
      d['code']=c
      r=[x for x in d['inputDatas'] if x['name']=='rate'][0]
      for n,v in [('taxid','rowid'),('taxuse','6aad104e7d58b0f4493141fa'),('gbase','6b1511bde65be97d24815e59'),('gtax','6b1511bde65be97d24815e5a'),('rgbase','6b1511bde65be97d24815e5d'),('rgtax','6b1511bde65be97d24815e5e')]:
        x=copy.deepcopy(r); x['name']=n; x['value']=f'${T}-{v}$'; d['inputDatas'].append(x)
    f.set('What the model takes',ch); C=f.id('What the model takes')
    import fixlib as F, base64
    smp={'mode':'share','type':'Percentage of balance','part':'100','rate':'8','taxed':'470200','amount':'21.60','left':'21.60','has':'','lkind':'[]','lamt':'[]','lopen':'[]','account':'511900','tname':'SST','label':'x','tlabel':'y','book':'1','taxid':'T1','taxuse':'Sales','gbase':'B','gtax':'T','rgbase':'RB','rgtax':'RT'}
    d=f.d(C); vars=[x['name'] for x in d['inputDatas']]
    for case in ({'amount':'-21.60','left':'-21.60'},{'rate':'','taxed':'','tname':'','taxid':'','taxuse':'','gbase':'','gtax':'','rgbase':'','rgtax':''},{'rate':'0','taxed':''},{}):
      m={**smp,**case}; r=F._fn.test_code(F.s,f.wid,C,f.code(C),[{'name':v,'value':m.get(v,'')} for v in vars],action_id='102'); print(case,json.dumps(r,ensure_ascii=False)[:700])
    f._read()
    def put(m):
      def g(d):
        t=[x for x in d['fields'] if x['fieldId']==OLD][0]
        for n,k in m.items():
          d['fields']=[x for x in d['fields'] if x['fieldId']!=ID[n]]
          x=copy.deepcopy(t); x.update(fieldId=ID[n],alias='',type=6 if n==N[2] else 2,fieldValue=f'${C}-{k}$'); d['fields'].append(x)
      return g
    f.set('Its line',put({N[0]:'taxes',N[3]:'gbase'})); f.set('The line of its tax',put({N[1]:'taxes',N[2]:'tbase',N[3]:'gtax'}))
    for n in('Its line','The line of its tax'): print(n,[(x['fieldId'][-4:],x['type'],x['fieldValue']) for x in f.d(n)['fields'][-5:]])
    f.publish(['What the model takes','Its line','The line of its tax'],'A write-off with a tax hands over the tax, its base and its tax grids'); ok=True
  finally:
    if not ok: f.drop()
if STEP=='apply':
  f=Flow('6b20d83fa418ccd6c09dde0e','FIN-B11','finance'); ok=False; S='6b20d83fa418ccd6c09dde19'
  try:
    g0=Flow('6aab44254f2a99acac0f026f','FIN-B11','finance'); rel=copy.deepcopy([x for x in g0.d("Write the line's taxes")['fields'] if x['type']==29][0])
    names=["Book the line in the transaction's entry","The item books the line again"]
    print('start is',f.nodes.get(S,{}).get('name'))
    for n in names:
      def ch(d):
        for fid,al,t,src in [('6b1520c66833155b66a413ef','tax_ids',29,N[0]),('6b1520c66833155b66a413ec','tax_line_id',29,N[1]),('6b1520c66833155b66a413ee','tax_base_amount',6,N[2]),('6b1520c66833155b66a413f1','tax_tag_ids',2,N[3])]:
          d['fields']=[x for x in d['fields'] if x['fieldId']!=fid]
          x=copy.deepcopy(rel); x.update(fieldId=fid,alias=al,type=t,enumDefault=2 if al=='tax_ids' else 1 if t==29 else 0,sourceControlType=2 if t==29 else 0,fieldValue=f'${S}-{ID[src]}$'); d['fields'].append(x)
      f.set(n,ch); print([(x['alias'],x['type'],x['fieldValue']) for x in f.d(n)['fields'][-4:]])
    f.publish(names,'The journal items of a write-off carry its Taxes, Originator Tax, Base Amount and Tax Grids'); ok=True
  finally:
    if not ok: f.drop()
    if 'g0' in globals(): g0.drop()
