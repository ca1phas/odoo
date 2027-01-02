#!/usr/bin/env python3
"""Makes the result page from the JSON report of a full run.   python3 report/build.py   → report/out/ (index.html, data.json, shots/)
Results come only from the runs of whole modules, results/final-<module>.json (and results/fixed-*.json: tests that were repaired and ran again; results/rerun-*.json: the three repeats of a failure); flows.json gives the texts, triage.json says what a failure is.
It stops when a failure has no triage, when a flow has no test, or when a flow ran twice under one id."""
import glob, json, os, re, shutil, sys
from PIL import Image
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); OUT=f'{R}/report/out'; L=lambda p:json.load(open(p,encoding='utf-8'))
MOD=[('crm','CRM'),('sales','Sales'),('pos','Point of Sale'),('purchase','Purchase'),('wms','WMS (Inventory)'),('mrp','Manufacturing'),('service','Service and Assets'),('finance','Finance'),('hr','HR'),('project','Project'),('master','Master data'),('cross','Across modules')]
def tests(path):
    def walk(s):
        for x in s.get('suites',[]): yield from walk(x)
        for p in s.get('specs',[]):
            for t in p['tests']: yield p,t
    rep=L(path); return rep,[(p,t) for p,t in walk(rep) if t.get('projectName')=='chromium']
runs=[tests(f) for k,_ in MOD for f in [f'{R}/results/final-{k}.json'] if os.path.exists(f)]; T=[x for _,t in runs for x in t]; ran={}; stop=[]; stats=[r['stats'] for r,_ in runs]
for p,t in T:
    i=p['title'].split(' ')[0]; stop+= [f'{i} ran twice in one run'] if i in ran else []; ran[i]=t
late=sorted((tests(f) for f in glob.glob(f'{R}/results/fixed-*.json')),key=lambda x:x[0]['stats']['startTime']); stats+=[r['stats'] for r,_ in late]
for _,ts in late:                                             # a test of ours was wrong, was repaired and ran again: the later result counts
    for p,t in ts: ran[p['title'].split(' ')[0]]=t
again={}
for f in sorted(glob.glob(f'{R}/results/rerun-*.json')):
    for p,t in tests(f)[1]: again.setdefault(p['title'].split(' ')[0],[]).extend(r['status'] for r in t['results'])
better=L(f'{R}/report/interim.json')['bugs']; clean=lambda s:re.sub(r'\x1b\[[0-9;]*m','',s or ''); flows=[]; bugs=[]; shots=f'{OUT}/shots'; shutil.rmtree(OUT,ignore_errors=True); os.makedirs(shots)
def one(d): return [one(x) for x in d] if isinstance(d,list) else d
for key,name in MOD:
    d=f'{R}/tests/{key}'
    if not os.path.exists(f'{d}/flows.json'): continue
    tri=L(f'{d}/triage.json') if os.path.exists(f'{d}/triage.json') else {}
    for f in L(f'{d}/flows.json'):
        t=ran.get(f['id']); tr=tri.get(f['id'])
        if not t: stop.append(f"{f['id']} has no test result"); continue
        last=t['results'][-1] if t['results'] else {'status':'skipped'}; st=last['status']; rer=again.get(f['id'],[]); note=''; flaky=''
        if st=='skipped': res='Blocked'; note=f.get('blocked') or ''; stop+=[] if note else [f"{f['id']} was skipped without a reason"]
        elif st=='passed': res='Satisfied'; note=f.get('remark') or ''
        elif not tr: stop.append(f"{f['id']} failed and has no triage"); continue
        else:
            res={'bug':'Bug','partly':'Partly','environment':'Blocked'}.get(tr['class']); note=tr['title']; stop+=[] if res else [f"{f['id']}: unknown class {tr['class']}"]
        if rer:
            ok=rer.count('passed')+(st=='passed'); n=len(rer)+1
            if 0<ok<n: flaky=f'Flaky: {ok} of {n} runs passed'
            elif st!='passed': note+=f' (the same in {n} of {n} runs)'
        pic=''
        size=(0,0)      # only pictures that were cropped, cleared of names and looked at by hand stand in results/pictures
        if res in('Bug','Partly') and os.path.exists(f"{R}/results/pictures/{f['id']}.jpg"): pic=f"shots/{f['id']}.jpg"; shutil.copy(f"{R}/results/pictures/{f['id']}.jpg",f'{OUT}/{pic}'); size=Image.open(f'{OUT}/{pic}').size
        trace=next((a['path'].split('/nocoly/e2e/')[-1] for a in last.get('attachments',[]) if a['name']=='trace' and a.get('path')),'')
        flows.append(dict(id=f['id'],module=name,title=f['title'],role=f['role'],kind=f['kind'],result=res,note=' · '.join(x for x in(flaky,note) if x),flaky=bool(flaky),pre=f.get('preconditions',''),steps=f['steps'],expected=f['expected'],spec=f.get('spec',''),assumed=bool(f.get('assumed')),secs=round(last.get('duration',0)/1000),trace=trace))
        if res in('Bug','Partly'): bugs.append(dict(id=f['id'],module=name,role=f['role'],kind=res,title=tr['title'],severity=tr.get('severity','medium'),steps=tr.get('steps') or f['steps'],expected=tr.get('expected',''),actual=tr.get('actual',''),cause=tr.get('cause',''),pic=pic,w=size[0],h=size[1],trace=trace)|better.get(f['id'],{}))
known={f['id'] for f in flows}; stop+=[f'{i} ran but stands in no flows.json' for i in ran if i not in known and not any(i in s for s in stop)]
if stop: sys.exit('Not built:\n  '+'\n  '.join(stop))
extra=L(f'{R}/report/extra.json'); menus=L(f'{R}/results/menus.json') if os.path.exists(f'{R}/results/menus.json') else {}
when=min(s['startTime'] for s in stats); json.dump(dict(when=when,minutes=round(sum(s['duration'] for s in stats)/60000),modules=[n for _,n in MOD if any(f['module']==n for f in flows)],flows=flows,bugs=bugs,roles=len(menus),**extra),open(f'{OUT}/data.json','w',encoding='utf-8'),ensure_ascii=False,indent=0)
shutil.copy(f'{R}/report/page.html',f'{OUT}/index.html'); from collections import Counter; print(len(flows),'flows',dict(Counter(f['result'] for f in flows)),'flaky',sum(f['flaky'] for f in flows),'| bugs',len(bugs),'| pictures',len(os.listdir(shots)))
