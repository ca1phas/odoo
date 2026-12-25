import json,re,hashlib,collections,sys
L=json.load(open('codes.json')); G=collections.OrderedDict()
for x in L:
    k=hashlib.sha1((re.sub(r'\s+',' ',x['code'])+'|'.join(sorted(h[0]+h[1] for h in x['hit']))).encode()).hexdigest()[:6]; G.setdefault(k,[]).append(x)
def rel(x):
    code=x['code']; names=[h[0] for h in x['hit']]; ls=code.split('\n') if code.count('\n')>3 else re.split(r'(?<=;)',code); out=[]; helpers=set()
    pat=re.compile('|'.join(r'(?<![\w])'+re.escape(n)+r'(?![\w])' for n in names))
    for l in ls:
        if l.strip().startswith('//'): continue
        if pat.search(l):
            m=pat.search(l); s=l.strip(); a=max(0,m.start()-60); out.append(s if len(s)<230 else '…'+l[a:a+230].strip()+'…'); helpers|=set(re.findall(r'\b([a-zA-Z_]\w*)\(',l))
    for h in helpers:
        for m in re.finditer(r'(?:const|let|var|function)\s+'+re.escape(h)+r'\b[^;]*;?',code):
            d=re.sub(r'\s+',' ',m.group(0))[:210]
            if re.search(r'slice|substr|Date|split|match|replace|test',d): out.append('    def '+d)
    return list(dict.fromkeys(out))[:9]
kind=sys.argv[1]; a,b=int(sys.argv[2]),int(sys.argv[3]); K=[(k,v) for k,v in G.items() if any(h[1]==kind for h in v[0]['hit'])]
print('distinct codes',len(G),'with',kind,len(K))
for k,v in K[a:b]:
    x=v[0]; print(f"\n[{k}] ×{len(v)} {x['flow'][:70]} / {x['name'][:50]} {'' if x['on'] else 'OFF'} | "+', '.join(f"{h[0]}:{h[1]}" for h in x['hit'])); [print('   ',l) for l in rel(x)]
