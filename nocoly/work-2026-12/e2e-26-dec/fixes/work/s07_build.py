"""E2E-SALES-07: a heading Recreate copied is told apart also when the run does not get the heading's own times; for the trial `seen` is kept in the heading's Priced key (off again with 'end')"""
import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
import fixlib
W='6b2e1d7ee4b29d3f7ddf1839'; X='Did Recreate copy this heading?'; end='end' in sys.argv
w=[c for c in __import__('json').loads(json.dumps(s.api_call('Worksheet','GetWorksheetControls',{'worksheetId':fixlib._menu['Order Lines']['id'],'getRelationSearch':False,'resultType':3}))).get('data',{}).get('controls') or []]
key=next((c for c in w if c['controlName']=='Priced key'),None); say('Priced key',key and (key['controlId'],key['type'],key.get('fieldPermission')))
f=Flow(W,'E2E-SALES-07','financer'); c=f.code(X)
OLD="copied:(txt(input.what)==='off'&&from&&o&&l&&Math.abs(l-o)<=20&&c-o<=30)?'yes':'no'"; NEW="copied:(txt(input.what)==='off'&&from&&o&&(l?Math.abs(l-o)<=20&&c-o<=30:n&&n-o<=120))?'yes':'no'"
try:
    ch=[]
    if not end:
        assert OLD in c and 'now' not in [i['name'] for i in f.det[f.id(X)]['inputDatas']]
        c2=c.replace(OLD,NEW).replace(",from=txt(input.made_again_from);",",n=at(input.now),from=txt(input.made_again_from);").replace("+' / '+(from||'-')","+' / '+(from||'-')+' / '+txt(input.now)")
        assert c2.count('n=at(input.now)')==1 and NEW in c2
        def g(d): d['code']=c2; d['inputDatas']=d['inputDatas']+[{'name':'now','value':'$5d39140d381d42d20db0c4da-nowTime$'}]
        f.set(X,g); ch.append(X)
    steps=[r['name'] for r in f.rows if r['name'].startswith('Remember')]; say(steps)
    for n in steps:
        def h(d,n=n):
            d['fields']=[x for x in d['fields'] if x.get('fieldId')!=key['controlId']]
            if not end: d['fields'].append({'fieldId':key['controlId'],'type':2,'fieldValue':f"${f.id(X)}-seen$"})
        f.set(n,h); ch.append(n)
    f.publish(ch,'trial: what the step sees is kept on the heading' if not end else 'the trial note is taken off again')
except BaseException as e: say('!!',type(e).__name__,str(e)[:300]); f.drop(); fixlib.unlock(W)
