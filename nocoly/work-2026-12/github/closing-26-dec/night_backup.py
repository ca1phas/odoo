"""the copies of the settings made since the backup branch was filled: masked, looked through, packed, with their lines for INDEX.tsv.   python3 night_backup.py"""
import sys,json,os,re,collections,subprocess,tarfile,io,shutil
S='/tmp/claude-0/s/904649822862/scratchpad/'; sys.path.insert(0,S+'pr2'); import mask_backup as M
M.OUT=S+'pr3/night/'; shutil.rmtree(M.OUT,ignore_errors=True); B=S+'uat/fixes/backup/'
idx=subprocess.run(['git','-C','/home/user/odoo','show','FETCH_HEAD:INDEX.tsv'],capture_output=True,text=True).stdout; have={l.split('\t')[-1].strip() for l in idx.split('\n') if l}; have|={os.path.basename(h) for h in have}
new=[f for f in sorted(os.listdir(B)) if os.path.isfile(B+f) and f not in have]; rec=[f for f in new if M.RECORDS.search(f)]; new=[f for f in new if f not in rec]; print(len(new),'new copies; left out as records',rec)
CH=[json.loads(l) for l in open(S+'uat/fixes/changes.jsonl',encoding='utf-8')]; by={x['backup']:x for x in CH if x.get('backup')}; pub=collections.defaultdict(list); [pub[x['id']].append(x) for x in CH if x.get('id')]
W={x['id']:x['name'] for x in json.load(open(S+'dates/wf_now.json'))} if os.path.exists(S+'dates/wf_now.json') else {}; menu={x['id']:x['name'] for x in json.load(open(S+'deck/plugin/snap/menu.json'))}
T=collections.Counter(); wh=collections.defaultdict(set); lines=[]; tot=0
for f in new:
    n,z,c=M.one((B+f,M.OUT+f)); tot+=z; T.update(c); [wh[k].add(f) for k in c if c[k]]
    i=f.split('.')[0]; m=re.search(r'\.(\d{2})(\d{2})(\d{2})(\d{2})\.json$',f); t=f'12-{m[1]} {m[2]}:{m[3]}' if m else ''; x=by.get(f); kind='workflow' if i in W else 'worksheet'; name=W.get(i) or menu.get(i) or (x or {}).get('name') or ''
    if not x and m:   # a workflow: the change published after this copy, within the hour and before the next copy
        key=f'12-{m[1]} {m[2]}:{m[3]}:{m[4]}'; later=[y for y in pub.get(i,[]) if y['at']>=key]; x=later[0] if later else None
    lines.append('\t'.join([t,'night-of-25-december',name,(x or {}).get('finding',''),((x or {}).get('what') or '')[:160].replace('\t',' ').replace('\n',' '),f]))
print(tot//1048576,'MB'); 
for k,v in T.most_common(40):
    if v: print(k,v,sorted(wh[k])[:2])
open(S+'pr3/night_index.tsv','w',encoding='utf-8').write('\n'.join(lines)+'\n')
