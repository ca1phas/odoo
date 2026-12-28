"""E2E-PRJ-B5: an order that only a task of a project names starts the adding up of that project too"""
from projectr_b5_sub4 import *
P_SOS,P_SO,P_T='6b2b0dc13c113f17705fb42e','6b2b404e3c113f1770606fef','6b201cbbe65be97d24838927'; O_INV='6ab2cbf2e43d174ab3cd77aa'; L2='Tasks that name it'
def per_order(w,after=None,event=False):
    f=Flow(w,'E2E-PRJ-B5',lane='projectr'); st=next(i for i,n in f.nodes.items() if n['type']==START); o=val(f,st)
    l=tasks(f,after or st,L2,[cond('Tasks',T_O,33,o)])
    f.set('Its projects',dict(filters=groups([cond('Projects',P_SOS,33,o)],[cond('Projects',P_SO,33,o)],[cond('Projects',P_T,33,val(f,l))])))
    may=[S0,L2,'Its projects']
    if event: f.set(st,lambda d: d['operateCondition'].append([cond('Orders',O_T,31,node=f.nodes[st])])); may.append(f.nodes[st]['name'])
    say([r['name'] for r in f.rows]); f.publish(may,'a project of which only a task names the order adds up too')
def invoice():
    f=Flow('6b2b7e42fde3866cd8086c1a','E2E-PRJ-B5',lane='projectr'); N=('The orders it bills','The orders of the invoice it credits')
    for n in N:
        inv=next(c for g in f.d(n)['filters'] for a in g['conditions'] for c in a if c['filedId']==O_INV)
        f.set(n,dict(filters=groups(*[[copy.deepcopy(inv),cond('Orders',x,31)] for x in (O_P,O_PS,O_T)])))
    f.publish(list(N),'the orders that only a task names count too')
if __name__=='__main__':
    a=sys.argv[1:]
    if 'sub1' in a: per_order('6b2b7e48fde3866cd808ac16')
    if 'sub2' in a: per_order('6b2b89b3becccd95cf2b9973')
    if 'event' in a: per_order('6b2b7e2bfde3866cd807f8ce','Wait until the order has added up',True)
    if 'invoice' in a: invoice()
