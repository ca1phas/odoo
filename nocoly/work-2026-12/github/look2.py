import json,os,re,collections,sys
import multiprocessing as mp
S='/tmp/claude-0/s/904649822862/scratchpad/'; M=re.compile(r'[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+\.[A-Za-z.]{2,}'); T=re.compile(r'(?<![\d.-])\+?6?01\d[- ]?\d{3,4}[- ]?\d{4}(?!\d)')
def kind(p):
    b=os.path.basename(p); return 'roles/'+b.split('.')[0][:14] if '/roles/' in p else re.sub(r'\d{6,}','N',re.sub(r'[0-9a-f]{24}','ID',b))
def walk(o,path,out,big):
    if isinstance(o,dict):
        for a,b in o.items(): walk(b,path+'.'+(a if not re.fullmatch('[0-9a-f-]{24,36}',a) else 'ID'),out,big)
    elif isinstance(o,list):
        for b in o: walk(b,path+'[]',out,big)
    elif isinstance(o,str) and o:
        if o[:1] in '[{' and len(o)>2:
            try: walk(json.loads(o),path+'→',out,big); return
            except ValueError: pass
        for m in M.findall(o):
            if not m.endswith(('example.com','example.org','company.com')): out[('mail',path[-90:],m[:1]+'…@'+m.split('@')[1])]+=1
        for m in T.findall(o): out[('phone',path[-90:],m[:6]+'…')]+=1
        if len(o)>20 and 'www.nocoly.com' in o: big[re.sub(r'[0-9a-f-]{20,}','ID',path)[-70:]+' '+re.sub(r'[A-Za-z0-9_-]{12,}','X',o[:70])]+=1
def one(p):
    out=collections.Counter(); big=collections.Counter()
    try: walk(json.load(open(p,encoding='utf-8')),'',out,big)
    except ValueError: pass
    return kind(p),out,big
if __name__=='__main__':
    F=[os.path.join(r,x) for r,_,fs in os.walk(S+'uat/fixes/backup') for x in fs]+[S+'nav/'+f for f in os.listdir(S+'nav') if f.startswith('live-') and f.endswith('.json')]
    A=collections.defaultdict(collections.Counter); B=collections.Counter()
    with mp.Pool(4) as ex:
        for k,o,b in ex.imap_unordered(one,F,chunksize=6):
            for x,n in o.items(): A[x[:2]][(k,x[2])]+=n
            B.update(b)
    for x,c in sorted(A.items(),key=lambda z:-sum(z[1].values())): print(x,sum(c.values()),c.most_common(4))
    print('\naddresses:'); [print(n,a) for a,n in B.most_common(12)]
