"""What is in the copies of the settings: which keys hold people, contact data, addresses, secrets. Prints kinds and counts, never a value of a secret."""
import json,os,re,collections,sys,glob
S='/tmp/claude-0/s/904649822862/scratchpad/'; 
SEC=re.compile(r'secret|passw|token|appkey|app_key|apikey|api_key|privatekey|private_key|authorization|signature|sign$|credential|smtp|accesskey|access_key|cookie',re.I)
PER=re.compile(r'email|mobile|phone|avatar|fullname|full_name|^name$|username|address|birth|idcard|account$|contact',re.I)
K=collections.Counter(); P=collections.Counter(); V=collections.Counter(); H=collections.Counter(); bad=[]; mails=collections.Counter(); phones=collections.Counter(); names=collections.Counter(); size=0
def walk(o,k=''):
    if isinstance(o,dict):
        if o.get('accountId') and (o.get('fullname') or o.get('fullName')): names[str(o.get('fullname') or o.get('fullName'))]+=1
        for a,b in o.items(): walk(b,a)
    elif isinstance(o,list):
        for b in o: walk(b,k)
    elif isinstance(o,str) and o:
        if SEC.search(k): K[k]+=1; V[(k,len(o))]+=1
        if re.search(r'email|mobile|phone|avatar',k,re.I): P[k]+=1
        if len(o)<200000:
            if o[:1] in '[{' and len(o)>2:
                try: walk(json.loads(o),k); return
                except ValueError: pass
            for m in re.findall(r'[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+\.[A-Za-z.]{2,}',o): mails[m]+=1
            for m in re.findall(r'(?<![\d.-])\+?6?01\d[- ]?\d{3,4}[- ]?\d{4}(?!\d)',o): phones[m]+=1
            for m in re.findall(r'https?://([A-Za-z0-9.-]+)(/[^\s"\'<>)]*)?',o): H[m[0]]+=1
def one(p):
    for c in (K,P,V,H,mails,phones,names): c.clear()
    t=open(p,encoding='utf-8',errors='replace').read(); ok=True
    try: walk(json.loads(t))
    except ValueError: ok=False
    return os.path.basename(p),ok,len(t),[collections.Counter(c) for c in (K,P,V,H,mails,phones,names)]
if __name__=='__main__':
    import multiprocessing as mp
    F=[f for d in (S+'uat/fixes/backup',) for r,_,fs in os.walk(d) for f in (os.path.join(r,x) for x in fs)]+sorted(glob.glob(S+'nav/live-*.json'))+[S+'nav/ceo_now.json']; T=[collections.Counter() for _ in range(7)]
    with mp.Pool(4) as ex:
        for b,ok,n,cs in ex.imap_unordered(one,F,chunksize=6):
            size+=n; bad+= [] if ok else [b]; [a.update(c) for a,c in zip(T,cs)]
    K,P,V,H,mails,phones,names=T
    print('files',len(F),size//1048576,'MB; not JSON',len(bad),bad[:12])
    print('\nkeys that sound like a secret (key, how often; lengths only):'); print([(k,n,sorted({l for (a,l) in V if a==k})[:8]) for k,n in K.most_common(40)])
    print('\npersonal keys:',P.most_common(30)); print('\npeople:',names.most_common(30)); print('\nmails',len(mails),[(re.sub(r'^(.).*@',r'\1…@',m),n) for m,n in mails.most_common(40)]); print('\nphones',len(phones),[p[:5]+'…' for p in list(phones)[:20]]); print('\nhosts',H.most_common(40))
