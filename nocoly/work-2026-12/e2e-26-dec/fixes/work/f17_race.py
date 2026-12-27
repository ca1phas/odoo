"""own TEST drafts only: many lines added, taken off and changed at the same moment; does the document's total end right?   python3 f17_race.py <Invoices|Orders|Purchase Orders> <documents>"""
import sys,json,time,concurrent.futures as cf; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work')
from f17 import *
M=__import__('fixlib')._menu; kind=sys.argv[1]; ND=int(sys.argv[2]); D=M[kind]['id']
SUB={'Invoices':'Lines','Orders':'Order Lines','Purchase Orders':'Order Lines'}[kind]
sub=next(c for c in ctr(D) if c['controlName']==SUB and c['type'] in (34,29)); L=sub['dataSource']; bl={c['controlName']:c for c in reversed(ctr(L))}; bd={c['controlName']:c for c in reversed(ctr(D))}
back=next(c for c in ctr(L) if c['type']==29 and c.get('dataSource')==D and (c.get('sourceControlId')==sub['controlId'] or c['controlId']==sub.get('sourceControlId')))
def add(ws,vals):
    r=s.api_call('Worksheet','AddWorksheetRow',{'worksheetId':ws,'appId':APP,'projectId':'','receiveControls':[{'controlId':c['controlId'],'type':c['type'],'value':v,'controlName':c['controlName'],'dot':c.get('dot',0)} for c,v in vals],'triggerWorkflow':True}); d=r.get('data') or r; d=d.get('data') if isinstance(d,dict) and isinstance(d.get('data'),dict) else d; return d.get('rowid')
def upd(ws,row,vals): return s.api_call('Worksheet','UpdateWorksheetRow',{'worksheetId':ws,'appId':APP,'rowId':row,'newOldControl':[{'controlId':c['controlId'],'type':c['type'],'value':v,'controlName':c['controlName'],'dot':c.get('dot',0)} for c,v in vals],'triggerWorkflow':True})
def rem(ws,ids): return s.api_call('Worksheet','DeleteWorksheetRows',{'worksheetId':ws,'appId':APP,'rowIds':ids,'viewId':'','isAll':False,'thoroughDelete':False,'triggerWorkflow':True})
key=lambda c,v: json.dumps([next(o['key'] for o in c['options'] if o['value']==v)])
F=lambda ws,f,t,v=None: s
def state(doc):
    x=one(D,doc); l=rel(D,doc,SUB) or []; n=lambda y,c: round(float(y.get(c['controlId']) or 0),2)
    return dict(tot=n(x,bd['Total']),unt=n(x,bd['Untaxed Amount']),n=len(l),sum=round(sum(n(y,bl['Total']) for y in l),2),ids=[y['rowid'] for y in l])
def settle(doc,n,secs=45):
    t0=time.time(); seen=[]
    while True:
        v=state(doc)
        if v['n']==n and v['tot']==v['sum'] and v['sum']>0: break
        if time.time()-t0>secs: break
        time.sleep(1.5)
    ok=v['n']==n and v['tot']==v['sum']; time.sleep(6); w=state(doc); ok2=w['n']==n and w['tot']==w['sum']
    return f"{'right' if ok else 'WRONG'} {time.time()-t0-6:.0f}s{'' if ok2==ok else ' then '+('right' if ok2 else 'WRONG')} tot {w['tot']} lines {w['n']}={w['sum']}",w
if __name__=='__main__':
    print(kind,'Total field type',bd['Total']['type'],bd['Total'].get('dataSource'),'| lines',L)
    partner=next(c for c in ctr(D) if c['type']==29 and c['controlName'] in ('Customer / Vendor','Customer','Vendor')); base=json.loads(one(M['Invoices']['id'],sys.argv[3])[cid(M['Invoices']['id'],'Customer / Vendor')])[0]['sid']
    def go(k):
        head=[(partner,json.dumps([{'sid':base}]))]
        if kind=='Invoices': head+=[(bd['Type'],key(bd['Type'],'Customer Invoice')),(bd['Status'],key(bd['Status'],'Draft'))]
        ref=bd.get('Customer Reference') or bd.get('Vendor Reference')
        if ref: head.append((ref,f'TEST 26DEC F17 race {k}'))
        doc=add(D,head); out=[f'doc {k} {doc}']; time.sleep(4)
        name=bl.get('Label') or bl['Description']; mk=lambda i: add(L,[(back,json.dumps([{'sid':doc}])),(name,f'R{i}'),(bl['Quantity'],'1'),(bl['Unit Price'],str(10*i))]+([(bl['Display Type'],key(bl['Display Type'],'Product'))] if 'Display Type' in bl else []))
        with cf.ThreadPoolExecutor(8) as ex: ids=list(ex.map(mk,range(1,9)))
        a,w=settle(doc,8); print(k,'8 added at once: '+a,flush=True); out.append('8 added at once: '+a)
        with cf.ThreadPoolExecutor(8) as ex: list(ex.map(lambda i: rem(L,[i]),ids[3:]))
        a,w=settle(doc,3); print(k,'5 off one by one, at once: '+a,flush=True); out.append('5 off one by one, at once: '+a)
        with cf.ThreadPoolExecutor(8) as ex: list(ex.map(lambda q: upd(L,q[1],[(bl['Unit Price'],str(100+q[0]))]),enumerate(ids[:3]))); list(ex.map(lambda q: upd(L,q[1],[(bl['Unit Price'],str(200+q[0]))]),enumerate(ids[:3])))
        a,w=settle(doc,3); print(k,'3 prices changed twice: '+a,flush=True); out.append('3 prices changed twice: '+a); return out
    with cf.ThreadPoolExecutor(ND) as ex:
        for o in ex.map(go,range(1,ND+1)): print(' | '.join(o)[:520])
