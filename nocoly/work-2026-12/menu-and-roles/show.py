import sys,collections
from matrix import *
import nav
S=nav.live()
def walk(l,path=()):
    for x in l:
        yield path+(x['name'],),x
        yield from walk(x.get('childSections') or [],path+(x['name'],))
ORDER=[(p[0],w['workSheetId']) for p,x in walk(S) for w in (x.get('workSheetInfo') or []) if w['type']==0 and w['workSheetId'] in W]
want=sys.argv[1].split('|')
for sec,i in ORDER:
    if sec not in want: continue
    w=W[i]; fl=[]
    if not w['switches'].get('10',True): fl.append('NEW OFF')
    if not w['switches'].get('39',True): fl.append('DEL OFF')
    by=collections.OrderedDict()
    for n in M: by.setdefault(code(C[n][i]),[]).append(AB[n]+('*' if C[n][i] and C[n][i]['vo']<C[n][i]['vt'] else ''))
    print(f"## {w['name']} [{ALIAS.get(w['alias'],w['alias'])}] {' '.join(fl)}\n   "+' | '.join(f"{k}: {' '.join(v)}" for k,v in by.items() if k!='·'))
    less=[];more=[]
    for n in M:
        o=O[n][i]; c=C[n][i]
        if not o: continue
        l=[bool(c),bool(c and c['e']),bool(c and c['a']),bool(c and c['d'])]; L='VEAD'
        a=''.join(L[k] for k in range(4) if o['own'][k] and not l[k]); b=''.join(L[k] for k in range(4) if l[k] and not o['full'][k])
        if a: less.append(AB[n]+':'+a)
        if b: more.append(AB[n]+':'+b)
    if less: print('   Odoo gives more:',' '.join(less))
    if more: print('   app gives more :',' '.join(more))
