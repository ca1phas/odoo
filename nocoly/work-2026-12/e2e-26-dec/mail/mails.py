"""Every email of EMS: workflow, email step, the step before it, its look step, and what the look step reads."""
import sys,json,re; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft/mail')
from flds import FLD, U
def F(ws,name):
    l=[i for i,v in FLD.items() for n in v if n[0]==ws and n[1]==name and len(i)==24]
    assert len(l)==1,(ws,name,l); return l[0]
v=lambda step,ws,name: f'${step}-{F(ws,name)}$'
o=lambda step,name: f'${step}-{name}$'
# name and address of the sender: the two fields the steps before read already, as in the quotation. HAP also knows (tried as a draft): house: address='Company address', phone='Company footer'; firm: address='Printed address', phone='Phone'
def house(step,ws): return dict(company=v(step,ws,'Company name'),company_email=v(step,ws,'Company email'))
def firm(step): return dict(company=v(step,'Companies','Company Name'),company_email=v(step,'Companies','Email'))
M={}
def mail(key,wf,mail,after,step,own,**inputs): M[key]=dict(wf=wf,mail=mail,after=after,step=step,own=own,inputs=inputs)
T,W,C='6b2bc7ade4b29d3f7daa295a','6b2bc7effde3866cd88b2098','6b2bc7d3becccd95cf81936e'
mail('proforma','6b2bc7ade4b29d3f7daa2959','6b2bc7f8becccd95cf81de31','6b2bc7f8becccd95cf81ddbe','The look of the pro-forma email','proforma.js',body=o(W,'body'),signature=o(W,'signature'),amount=o(W,'amount'),
     number=v(T,'Orders','Number'),status=v(T,'Orders','Status'),reference=v(T,'Orders','Customer Reference'),expiration=v(T,'Orders','Expiration'),delivery=v(T,'Orders','Delivery Date'),**house(C,'Warehouses'))
O='6b2b5f4ee4b29d3f7d4325cc'
mail('till','6b2b5f4ae4b29d3f7d432251','6b2b5f56fde3866cd8f2d139','6b2b5f54ffa867db9109170b','The look of the receipt email','till.js',body=o('6b2b5f4ffde3866cd8f2cad4','content'),number=f'${O}-6ad9d4a68b55cec05721fdf0$',
     total=v(O,'POS Orders','Total'),rounding=v(O,'POS Orders','Rounding'),date=v(O,'POS Orders','Order Date'),**firm('6b2b5f4fffa867db9109078d'))
R='6b2b5abae4b29d3f7d3f3c38'; CO='6b2b5ac6becccd95cf16aa9f'
mail('einvoice-no',R,'6b2b5b0bbecccd95cf16c582','6b2b5ac9becccd95cf16aaf6','The look of the email why not','einvoice.js',body=o('6b2b5ac7e4b29d3f7d3f6b61','content'),ref=o('6b2b5ac4becccd95cf16aa5c','ref'),code=o('6b2b5ac4becccd95cf16aa5c','code'),
     date=v('6b2b5ac5becccd95cf16aa79','POS Orders','Order Date'),invoice='',**firm(CO))
O='6b2b5ad3e4b29d3f7d3f6e13'
mail('einvoice-late',R,'6b2b5b0dffa867db9103ad40','6b2b5adae4b29d3f7d3f7470','The look of the email that it takes longer','einvoice.js',body=o('6b2b5ad5e4b29d3f7d3f6e6d','content'),ref=f'${O}-6ad9d4a68b55cec05721fdf0$',code='',
     date=v(O,'POS Orders','Order Date'),invoice=v('6b2b5ad4ffa867db91039e4e','Invoices','Number'),**firm(CO))
mail('einvoice-later','6b2b5bb9fde3866cd8efca16','6b2b5bd2fde3866cd8effb35','6b2b5bc6fde3866cd8eff2f0','The look of the email that it takes longer','einvoice.js',body=o('6b2b5bc4ffa867db9103e450','content'),
     ref=v('6b2b5bc0fde3866cd8efde74','E-Invoice Requests','Receipt Number'),code='',date='',invoice=v('6b2b5bc2fde3866cd8efe132','Invoices','Number'),**firm('6b2b5bc3fde3866cd8efe62c'))
for key,kind,wf,m,after,W,O,C in (('rfq','rfq','6b2a8ad7ffa867db9166ae7f','6b2a8b00ffa867db9166befc','6b2a8afce4b29d3f7d8915b5','6b2a8af9e4b29d3f7d89136a','6b2a8adcffa867db9166aecc','6b2a8af3f628c04aa3a24ccc'),
  ('purchase','po','6b2a8b0fe4b29d3f7d891d94','6b2a8b32ffa867db9166d2d9','6b2a8b2ebecccd95cf721ec6','6b2a8b2abecccd95cf721d48','6b2a8b13e4b29d3f7d891f7f','6b2a8b23e4b29d3f7d892366'),
  ('reminder','reminder','6b2bae4ff628c04aa386a5fe','6b2bae73fde3866cd85367a2','6b2bae71fde3866cd85363ce','6b2bae70fde3866cd8535eb6','6b2bae5dbecccd95cf5cea35','6b2bae6bf628c04aa386ea62')):
    mail(key,wf,m,after,'The look of the email','purchase.js',kind=kind,body=o(W,'content'),number=v(O,'Purchase Orders','Order Reference'),reference=v(O,'Purchase Orders','Vendor Reference'),total=v(O,'Purchase Orders','Total'),
         symbol=v(O,'Purchase Orders','Currency symbol'),arrival=v(O,'Purchase Orders','Expected Arrival'),**house(C,'Operation Types'))
T='6b2b7bacf628c04aa3531395'
mail('delivery','6b2b7bacf628c04aa3531394','6b2b7c03fde3866cd8033cf0','6b2b7c02fde3866cd8033ba2','The look of the email','delivery.js',body=o('6b2b7bf8fde3866cd803232e','content'),number=v(T,'Transfers','Reference'),order=v(T,'Transfers','Source Document'),
     carrier=v(T,'Transfers','Carrier Name'),tracking=v(T,'Transfers','Tracking Reference'),link=v(T,'Transfers','Tracking URL'),**house('6b2b7bf1e4b29d3f7d4d1b08','Operation Types'))
V='6b2b5b6cbecccd95cf170ecb'
mail('driver','6b2b5b6be4b29d3f7d3fd846','6b2b5b77becccd95cf17165c','6b2b5b75e4b29d3f7d3fe177','The look of the email','driver.js',body=v(V,'Vehicles','Email Text'),vehicle=v(V,'Vehicles','Name'),plate=v(V,'Vehicles','License Plate'),**firm('6b2b5b75e4b29d3f7d3fe177'))
A,I='6aed2c283f17b5f74ddb3b84','6aed2c233f17b5f74ddb3aa7'
mail('invoice','6aed2c1e9ba1780c7247436d','6aed2c2d3f17b5f74ddb3c26','6aed2c2c3f17b5f74ddb3bf7','The look of the invoice email','invoice.js',kind=o(A,'kind'),payment=o(A,'payment'),pay=o(A,'pay'),signature=o(A,'signature'),number=v(I,'Invoices','Number'),
     total=v(I,'Invoices','Total'),amount_due=v(I,'Invoices','Amount Due'),due=v(I,'Invoices','Due Date'),payment_reference=v(I,'Invoices','Payment Reference'),reference=v(I,'Invoices','Customer Reference'),symbol=v(I,'Invoices','Currency symbol'),**house('6b2a8845fde3866cd843a7f5','Journals'))
P='6b2abf4cbecccd95cfb2c35c'
mail('payment','6b2abf4abecccd95cfb2c1fa','6b2abf5ae4b29d3f7db5de79','6b2abf59f628c04aa3ca4cd7','The look of the email','payment.js',body=o('6b2abf57f628c04aa3ca360f','content'),title=v(P,'Payments','Printed title'),number=v(P,'Payments','Number'),amount=v(P,'Payments','Amount'),
     symbol=v(P,'Payments','Printed currency'),date=v(P,'Payments','Date'),memo=v(P,'Payments','Memo'),**house('6b2abf54fde3866cd86df593','Journals'))
S='6b2ac607f628c04aa3d2f433'
mail('statement','6b2ac606becccd95cfb9e29b','6b2ac61ff628c04aa3d2f9f6','6b2ac61effa867db91993064','The look of the email','statement.js',body=o('6b2ac61cffa867db9199302b','content'),title=v(S,'Statements of Account','Type'),message=v(S,'Statements of Account','Message'),
     total=v(S,'Statements of Account','Total Due'),overdue=v(S,'Statements of Account','Overdue'),date=v(S,'Statements of Account','Date'),**house('6b2ac60ffde3866cd8719b0b','Journals'))
for key,kind,wf,m,after,W,A,CO,Q in (('stage','stage','6b2abd98e4b29d3f7db4e98d','6b2abdaabecccd95cfb1c45c','6b2abda6e4b29d3f7db4effd','6b2abda5e4b29d3f7db4ef95','6b2abd9ce4b29d3f7db4ec07','6b2abd9de4b29d3f7db4ec77',''),
  ('refusal','refusal','6b2037eea7d279fdd1bfd68a','6b2abdc9f628c04aa3c9b07b','6b2abdc4becccd95cfb218ac','6b2abdc3e4b29d3f7db54293','6b2abdb7e4b29d3f7db51546','6b2abdb8e4b29d3f7db51598',''),
  ('interview','interview','6b2ac35dfde3866cd8701c52','6b2ac377e4b29d3f7dbbdbfe','6b2ac36effa867db9197b54d','6b2ac36dffa867db9197b455','6b2ac35fbecccd95cfb83dd8','6b2ac360becccd95cfb83e0b','6b2ac36abecccd95cfb83fe0')):
    f=firm(CO); f['anycompany']=f.pop('company')
    mail(key,wf,m,after,'The look of the email','applicant.js',kind=kind,body=o(W,'content'),subject=o(W,'subject'),job=v(A,'Applicants','Job name'),company=v(A,'Applicants','Company name'),
         place='$6b2ac36cffa867db9197b3df-6ab2102be43d174ab375482c$' if Q else '',link='$6b2ac36cffa867db9197b3df-6ab2102be43d174ab375482e$' if Q else '',        # read from the interview that was made: the fields of the window are empty again by then
         when=o(Q,'when') if Q else '',start=o(Q,'start') if Q else '',end=o(Q,'end') if Q else '',**f)
# an interview that was moved (26 Dec 2026, evening): the words step writes its own sentences, with {ask} where the shared question goes
W,A,CO,Q='6b2fb551becccd95cf01df84','6b2fb545e4b29d3f7d28cd09','6b2fb549e4b29d3f7d28cdf6','6b2fb516becccd95cf01d2d5'; f=firm(CO); f['anycompany']=f.pop('company')
mail('moved','6b2fb511becccd95cf01d1e8','6b2fb5adfde3866cd815bb72','6b2fb559fde3866cd815b56a','The look of the email','applicant.js',kind='interview',body=o(W,'content'),subject=o(W,'subject'),job=v(A,'Applicants','Job name'),company=v(A,'Applicants','Company name'),
     place=o(Q,'place'),link=o(Q,'link'),when=o(Q,'when'),start=o(Q,'start'),end=o(Q,'end'),**f)
M['moved']['ask']=True
Q='6ab0aac1789584ded3230fe1'       # live since 26 Dec, 16:05 (apply_quotation.py); here only its code is kept up to date
M['quotation']=dict(wf=Q,mail='6ab0ababa2c872a5c12c567c',step='The look of the quotation email',own='quotation.js',kind='quotation')
M['order']=dict(wf=Q,mail='6ab2619194093ab76bd9e09e',step='The look of the order email',own='quotation.js',kind='order')
def code(m):
    own=open(f'{U}/mail/{m["own"]}',encoding='utf8').read()
    if m.get('kind'): own=own.replace("text(input.kind) === 'order'","'"+m['kind']+"' === 'order'")
    if m.get('ask'):
        x='words = text(input.body)'; assert own.count(x)==1; own=own.replace(x,x+".replace('{ask}', ASK)")
    return open(f'{U}/mail/design.js',encoding='utf8').read()+'\n'+own
if __name__=='__main__':
    for k,m in M.items():
        used=set(re.findall(r'\binput\.(\w+)',code(m)[code(m).index('// THIS EMAIL'):]))-{'phone','address'}; have=set(m.get('inputs') or used)
        if used!=have: print(k,'read but not given:',sorted(used-have),'given but not read:',sorted(have-used))
    json.dump(M,open(f'{U}/mail/mails.json','w'),indent=1); print(len(M),'mails; longest code',max(len(code(m)) for m in M.values()))
