"""adds the objects made on 24-25 Dec to nocoly/build/ids.json: only keys that are not there; ids read live"""
import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *; import collections
P='/tmp/claude-0/s/904649822862/scratchpad/pr2/clone/nocoly/build/ids.json'; d=json.load(open(P,encoding='utf-8')); print({k:(len(v),list(v.items())[-1:]) for k,v in d.items() if isinstance(v,dict)})
if len(sys.argv)>1:
    R=[json.loads(l) for l in open('fixes/changes.jsonl',encoding='utf-8')]; n=collections.Counter(); miss=[]
    def put(sec,key,i):
        if not i or key in d[sec] or i in d[sec].values(): return
        d[sec][key]=i; n[sec]+=1
    r=s.api_call('HomeApp','GetApp',{'appId':APP,'getSection':True}); r=r.get('data',r); W={}
    def walk(l):
        for x in l or []:
            for w in x.get('workSheetInfo') or []: W[w['workSheetId']]=(w['workSheetName'],w.get('type'))
            walk(x.get('childSections'))
    walk(r['sections']); SH={}
    def sheet(i):
        if i not in SH:
            x=s.api_call('Worksheet','GetWorksheetInfo',{'worksheetId':i,'getTemplate':True,'getViews':True,'appId':APP}); SH[i]=x.get('data',x)
        return SH[i]
    put('worksheets','Operation Deck','6b2dfc3abb0a1fd6d9c6c27b')
    for v in sheet('6b2dfc3abb0a1fd6d9c6c27b')['views']: put('views','Operation Deck: '+v['name'],v['viewId'])
    for x in R:
        w=W.get(x['id'],(None,))[0]
        if x['kind']=='new fields':
            if not w or w.startswith('TEST'): continue
            by=collections.defaultdict(list); [by[c['controlName'].strip()].append(c['controlId']) for c in sheet(x['id'])['template']['controls']]
            for f in x.get('steps') or []:
                l=by.get(f.strip()); (put('controls',f'{w}: {f.strip()}',l[-1]) if l else miss.append((w,f)))
        elif x['kind'] in('new workflow','new sub-process') and not x['name'].startswith(('ZZ','TEST')): put('workflows',x['name'],x['id'])
        elif x['kind']=='new view' and w and w!='Operation Deck':
            by={v['name']:v['viewId'] for v in sheet(x['id'])['views']}
            for v in x.get('steps') or []: (put('views',f'{w}: {v}',by[v]) if v in by else miss.append((w,'view '+v)))
        elif x['kind']=='button' and str(x.get('before') or '')=='' and 'new button' in str(x.get('what')): put('buttons',re.sub(r'^new button on ([^;]+);.*$',r'\1',x['what'].split(';')[0]+';').strip()+': '+x['name'] if 'new button on' in x['what'] else x['name'],x['id'])
    put('sections' if False else 'worksheets','Expenses Analysis (page)','6b2e1c6f0463b3f6b07f2a89')
    if 'roles' in d: put('roles','CEO','b3cca079-bb24-439f-ad4b-ca6291af1c92')
    t=json.dumps(d,ensure_ascii=False,indent=1)+'\n'; open(P,'w',encoding='utf-8').write(t); print(dict(n),'not found any more:',miss[:14],len(miss))
