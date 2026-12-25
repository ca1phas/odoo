import json,re,sys,hashlib
L=json.load(open('codes.json')); 
def key(x): return hashlib.sha1((re.sub(r'\s+',' ',x['code'])+'|'.join(sorted(h[0]+h[1] for h in x['hit']))).encode()).hexdigest()[:6]
D={}; [D.setdefault(key(x),x) for x in L]
k=sys.argv[1]; names=sys.argv[2].split(','); w=int(sys.argv[3]) if len(sys.argv)>3 else 150; c=D[k]['code']; print('###',k,D[k]['flow'],'/',D[k]['name'],len(c),'characters; inputs',[(a,b) for a,b in D[k]['ins'] if a in [h[0] for h in D[k]['hit']]][:6])
for n in names:
    last=-1000
    for m in re.finditer(n,c):
        if m.start()-last<w: continue
        last=m.start(); print(f'  {n}: …'+re.sub(r'\s+',' ',c[max(0,m.start()-w):m.end()+w])+'…')
