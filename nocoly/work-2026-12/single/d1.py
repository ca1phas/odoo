from cj import *
w=Sheet('Invoice Lines','FIN-B1','finance')
T=w.c('Tax rate'); F31=w.c('Prices include tax')
AFF='6aad104e7d58b0f449314206'; BYP='6aad104e7d58b0f449314207'; SEQ='6aad104e7d58b0f4493141fe'
fl=json.loads(T['advancedSetting']['filters'])
def tick(cid,on=True): return {"controlId":cid,"dataType":36,"spliceType":1,"filterType":2 if on else 6,"dateRange":0,"dateRangeType":0,"value":"1","values":["1"],"minValue":"","maxValue":"","isAsc":False,"dynamicSource":[],"advancedSetting":None,"isGroup":False,"groupFilters":None,"emptyRule":0}
def roll(name,alias,op,flt,src=None):
  c=copy.deepcopy(T); c.pop('controlId'); c.update(controlName=name,alias=alias,enumDefault=op,row=9999,col=0,fieldPermission='011',desc='',hint=''); c['advancedSetting']['filters']=json.dumps(fl+flt)
  if src: c['sourceControlId']=src; c['sourceControl']={}
  return c
if sys.argv[1]=='show':
  print({k:v for k,v in T.items() if k in('dot','enumDefault','enumDefault2','sourceControlId','dataSource','advancedSetting','fieldPermission','type')}); print({k:v for k,v in F31.items() if v not in(None,'',[],{},False)}); print(w.c('Subtotal')['dataSource'].replace('$','')); print(w.c('Subtotal')['dot'],w.c('Total')['dot'],w.c('Total')['advancedSetting'])
if sys.argv[1]=='rolls':
  print(w.add([roll('Largest tax rate (Service)','x_invoicing__tax_rate_max',2,[]),
    roll('Rate added to the next base (Service)','x_invoicing__tax_rate_affects',5,[tick(AFF)]),
    roll('Rate on the raised base (Service)','x_invoicing__tax_rate_affected',5,[tick(BYP),tick(AFF,False)]),
    roll('Sequence that raises (Service)','x_invoicing__tax_seq_affects',2,[tick(AFF)],SEQ),
    roll('Sequence on the raised base (Service)','x_invoicing__tax_seq_affected',2,[tick(BYP),tick(AFF,False)],SEQ)],'What each tax of a line is worked out from'))
R={c['controlName']:c['controlId'] for c in w.controls}
r=lambda n:'$'+R[n]+'$'
if sys.argv[1]=='forms':
  L,M,O,SL,SO=[r(n) for n in('Rate added to the next base (Service)','Largest tax rate (Service)','Rate on the raised base (Service)','Sequence that raises (Service)','Sequence on the raised base (Service)')]
  def form(name,alias,src):
    c=copy.deepcopy(F31); c.pop('controlId'); c.update(controlName=name,alias=alias,dataSource=src,dot=4,fieldPermission='011',desc='',hint=''); return c
  f=f'cMIN(1,cABS({L})*10000)'
  print(w.add([form('First tax rate (Service)','x_invoicing__tax_rate_first',f'{L}+{M}*(1-{f})'),form('Rate raised by the first tax (Service)','x_invoicing__tax_rate_raised',f'{O}*{f}*cMIN(1,cMAX(0,{SO}-{SL}+1))')],'What each tax of a line is worked out from'))
if sys.argv[1]=='total':
  old_s=w.c('Subtotal')['dataSource']; old_t=w.c('Total')['dataSource']; json.dump({'Subtotal':old_s,'Total':old_t},open('d1_old.json','x'))
  q,p,dd=[r(n) for n in('Quantity','Unit Price','Discount (%)')]; S=r('Subtotal'); PIT=r('Prices include tax'); A=r('First tax rate (Service)'); K=r('Rate raised by the first tax (Service)')
  E=f"({r('Tax rate')}+{r('Tax rate (all taxes)')}*(1-cMIN(1,cABS({r('Tax rate')})*10000))*(1-cMIN(1,{r('Non-percentage taxes')})))"
  assert E in old_t and E in old_s
  G=f'{q}*{p}*(1-{dd}/100)'; E2=f'({E}+{A}*{K}/100)'
  tax=f'cROUND({S}*{A}/100,2)+cROUND(({S}*({E}-{A})+cROUND({S}*{A}/100,2)*{K})/100,2)'
  ns=f'{G}-{PIT}*(cROUND(({G})*{A}/(100+{E2}),2)+cROUND(({G})*({E2}-{A})/(100+{E2}),2))'
  nt=f'{S}+{tax}+{PIT}*({G}-{S}-({tax}))'
  w.change({'Subtotal':{'dataSource':ns},'Total':{'dataSource':nt}},'Each tax of a line is rounded on its own, and a tax that raises the next base does so')
  print(len(ns),len(nt))
