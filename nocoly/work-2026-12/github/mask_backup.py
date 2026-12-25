"""The copies of the settings of EMS before each change, for a public place: records of people left out, pictures and addresses of people emptied. Then looks for anything private in the result."""
import json,os,re,collections,shutil
import multiprocessing as mp
S='/tmp/claude-0/s/904649822862/scratchpad/'; OUT=S+'backup_public/ems-settings-2026-12-25/'
MAIL=re.compile(r'[A-Za-z0-9._%+-]+@(?![A-Za-z0-9.-]*example\.(?:com|org))(?!company\.com)[A-Za-z0-9-]+\.[A-Za-z]{2,}[A-Za-z.]*'); TEL=re.compile(r'(?<![\dA-Za-z.-])\+?6?01\d[- ]?\d{3,4}[- ]?\d{4}(?!\d)'); NUM=re.compile(r'(?<![\dA-Za-z./_-])\d{10,16}(?![\dA-Za-z_-])'); IC=re.compile(r'(?<!\d)\d{6}-\d{2}-\d{4}(?!\d)')
KEY=re.compile(r'(Bearer\s+[A-Za-z0-9._-]{12,}|Basic\s+[A-Za-z0-9+/=]{16,}|client_?secret|client_?id|x-api-key|eyJ[A-Za-z0-9_-]{16,}|pat_[A-Za-z0-9]{8,}|AKIA[0-9A-Z]{12,}|webhook/|/hooks?/|sharepoint\.com|access_token|smtp)',re.I)
RECORDS=re.compile(r'(rows|records|printed_texts)',re.I)
def mask(o):
    if isinstance(o,dict): return {a:('' if a.lower() in('avatar','avatarmiddle','avatarbig','avatarsmall') and isinstance(b,str) else mask(b)) for a,b in o.items()}
    if isinstance(o,list): return [mask(b) for b in o]
    if isinstance(o,str) and o:
        if o[:1] in '[{' and ('avatar' in o or '@' in o):
            try: return json.dumps(mask(json.loads(o)),ensure_ascii=False,separators=(',',':'))
            except ValueError: pass
        return MAIL.sub('<mail>',o) if '@' in o else o
    return o
def one(a):
    src,dst=a; t=open(src,encoding='utf-8',errors='replace').read()
    try: t=json.dumps(mask(json.loads(t)),ensure_ascii=False,separators=(',',':'))
    except ValueError: t=MAIL.sub('<mail>',t)
    os.makedirs(os.path.dirname(dst),exist_ok=True); open(dst,'w',encoding='utf-8').write(t); c=collections.Counter()
    for n,r in (('mail',MAIL),('phone',TEL),('ic',IC),('key',KEY),('number',NUM)):
        for m in r.findall(t): c[(n,m if n!='key' else m[:12])]+=1
    c[('avatar','left')]+=len(re.findall(r'avatar\\*"\s*:\s*\\*"[^"\\]',t)); return os.path.relpath(dst,OUT),len(t),c
if __name__=='__main__':
    L=[]; left=[]
    for r,_,fs in os.walk(S+'uat/fixes/backup'):
        for x in fs: (left if RECORDS.search(x) else L).append((os.path.join(r,x),OUT+os.path.relpath(os.path.join(r,x),S+'uat/fixes/backup')))
    L+=[(S+'nav/'+f,OUT+'roles-of-the-whole-app/'+f) for f in os.listdir(S+'nav') if (f.startswith('live-') and f.endswith('.json')) or f=='ceo_now.json']
    T=collections.Counter(); W=collections.defaultdict(set); n=s=0
    with mp.Pool(4) as ex:
        for f,z,c in ex.imap_unordered(one,L,chunksize=6):
            n+=1; s+=z; T.update(c); [W[k].add(f) for k in c if c[k]]
    print('files',n,s//1048576,'MB | records left out:',[os.path.basename(a) for a,_ in left])
    for k,v in T.most_common(60):
        if v: print(k,v,sorted(W[k])[:2])
