from projectr_try import *
import io,contextlib
L_O,L_G,L_P,L_T='6ab0c740e43d174ab37535b1','6b2b40e03c113f177060736a','6b2b296c60452c88e5560576','6b2b297260452c88e5560595'
r=json.load(open('state/E2E-PRJ-05.json'))['runs']; P2=r[str(max(map(int,r)))]['p2']
def variant(name,make):
    b=io.StringIO()
    with contextlib.redirect_stdout(b):
        f=Flow(SUBP,'E2E-PRJ-B5',lane='projectr'); f.set('What its orders have still to invoice',dict(filters=make(f))); f.publish(['What its orders have still to invoice'],'trying: '+name)
    for p in (P,P2):
        b=io.StringIO()
        with contextlib.redirect_stdout(b): go(p)
        say(name,'|',b.getvalue().strip().split('\n')[-1])
V={'orders only':lambda f: groups([cond('Order Lines',L_O,33,val(f,'Its orders'))]),
   'orders and no project':lambda f: groups([cond('Order Lines',L_O,33,val(f,'Its orders')),cond('Order Lines',L_G,32)]),
   'orders or project':lambda f: groups([cond('Order Lines',L_O,33,val(f,'Its orders'))],[cond('Order Lines',L_G,33,val(f,'The project'))])}
if __name__=='__main__':
    for k in sys.argv[1:]: variant(k,V[k])
