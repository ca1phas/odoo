import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat'); sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/finrel3')
from fixlib import *; from fixlib import _fn,_wf
import fixlib; from b8code import new
P=Flow('6ac47926a7d6780599905412','FIN-B8','finance',quiet=0); lst=P.d('The documents to match'); sub=P.d('Match each with the payment'); P.drop()
f=Flow('6b2ac40cf628c04aa3d1ba51','FIN-B8','finance')
try:
    cs=json.loads(json.dumps(f.d('6b2ac4b4f628c04aa3d28b8d')['conditions'][0][0]))
    f.set('Which payments to make',lambda d:d.update(code=new(d['code'])))
    doc=lambda i,t,n:json.dumps(dict(id=i,type=t,no=n,ref='',partner='P',holder='P',acc='A',cur='MYR',curkey='',bank='',amount='50.00' if 'Note' in t else '300.00',early='0',part='0',dec=2))
    for t in range(4):
        r=f.results('Which payments to make',dict(mode='plan',chosen='103',date='2026-12-25',group='Each customer or vendor',journal='J',jname='Bank',lid='["m1","m2"]',lname='["M","M"]',ltype='["Inbound","Outbound"]',work=json.dumps([doc('a','Customer Invoice','N1'),doc('b','Customer Credit Note','N2')]+[doc('x%d'%i,'Customer Invoice','M%d'%i).replace('"holder": "P"','"holder": "H%d"'%i) for i in range(101)]),prefix='P/2026/'))
        if [x for x in r['data']['controls'] if x['controlId']=='pcount'][0]['value']=='1': break
        time.sleep(2)
    else: raise Stop('test data did not reach the code')
    print([(c['controlId'],c['type'],str(c['value'])[:80]) for c in r['data']['controls'] if not c['controlId'].startswith('sub')][:12])
    code=f.id('Which payments to make')
    b=f.add('Empty the form on them',BRANCH,'Are there credit notes to use first?',extra={'gatewayType':2})
    p=[i for i in f.added if f.nodes[i]['type']==PATH]; p=[r['id'] for r in f.rows if r['id'] in p]
    c=dict(cs,filedId='pcount',filedValue='pcount')
    f.set(p[0],lambda d:d.update(name='Yes, match them with the invoices',operateCondition=[[c]],conditions=[[c]])); f.set(p[1],lambda d:d.update(name='No credit note to use',operateCondition=[],conditions=[]))
    ws=f.wid+'_'+code
    q=f.add(p[0],MANY,'The invoices and credit notes to match',action='404',ws=ws)
    l=json.loads(json.dumps(lst)); l.update(appId=ws,selectNodeId=code); l['fields'][0].update(fieldId='pairs'); l.pop('name'); l.pop('id',None); f.set(q,l)
    u=f.add(q,SUB,'Match each invoice with its credit note',ws=ws)
    m={'appId':ws,'appType':12,'selectNodeId':q,'executeType':2,'nextExecute':True,'executeAll':False,'executeAllCount':50000,'fromTrigger':True,'fields':[],'subProcessId':'6b2e0220ffa867db91618a87'}
    f.set(u,m); kid=f.d(u).get('subProcessId'); print('KID',kid); assert kid
    KN='Invoicing Sub - Match an invoice with a credit note'
    print(json.dumps({k:f.d(u).get(k) for k in('subProcessId','subProcessName','selectNodeId','appId','executeType','nextExecute')},ensure_ascii=False)); f.show()
    if 'go' in sys.argv:
        change_log(kind='workflow',id=kid,name=KN,finding='FIN-B8',lane='finance',what='new sub-process of Register Payments',before='',after=wf_info(kid)['version'])
        f.publish(['Which payments to make','credit note','Yes, match them'],'An invoice and a credit note of one customer or vendor share one net payment: they are matched with each other first')
    else:
        r=subprocess.run(['hap','--profile','nocoly','workflow','validate',f.wid,'-a',APP],capture_output=True,text=True); print(r.stdout[-300:],r.stderr[-300:]); f.drop()
except Exception as e: print('ERR',repr(e)); f.drop()
