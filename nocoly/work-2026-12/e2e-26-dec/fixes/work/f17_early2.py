"""own invoice with many lines -> Credit Note -> Confirm the credit note while its lines are still being made"""
import sys; sys.argv=['x','Invoices','1']; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work')
from f17_race import *
from hap_cli.core import workflow as wfm
SRC='75d597c5-c852-4ff8-b361-f907c920a003'; NL=40
r=s.api_call('Worksheet','GetWorksheetBtns',{'worksheetId':D,'appId':APP,'viewId':'','rowId':''}); B={b['name']:b['btnId'] for b in (r if isinstance(r,list) else r.get('data') or []) if isinstance(b,dict)}
say({k:v for k,v in B.items() if k in('Confirm','Credit Note')})
src=one(D,SRC); link=lambda c: json.dumps([{'sid':json.loads(src[c['controlId']])[0]['sid']}]); P=bd['Customer / Vendor']; J=bd['Journal']
doc=add(D,[(P,link(P)),(J,link(J)),(bd['Type'],key(bd['Type'],'Customer Invoice')),(bd['Status'],key(bd['Status'],'Draft')),(bd['Customer Reference'],'TEST 26DEC F17 early confirm')]); time.sleep(3)
with cf.ThreadPoolExecutor(10) as ex: list(ex.map(lambda i: add(L,[(back,json.dumps([{'sid':doc}])),(bl['Label'],f'E{i:02d}'),(bl['Quantity'],'1'),(bl['Unit Price'],str(10+i)),(bl['Display Type'],key(bl['Display Type'],'Product')),(bl['Sequence'],str(i))]),range(1,NL+1)))
a,w=settle(doc,NL,60); say('invoice',a); time.sleep(8)
def press(name,row): 
    return wfm.start_process(s,D,B[name],sources=[row])
press('Confirm',doc); st=lambda i: val(bd['Status'],one(D,i).get(bd['Status']['controlId']))
for _ in range(40):
    if st(doc)=='Posted': break
    time.sleep(1.5)
say('invoice',st(doc),state(doc)['tot'],'journal',val(J,src[J['controlId']])); time.sleep(5)
t0=time.time(); press('Credit Note',doc); rev=bd['Reversal of']; cn=None; at=lambda: f'{time.time()-t0:.1f}s'
F1=[{'controlId':rev['controlId'],'dataType':29,'spliceType':1,'filterType':24,'dynamicSource':[],'values':[doc]}]
while time.time()-t0<60 and not cn:
    q=[x['rowid'] for x in rows(D,F1,20) if doc in str(x.get(rev['controlId']))]; cn=q[0] if q else None
    if not cn: time.sleep(.4)
say(at(),'credit note',cn); pressed=False
while time.time()-t0<60:
    v=state(cn)
    if 0<v['n']<NL: break
    if v['n']>=NL: say(at(),'complete before a press was possible'); break
    time.sleep(.3)
say(at(),'lines when Confirm is pressed',v['n'],'total',v['tot']); press('Confirm',cn)
MK='6b30d5d260452c88e55b1fc9'; busy=lambda i: one(D,i).get(MK); why=lambda i: str(one(D,i).get(cid(D,'Why it was not confirmed')) or '')[:120]
def items(i):
    it=rel(D,i,'Items') or []; ji=next(c for c in ctr(D) if c['controlName']=='Items')['dataSource']; cr=next(c for c in ctr(ji) if c['controlName']=='Credit')['controlId']; return len(it),round(sum(float(x.get(cr) or 0) for x in it),2)
say('mark at the press',busy(cn)); 
for i in range(10):
    time.sleep(3); v=state(cn)
    if why(cn): break
say(at(),st(cn),'why:',why(cn))
for i in range(30):
    v=state(cn)
    if v['n']==NL and v['tot']==v['sum'] and not busy(cn): break
    time.sleep(2)
say(at(),'complete',v['n'],v['tot'],'mark',repr(busy(cn))); press('Confirm',cn)
for i in range(25):
    time.sleep(2)
    if st(cn)=='Posted': break
time.sleep(12); say(at(),st(cn),'why:',repr(why(cn)),'items',items(cn),show(D,cn,['Number','Total','Amount Due']),show(D,doc,['Amount Due']))
# with a new draft: the credit note is confirmed by the workflow itself
doc2=add(D,[(P,link(P)),(J,link(J)),(bd['Type'],key(bd['Type'],'Customer Invoice')),(bd['Status'],key(bd['Status'],'Draft')),(bd['Customer Reference'],'TEST 26DEC F17 early confirm 2')]); time.sleep(3)
with cf.ThreadPoolExecutor(10) as ex: list(ex.map(lambda i: add(L,[(back,json.dumps([{'sid':doc2}])),(bl['Label'],f'G{i:02d}'),(bl['Quantity'],'1'),(bl['Unit Price'],str(10+i)),(bl['Display Type'],key(bl['Display Type'],'Product')),(bl['Sequence'],str(i))]),range(1,13)))
a,w=settle(doc2,12,40); say('second invoice',a); press('Confirm',doc2)
for _ in range(30):
    if st(doc2)=='Posted': break
    time.sleep(1.5)
time.sleep(4); upd(D,doc2,[(bd['Make a new draft to correct'],'1')]); t0=time.time(); press('Credit Note',doc2)
for _ in range(30):
    time.sleep(2.5); q=[x['rowid'] for x in rows(D,[dict(F1[0],values=[doc2])],20) if doc2 in str(x.get(rev['controlId']))]
    if q and st(q[0])=='Posted' and time.time()-t0>45: break
say(at(),[(st(i),state(i)['n'],state(i)['tot'],'items',items(i),'mark',repr(busy(i)),'why',why(i)) for i in q])
new=[x for x in rows(D,[{'controlId':bd['Customer Reference']['controlId'],'dataType':2,'spliceType':1,'filterType':2,'values':['TEST 26DEC F17 early confirm 2'],'value':'TEST 26DEC F17 early confirm 2'}],20)]
say('same reference:',[(st(x['rowid']),state(x['rowid'])['n'],state(x['rowid'])['tot'],'mark',repr(busy(x['rowid']))) for x in new])
