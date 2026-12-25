"""Everything made in this session that is not on GitHub yet -> nocoly/work-2026-12/   collect.py scan | copy
   Left out: other people's programs (HAP's own bundles, hap-cli), built files, copies of the app's data and backups, pictures, browser profiles."""
import os,re,sys,shutil,collections,hashlib
S='/tmp/claude-0/s/904649822862/scratchpad/'; C=S+'pr2/clone/'; OUT=C+'nocoly/work-2026-12/'
SKIPD={'node_modules','.git','__pycache__','dist','shots','_dist_before','web','m3src','snap','backup','backups','locks','run','odoo_replication','.lib','site','site_artifact','fonts','clone','out','out44','dev','prof','profiles','service_worker'}
KEEP={'.py','.js','.mjs','.cjs','.sh','.md','.css','.html','.jsx'}
NOTMINE=re.compile(r'(common\.[0-9a-f]{8}\.js|worksheet\.[0-9a-f]{8}\.js|index-[0-9a-f]{20,}|bundle|\.out\.js$|flow_node\.before_guard|^till_(live|\d+|morning)|_till_live|till_custom_js|custom_js|^live_|book_live|^index\.js$)')
def files():
    seen={}
    for d,ds,fs in os.walk(S):
        r=os.path.relpath(d,S); ds[:]=sorted(x for x in ds if x not in SKIPD and not x.startswith('chrome') and not x.startswith('prof'))
        for f in sorted(fs):
            p=os.path.join(d,f); e=os.path.splitext(f)[1].lower()
            if e not in KEEP and not (f=='e' and r=='uat'): continue
            if NOTMINE.search(f) and not (f=='index.js' and '/src' in '/'+r): continue
            if re.search(r'\.[0-9a-f]{8}\.js$|^runtime\.js$|^POSTerminal\.v|widget\.js$',f): continue
            if r.startswith(('deck/tmp-wb/next','deck/tmp-e2/before','plugin_work/_t/oldreg','plugin_work/_t/harness/src')): continue
            if r.startswith(('plugin_work/register','plugin_src','plugwork/src_before','plugin_work/_src_before','deck/plugin','deck/wa','deck/wb','deck/wc','deck/wp','plugin_who','pr2/out')): continue      # sources that are on GitHub in their final state, and older copies of them
            n=os.path.getsize(p)
            if n==0 or n>(600000 if r=='uat/sheets' else 120000): continue
            if r=='pr2' and e=='.md' and not f.startswith('body'): continue
            if r=='sp' or (r=='.' and f=='uft_live.md'): continue      # sp/: the three scripts that fetched the OneDrive folder hold its link
            h=hashlib.sha1(open(p,'rb').read()).hexdigest()
            if h in seen: continue
            seen[h]=p; yield os.path.relpath(p,S),n
PAT={'mail':r'[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+\.[A-Za-z]{2,}[A-Za-z.]*','key':r'(?:Bearer\s+[A-Za-z0-9._-]{16,}|pat_[A-Za-z0-9]{10,}|ghp_\w{20,}|sk-[A-Za-z0-9-]{16,}|eyJ[A-Za-z0-9_-]{20,}|AKIA[0-9A-Z]{12,})','secret':r'(?i)(?:password|passwd|secret|client_secret|api[_-]?key|appkey|sign)["\']?\s*[:=]\s*["\'][^"\']{6,}["\']','phone':r'(?<![\d./-])(?:\+?6?0\s?1\d[\s-]?\d{3,4}[\s-]?\d{4})(?!\d)','ic':r'(?<!\d)\d{6}-\d{2}-\d{4}(?!\d)','cookie':r'(?i)(?:md_pss_id|set-cookie|cookie)\s*[:=]\s*["\']?[A-Za-z0-9]{12,}'}
TOP={'uat':'user-flow-test','deck':'operation-deck','nav':'menu-and-roles','roleplan':'role-plan-page','report':'test-result-page','dates':'dates','pr2':'github','plugin_work':'point-of-sale-plug-in','plugwork':'point-of-sale-plug-in/first-round','poswork':'point-of-sale-till','fin':'finance','finb':'finance/second-round','finrel3':'finance/third-round','finrc':'finance/checks','service':'service','sp':'single','mdye_docs':'single','.':'single'}
SAY=[('He had the list','They had the list'),("one employee's dashboard = his balances","one employee's dashboard = the balances of that person"),('field not read-only for him','field not read-only for that user'),('What he may not see','What the user may not see'),('whose worksheets he cannot open','whose worksheets the user cannot open'),('Asks for the customer and shows what he owes','Asks for the customer and shows what the customer owes'),('Kept the customer and his price list','Kept the customer and the price list')]
def target(p):
    a,_,b=p.partition('/'); return (TOP[a]+'/'+b) if b else TOP['.']+'/'+a
def copy():
    n=0
    for p,_ in list(files())+[('plugin_work/src/'+os.path.relpath(os.path.join(d,f),S+'plugin_work/src'),0) for d,_,fs in os.walk(S+'plugin_work/src') for f in fs]+[('report/left_zh.json',0)]:
        q=OUT+target(p); os.makedirs(os.path.dirname(q),exist_ok=True); b=open(S+p,'rb').read()
        if p.endswith('.md'):
            x=b.decode('utf-8'); [x:=x.replace(u,v) for u,v in SAY]; b=x.encode('utf-8')
        b=re.sub(rb'https://[A-Za-z0-9.-]*(?:sharepoint\.com|1drv\.ms)[^\'"\s)>]*',b'<the OneDrive link is not public>',b)
        open(q,'wb').write(b); n+=1
    return n
if __name__=='__main__':
    if sys.argv[1]=='copy': print('copied',copy()); raise SystemExit
    L=list(files()); T=collections.defaultdict(lambda:[0,0])
    for p,n in L: k='/'.join(p.split('/')[:2]) if p.count('/')>1 else (p.split('/')[0] if '/' in p else '.'); T[k][0]+=1; T[k][1]+=n
    print('files',len(L),sum(n for _,n in L)//1024,'KB'); print(' | '.join(f'{k} {a} ({b//1024})' for k,(a,b) in sorted(T.items(),key=lambda x:-x[1][1])))
    H=collections.defaultdict(collections.Counter)
    for p,n in L:
        t=open(S+p,encoding='utf-8',errors='replace').read()
        for k,r in PAT.items():
            for m in re.findall(r,t): H[k][(m if k!='secret' and k!='key' and k!='cookie' else m[:18]+'…')]+=1
    for k,c in H.items(): print('\n##',k,len(c)); print([x for x in c.most_common(60)])
