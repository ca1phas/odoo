"""the same sub-process with «or» written as one block per group"""
from projectr_try import *
import io,contextlib
O_ST,O_P,O_PS,O_T='6ab0a847e54d2a34fa4e7b96','6b2b0dc13c113f17705fb42d','6b2b404e3c113f1770606ff0','6b2b297260452c88e5560597'
L_O,L_G,L_P,L_T='6ab0c740e43d174ab37535b1','6b2b40e03c113f177060736a','6b2b296c60452c88e5560576','6b2b297260452c88e5560595'
SALE=lambda: opt('df9b6145-8288-489c-b823-e572fd22a5cb','Sales Order')
T,OR,F='Its tasks that name an order line','Its orders','What its orders have still to invoice'
r=json.load(open('state/E2E-PRJ-05.json'))['runs']; P2=r[str(max(map(int,r)))]['p2']
def build():
    f=Flow(SUBP,'E2E-PRJ-B5',lane='projectr'); p,tv,ov=val(f,'The project'),val(f,T),val(f,OR); sale=lambda: cond('Orders',O_ST,1,SALE()); inn=lambda: cond('Order Lines',L_O,33,ov)
    f.set(OR,dict(filters=groups([sale(),cond('Orders',O_P,33,p)],[sale(),cond('Orders',O_PS,33,p)],[sale(),cond('Orders',O_T,33,tv)])))
    f.set(F,dict(filters=groups([inn(),cond('Order Lines',L_G,32)],[inn(),cond('Order Lines',L_G,33,p)],[inn(),cond('Order Lines',L_P,33,p)],[inn(),cond('Order Lines',L_T,33,tv)])))
    f.publish([OR,F],'the lines of all orders of the project')
def test(*ps):
    for p in ps:
        b=io.StringIO()
        with contextlib.redirect_stdout(b): go(p)
        l=b.getvalue().strip().split('\n'); say(p[:8],[x for x in l if x.startswith('run')][:1],[x.strip() for x in l if '| 4' in x],l[-1])
if __name__=='__main__': build(); test(P,P2)
