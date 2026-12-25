import re, sys, collections
sys.argv=['x']
import build_report as b
D=b.load(); zh=b.Chinese(); n=0; c=collections.Counter(); where={}
skip=set('Odoo I The A An In On At If No It Its Only Nothing And But Or Travis Teh Li Wei Casimir'.split())
for m,i,k,en in b.texts(D):
    z=zh.get(i,k,en)
    if z is None: continue
    n+=1
    # capitalised words that do not begin a sentence, joined with their neighbours
    for t in re.finditer(r"(?<![.!?:;] )(?<!^)(?<!\. )\b([A-Z][\w&/-]*(?:(?: (?:of|to|and|on|by|in|for|a|the|&))* [A-Z][\w&/-]*)*)",en):
        w=t.group(1)
        if w in skip or w in z: continue
        if re.sub(r'\W','',w).lower() in re.sub(r'\W','',z).lower(): continue
        c[w]+=1; where.setdefault(w,[]).append(f'{i}.{k}')
print('checked',n,'texts')
for w,x in sorted(c.items(),key=lambda x:-x[1]): print(x,w,where[w][:5])
