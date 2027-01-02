#!/usr/bin/env python3
"""Makes the page in the middle of the test.   python3 report/interim.py   → report/out/
For every flow the latest result counts, from all reports in results/ and results/history/. Where no report was kept, report/interim.json says what is known and how."""
import glob, json, os, shutil, sys, time
from collections import Counter
from PIL import Image
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); OUT=f'{R}/report/out'; L=lambda p:json.load(open(p,encoding='utf-8'))
MOD=[('crm','CRM'),('sales','Sales'),('pos','Point of Sale'),('purchase','Purchase'),('wms','WMS (Inventory)'),('mrp','Manufacturing'),('service','Service and Assets'),('finance','Finance'),('hr','HR'),('project','Project'),('master','Master data'),('cross','Across modules')]
def walk(s):
    for x in s.get('suites',[]): yield from walk(x)
    yield from s.get('specs',[])
last={}
for f in glob.glob(f'{R}/results/*.json')+glob.glob(f'{R}/results/history/*.json'):
    d=L(f)
    if not isinstance(d,dict) or 'suites' not in d: continue
    for p in walk(d):
        for t in p['tests']:
            for r in t['results']:
                i=p['title'].split(' ')[0]; k=(r.get('startTime',''),r['status'],round(r.get('duration',0)/1000))
                if i not in last or k>last[i]: last[i]=k
say=L(f'{R}/report/interim.json'); known=say.pop('known'); better=say.pop('bugs'); extra=L(f'{R}/report/extra.json'); flows=[]; bugs=[]; stop=[]
shutil.rmtree(OUT,ignore_errors=True); os.makedirs(f'{OUT}/shots')
for key,name in MOD:
    tri=L(f'{R}/tests/{key}/triage.json') if os.path.exists(f'{R}/tests/{key}/triage.json') else {}
    for f in L(f'{R}/tests/{key}/flows.json'):
        i=f['id']; k=known.get(i); l=last.get(i); st=k['status'] if k and (not l or k['status'] in('open','failed')) else l[1] if l else ''; note=k['note'] if k and (not l or k['status'] in('open','failed')) else ''; tr=tri.get(i)
        if f.get('blocked'): res='Blocked'; note=f['blocked']
        elif st=='passed': res='Satisfied'; note=note or f.get('remark') or ''
        elif tr and st: res={'bug':'Bug','partly':'Partly','environment':'Blocked'}[tr['class']]; note=' '.join(x for x in(tr['title']+'.',note) if x)
        elif st: res='Open'; note=note or 'Failed in its latest run. The cause is being looked into, or the corrected test waits for its next run.'
        else: stop.append(f'{i}: nothing is known'); continue
        flows.append(dict(id=i,module=name,title=f['title'],role=f['role'],kind=f['kind'],result=res,note=note,flaky=False,pre=f.get('preconditions',''),steps=f['steps'],expected=f['expected'],spec=f.get('spec',''),assumed=bool(f.get('assumed')),secs=l[2] if l else 0,trace=''))
        if res in('Bug','Partly'):
            pic=f'shots/{i}.jpg' if os.path.exists(f'{R}/results/pictures/{i}.jpg') else ''; size=(0,0)
            if pic: shutil.copy(f'{R}/results/pictures/{i}.jpg',f'{OUT}/{pic}'); size=Image.open(f'{OUT}/{pic}').size
            bugs.append(dict(id=i,module=name,role=f['role'],kind=res,title=tr['title'],severity=tr['severity'],steps=tr['steps'],expected=tr['expected'],actual=tr['actual'],cause=tr.get('cause',''),pic=pic,w=size[0],h=size[1],trace='')|better.get(i,{}))
if stop: sys.exit('Not built:\n  '+'\n  '.join(stop))
new=Counter(f['module'] for f in flows if f['result']=='Satisfied' and last.get(f['id'],('',))[0]>=say['since'])      # passed since records are opened from a view
fill=lambda t:t.replace('{new}',str(sum(new.values()))).replace('{passed}',str(sum(f['result']=='Satisfied' for f in flows))); extra['lead']=fill(say['lead']); say['next']=[fill(t) for t in say['next']]
json.dump(dict(interim=True,when=time.strftime('%Y-%m-%dT%H:%M:%SZ',time.gmtime()),next=say['next'],modules=[n for _,n in MOD],flows=flows,bugs=bugs,**extra),open(f'{OUT}/data.json','w',encoding='utf-8'),ensure_ascii=False,indent=0)
shutil.copy(f'{R}/report/page.html',f'{OUT}/index.html'); print(len(flows),dict(Counter(f['result'] for f in flows)),[(n,dict(Counter(f['result'] for f in flows if f['module']==n))) for _,n in MOD]); print('since the change',dict(new))
