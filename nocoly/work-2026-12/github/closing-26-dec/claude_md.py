"""CLAUDE.md: today's counts, the state of the user-flow test, where the night's facts stand.   python3 claude_md.py"""
import sys,json,time,re; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
from hap_cli.core import workflow as wf
import concurrent.futures as cf
L=wf.get_process_list(s,APP,page_size=5000); L=L if isinstance(L,list) else L['data']; on=sum(bool(x['enabled']) for x in L)
r=s.api_call('HomeApp','GetApp',{'appId':APP,'getSection':True}); r=r.get('data',r); W=[]
def walk(l):
    for x in l or []:
        W.extend(w['workSheetId'] for w in x.get('workSheetInfo') or [] if w.get('type')==0); walk(x.get('childSections'))
walk(r['sections']); W=list(dict.fromkeys(W))
def rules(i):
    for k in range(4):
        try: q=s.api_call('Worksheet','GetControlRules',{'worksheetId':i,'type':1}); return (q.get('data',q) if isinstance(q,dict) else q) or []
        except Exception: time.sleep(1+k)
    return []
with cf.ThreadPoolExecutor(8) as ex: R=[q for l in ex.map(rules,W) for q in l]
ron=sum(not q.get('disabled') for q in R); t=time.strftime('%H:%M',time.gmtime(time.time()+8*3600)); print(len(W),'worksheets',len(L),'workflows',on,'on',len(R),'rules',ron,'on',t)
p='/home/user/odoo/CLAUDE.md'; c=open(p,encoding='utf-8').read(); a='at 15:00, 209 worksheets, 1,276 workflows (1,202 on) and 721 business rules (699 on).'; assert c.count(a)==1
c=c.replace(a,a[:-1]+f'; on 26 Dec, {t}, {len(W)} worksheets, {len(L):,} workflows ({on:,} on) and {len(R)} business rules ({ron} on).')
b='**The user-flow test of 24–25 Dec: 191 jobs in 11 modules done in the browser, 128 bugs and 110 missing features** — the list with the state of every repair'; assert c.count(b)==1
c=c.replace(b,'**The user-flow test of 24–25 Dec: 191 jobs in 11 modules done in the browser, 128 bugs and 110 missing features, all repaired or built by the night of 26 Dec** — the list with the state of every repair')
d='| **Unique indexes, «this record is saved» in a rule,'; assert c.count(d)==1
c=c.replace(d,'| **Before you add a total (roll-up): how one can make HAP leave out lines of the same change** (a lot on two shelves, 26 Dec), the order in which new helpers are filled, two-way links to old relations, what *Identify duplicates* sees; the scripts that compare every total of the app with its records | `nocoly/BUILDING.md` › *Found in the night of 25 December 2026* · `nocoly/work-2026-12/dates/all_totals.py`, `balances.py` |\n'+d)
open(p,'w',encoding='utf-8').write(c)
