"""add or replace one line of my section in fixes/REPAIRS.md, and one entry in fixes/repaired.json   (functions; the texts come from projectr_rep_*.py)"""
import json,fcntl,os,re,datetime
U='/tmp/claude-0/s/540252497051/scratchpad/uft'; HEAD='## Lane projectr, 27 December 2026, from 11:50 (double presses, roles, burndown, leave, deck, stock references, to-dos of manufacturing orders, copied vehicles, End Repair, Archive)'
now=lambda:(datetime.datetime.now(datetime.timezone.utc)+datetime.timedelta(hours=8)).strftime('%Y-%m-%d %H:%M')
def line(key,text):
    p=f'{U}/fixes/REPAIRS.md'
    with open(p,'r+',encoding='utf-8') as h:
        fcntl.flock(h,fcntl.LOCK_EX); t=h.read()
        if HEAD not in t: t=t.rstrip('\n')+f'\n\n{HEAD}\n\nScripts: `fixes/work/projectr_*`.\n\n'
        i=t.index(HEAD); j=t.find('\n## ',i+5); j=len(t) if j<0 else j; sec=t[i:j]; new=f'- **{key}** · {text}'; L=sec.rstrip('\n').split('\n'); k=[n for n,x in enumerate(L) if x.startswith(f'- **{key}**')]
        if k: L[k[0]]=new
        else: L.append(new)
        t=t[:i]+'\n'.join(L)+'\n'+t[j:]; h.seek(0); h.write(t); h.truncate()
def done(fid,repair,retest,at=None):
    p=f'{U}/fixes/repaired.json'
    with open(p,'r+',encoding='utf-8') as h:
        fcntl.flock(h,fcntl.LOCK_EX); d=json.load(h); n=len(d); d[fid]=dict(repaired=at or now(),repair=repair,retest=retest); h.seek(0); json.dump(d,h,ensure_ascii=False,indent=1); h.truncate()
    print(fid,n,'->',len(d))
