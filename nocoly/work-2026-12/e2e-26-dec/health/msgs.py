#!/usr/bin/env python3
"""Every message to a person (types 5, 10, 11, 17, 27) with field names instead of ids (read only, from the dump).   msgs.py [module,module] [--others]     --others = only those that go to somebody else than the one who pressed or started it"""
import sys,json,collections,re; R='/tmp/claude-0/s/540252497051/scratchpad/uft'; sys.path.insert(0,R+'/health'); import st,lost2; from lost2 import *
def who(o,x):
    r=[]
    for k in('accounts','ccAccounts'):
        for a in x.get(k) or []:
            n=(a.get('roleName') or '') ; e=a.get('entityName') or ''
            r.append(('cc ' if k[0]=='c' else '')+('PRESSER' if n=='Initiator' else (e[:20]+' › '+n)))
    return ', '.join(dict.fromkeys(r))
if __name__=='__main__':
    world(); mods=sys.argv[1].split(',') if len(sys.argv)>1 and not sys.argv[1].startswith('--') else None; G=collections.OrderedDict(); C=collections.Counter()
    for o in sorted(ALL.values(),key=lambda o:(MOD(o.id),o.name)):
        if not ON(o.id): continue
        for i,_ in o.O:
            t=o.N[i].get('typeId')
            if t not in (5,10,11,17,27): continue
            x=o.D[i]; C[(MOD(o.id),t)]+=1; body=' ## '.join(str(x.get(k)) for k in('title','sendContent','content') if x.get(k))
            if t==11: body=' ## '.join(st.fld(f,o.N) for f in x.get('fields') or [])
            body=re.sub(r'\s+',' ',st.rd(body,o.N)); w=who(o,x); only=w in('PRESSER','')
            if mods and MOD(o.id) not in mods: continue
            if '--others' in sys.argv and only: continue
            G.setdefault((MOD(o.id),o.id[-5:],o.name[:40]),[]).append((t,w,body,str(o.N[i].get('name'))[:24]))
    print(dict(collections.Counter({t:sum(n for (m,a),n in C.items() if a==t) for t in(5,10,11,17,27)})),'steps')
    for k,v in G.items():
        seen=set()
        for t,w,b,n in v:
            kb=re.sub(r'[^a-z]','',b.lower().split('##')[-1])[:80]
            if (kb,w) in seen: continue
            seen.add((kb,w)); print(k[1],k[2],'t%d'%t,'['+w[:60]+']',b[:int(__import__('os').environ.get('CUT','330'))])
