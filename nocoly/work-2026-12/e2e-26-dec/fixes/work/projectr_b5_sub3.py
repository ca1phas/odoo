"""E2E-PRJ-B5, the one place that adds up what a project has still to invoice, without lists: the lines without a project of their own of all its orders, and the lines that made this project"""
from projectr_try import *
import io,contextlib
O_ST,O_P,O_PS='6ab0a847e54d2a34fa4e7b96','6b2b0dc13c113f17705fb42d','6b2b404e3c113f1770606ff0'; L_G,L_ST='6b2b40e03c113f177060736a','6ab2cb9d805aef7032e32a68'
SALE=lambda: opt('df9b6145-8288-489c-b823-e572fd22a5cb','Sales Order')
F1,F2,F3,W='What its orders have still to invoice','What the order lines that made it have still to invoice','Both together','The project shows it'
r=json.load(open('state/E2E-PRJ-05.json'))['runs']; P2=r[str(max(map(int,r)))]['p2']
def build():
    f=Flow(SUBP,'E2E-PRJ-B5',lane='projectr'); p=val(f,'The project'); sale=lambda: cond('Orders',O_ST,1,SALE())
    f.set(F1,dict(appId=ws_id('Orders'),reportControlId='6b2fdfe7bb0a1fd6d9c77263',reportType=3,nullZero=True,execute=True,filters=groups([sale(),cond('Orders',O_P,33,p)],[sale(),cond('Orders',O_PS,33,p)])))
    st=cond('Order Lines',L_ST,1,SALE()); st.update(filedTypeId=11,sourceType=11,enumDefault=1)
    a=f.add(F1,FORMULA,F2,dict(appId=ws_id('Order Lines'),appType=1,actionId='107',reportControlId='6b2fdb4bee32e0febcf58e9e',reportType=3,nullZero=True,execute=True,filters=groups([cond('Order Lines',L_G,33,p),st])),action='107',ws=ws_id('Order Lines'))
    t=f.add(a,FORMULA,F3,dict(actionId='100',number=2,nullZero=True,execute=True,formulaValue=f"${f.id(F1)}-number_fx_id$+${a}-number_fx_id$"),action='100')
    def w(d):
        for x in d['fields']:
            if x['fieldId']=='6b2b7b60ee32e0febcf24040': x.update(nodeId=t,nodeName=F3,nodeTypeId=9,nodeActionId='100',nodeAppType=11,nodeAppId='',sureNodeId=t,fieldValueId='number_fx_id',fieldValueType='6',fieldValueName='Result')
    f.set(W,w)
    for n in ('Its orders','Its tasks that name an order line'):
        if any(x['name']==n for x in f.nodes.values()): f.remove(n,replaced=True)
    f.show(); say({k:v[:8] for k,v in f.diff(quiet=True).items()}); return f
def test(*ps):
    for p in ps:
        b=io.StringIO()
        with contextlib.redirect_stdout(b): go(p,45)
        l=b.getvalue().strip().split('\n'); say(p[:8],[x for x in l if x.startswith('run')][:1],[x.strip() for x in l if '| 4' in x],l[-1])
if __name__=='__main__':
    f=build()
    if 'publish' in sys.argv:
        f.publish([F1,F2,F3,W,'Its orders','Its tasks that name an order line'],'adds up the lines without a project of their own of all orders of the project (its Project, or linked by its Sales Order), and the lines that made this project')
