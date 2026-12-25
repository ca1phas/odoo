import sys; sys.path.insert(0,'tmp-mrp'); from rl import *
def ff(fs): 
    out=[]
    for f in fs or []:
        out+= ff(f.get('groupFilters')) if f.get('groupFilters') else [(f.get('controlId','')[-5:],f.get('filterType'),[str(x)[:8] for x in f.get('values') or []])]
    return out
for n in ['Manufacturing Orders','Transfer']:
    w=Sheet(n,'x','mrp')
    for x in w.rules():
        t=[(y['type'],[c.get('controlId','')[-5:] for c in y['controls']],y.get('message')) for y in x['ruleItems']]
        if n=='Transfer' and '5337edf2bf1bb' not in json.dumps(x) and 'chedul' not in x['name']: continue
        print('RULE',x['ruleId'],x['name'],x['type'],x.get('disabled'),ff(x.get('filters')),t)
w=Sheet('Transfer','x','mrp'); print([(c['controlId'],c['controlName'],c['type'],c.get('fieldPermission')) for c in w.controls if c['type'] in (15,16)] if not callable(w.controls) else '')
w=Sheet('Stock Moves','x','mrp'); print([(c['controlId'],c['controlName'],c['type'],c.get('fieldPermission')) for c in w.controls if c['type'] in (15,16)] if not callable(w.controls) else '')
w=Sheet('Manufacturing Orders','x','mrp')
for b in w.buttons(): print('BTN',b['btnId'],b['name'],ff(b['filters']),b.get('displayViews'),b['clickType'],[c['controlId'][-5:] for c in b.get('writeControls') or []])
for v in w.views(): print('VIEW',v['viewId'],v['name'],v['viewType'])
