import json
from role_new import *
ID={n:i for i,n in D['sheets'].items()}; X=json.load(open('deck_modules.json')); NM=D['sheets']
def ok(n,w): i=w if w in NM else ID.get(w); return i in R[n] and sees(R[n][i]) if i else True
def refs(m):
    out=[]
    def walk(x):
        if isinstance(x,str): out.append(x)
        elif isinstance(x,list): [walk(y) for y in x]
        elif isinstance(x,dict): [walk(v) for k,v in x.items() if k not in('label','name','title','icon')]
    walk(X[m]['menus']); a=X[m]['actions']; r=[]
    for o in out:
        k=o.split('.'); 
        if len(k)==1 and k[0] in a: r.append((o,a[k[0]]))
        elif len(k)==2 and k[0] in X and k[1] in X[k[0]]['actions']: r.append((o,X[k[0]]['actions'][k[1]]))
    return list(dict((o,a) for o,a in r).items())
if __name__=='__main__':
    for m in X:
        if m=='common': continue
        rs=refs(m); h=X[m]['actions'].get(X[m]['home'],{})
        fit=[]
        for n in M:
            y=[o for o,a in rs if ok(n,a.get('ws') or '')]; home=ok(n,h.get('ws') or '')
            if rs and len(y)/len(rs)>=.5 and home: fit.append(f"{n} {len(y)}/{len(rs)}"+('' if len(y)==len(rs) else ' (not: '+', '.join(o.split('.')[-1] for o,a in rs if o not in y)[:90]+')'))
        print(f"{X[m]['name']} | home {X[m]['home']} on {NM.get(h.get('ws'),h.get('ws') or h.get('dash'))} | "+'; '.join(fit))
