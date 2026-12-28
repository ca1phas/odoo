import sys,json; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
U='/tmp/claude-0/s/540252497051/scratchpad/uft'; wf='6ab0aac1789584ded3230fe1'
menu={x['name']:x['id'] for x in json.load(open(f'{U}/snap/menu.json')) if x['type']==0}
def ids(ws): return {c['controlName']:c['controlId'] for c in json.load(open(f'{U}/snap/ws/{menu[ws]}.json'))['info']['template']['controls'] if c['type'] not in(22,52)}
CO,OR=ids('Companies'),ids('Orders'); T,CP,AM='6ab0aac1789584ded3230fe2','6b2a882bffa867db9165783f','6ab26180789584ded34156fb'
lib=open(f'{U}/mail/design.js').read()+'\n'; own=open(f'{U}/mail/quotation.js').read()
v=lambda n,c:f'${n}-{c}$'
def inputs(): return [dict(name=n,value=x,type=None,nodeId='') for n,x in (('body',v(AM,'body')),('signature',v(AM,'signature')),('view',v(AM,'view')),('amount',v(AM,'amount')),('number',v(T,OR['Number'])),('reference',v(T,OR['Customer Reference'])),('expiration',v(T,OR['Expiration'])),('delivery',v(T,OR['Delivery Date'])),('company',v(CP,'6b2a82febb0a1fd6d9c21dac')),('company_email',v(CP,'6b2a8815bb0a1fd6d9c21ee7')))]          # the same two fields that the step Sender reads
sample=dict(body='Hello,\n\nYour quotation S01028 amounting in RM 1,080.00 is ready for review.',signature='--\nTravis',view='',amount='RM 1,080.00',number='S01028',company='NOCOLY SDN. BHD.')
f=Flow(wf,'MAIL-DESIGN',lane='mail')
try:
    for kind,after,name,mail in (('quotation','All the files to send','The look of the quotation email','Email quotation'),('order','All the files to send of the order','The look of the order email','Email order confirmation')):
        code=lib+own.replace("text(input.kind) === 'order'","'"+kind+"' === 'order'")
        nid=f.add(after,CODE,name,dict(actionId='102',code=code,inputDatas=inputs()),action='102')
        f.results(name,sample)
        def ch(d,nid=nid):
            for x in d['fields']:
                if x['fieldId']=='content': x['fieldValue']=f'${nid}-html$'; x['isRichText']=True
        f.set(mail,ch)
    print(json.dumps(f.diff(quiet=True),ensure_ascii=False)[:1500])
    if '--publish' in sys.argv: f.publish(['The look of the quotation email','Email quotation','The look of the order email','Email order confirmation'],'The quotation and the order confirmation go out as designed emails: heading, key facts, button, signature, footer (Travis, 26 Dec 2026)'); print('live')
    else: f.drop(); print('tried only, thrown away')
except BaseException as e:
    print('STOPPED',repr(e)[:900])
    try: f.drop()
    except Exception as x: print('drop:',repr(x)[:200])
    sys.exit(1)
