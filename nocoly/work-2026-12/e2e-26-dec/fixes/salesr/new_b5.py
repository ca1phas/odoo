"""E2E-NEW-B5: Send Receipt proposes the address that stands on the order, and the customer's only when the order has none"""
import sys; sys.path[:0]=['/tmp/claude-0/s/540252497051/scratchpad/uft']
from fixlib import *
CU='6ad9d4a68b55cec05721fdf3'; EM='6b2b5f38bb0a1fd6d9c36391'; CEM='6aa8a452f363582dd37a50d9'; BTN='6b2b5f4abb0a1fd6d9c3639d'
L1="Customer's email (Service)"; F1='Address for the receipt (Service)'
fx=lambda a: json.dumps({"type":"mdfunction","expression":a,"status":1})
w=Sheet('POS Orders','E2E-NEW-B5','salesr')
def has(n): return next((c for c in w.controls if c['controlName']==n),None)
def add(d,what):
    if has(d['controlName']): return
    try: w.add([d],what)
    except Stop as e: say('read back late:',str(e)[:60])
    for _ in range(8):
        if has(d['controlName']): return
        time.sleep(3); w.load()
    raise Stop('it did not come: '+d['controlName'])
def rows():
    out=[]
    for p in range(1,60):
        r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':w.id,'viewId':w.id,'appId':APP,'pageSize':200,'pageIndex':p,'status':1,'getType':1,'filterControls':[],'searchType':1,'keyWords':'','fastFilters':[],'navGroupFilters':[],'sortControls':[]}); r=r.get('data',r); d=r if isinstance(r,list) else (r.get('data') or []); out+=d
        if len(d)<200: return out
def count(t):
    R=rows(); l=has(L1); f=has(F1); g=lambda r,c: (r.get(c['controlId']) or '') if c else ''
    say(t,len(R),'orders | with customer',sum(1 for r in R if r.get(CU) not in (None,'','[]')),'| own address',sum(1 for r in R if r.get(EM)),'| look-up filled',sum(1 for r in R if g(r,l)),'| function filled',sum(1 for r in R if g(r,f)),'| function wrong',sum(1 for r in R if f and (r.get(EM) or g(r,l) or '')!=g(r,f)))
if __name__=='__main__':
    step=sys.argv[1]
    if step=='1':
        count('before')
        t=next(c for c in Sheet('Orders').controls if c['controlName']=="Customer's company key")
        base={k:v for k,v in t.items() if k not in ('controlId','sourceControl','relationControls','alias','desc','hint','encryId','deleteTime','lastEditTime','options','showControls')}
        add({**base,'controlName':L1,'dataSource':f'${CU}$','sourceControlId':CEM,'sourceControlType':5,'fieldPermission':'011','alias':'','strDefault':'00','row':9999,'col':0},"Hidden look-up: the customer's e-mail address, for the window of Send Receipt")
        for sd in ('10','00'): w.change({L1:{'strDefault':sd}},'the look-up is worked out on the old orders too'); time.sleep(3)
        time.sleep(20); count('look-up')
    if step=='2':
        t=next(c for c in Sheet('Orders').controls if c['controlName']=='Online Signature text'); l=has(L1)['controlId']
        e=f'IF(CONCAT(${EM}$,"")=="",CONCAT(${l}$,""),CONCAT(${EM}$,""))'
        d={k:copy.deepcopy(v) for k,v in t.items() if k in ('type','enumDefault','enumDefault2','dot','unit','attribute','required','unique','advancedSetting')}
        add({**d,'controlName':F1,'alias':'','fieldPermission':'011','size':6,'row':9999,'col':0,'desc':'','hint':'','dataSource':fx(e)},'Hidden: the address on the order, or else the one of the customer')
        time.sleep(10); w.change({F1:{'dataSource':fx(e.replace('CONCAT($'+EM+'$,""))','CONCAT($'+EM+'$, ""))'))}},'worked out on the old orders too'); time.sleep(25); count('function')
    if step=='c': count('now')
