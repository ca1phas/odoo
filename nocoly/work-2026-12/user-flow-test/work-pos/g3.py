from fixlib import *
w=Sheet('POS System','POS-B3','pos')
for c in w.controls: print(c['controlId'],c['controlName'],c['type'],c.get('fieldPermission'),'req' if c.get('required') else '',c.get('alias'))
for v in w.views(): print('V',v['viewId'],v['name'],v['viewType'],v.get('pluginName'),v.get('pluginId'),v.get('pluginSource'), v.get('updateTime') or v.get('lastEditTime'))
print({k:x for k,x in w.view('Custom View').items() if not isinstance(x,(list,dict))})
print(json.dumps(w.view('Custom View').get('advancedSetting'),ensure_ascii=False)[:800])
S=Sheet('Sessions')
for c in S.controls: print(c['controlId'],c['controlName'],c['type'])
def pv(v):
    d={k:v.get(k) for k in('viewId','name','viewType','filters','displayControls','showControls','moreSort','sortCid')}; d['adv']={k:v.get('advancedSetting',{}).get(k) for k in('groupView','groupsetting','navshow','customdisplay','sysids','syssort')}; print(json.dumps(d,ensure_ascii=False)[:1500])
for n in ('Active Sessions','Session Reconciliation'): pv(S.view(n))
print([(v['name'],v['viewType']) for v in S.views()])
O=Sheet('POS Orders'); pv(O.view('Cashier Orders')); print([(c['controlId'],c['controlName'],c['type']) for c in O.controls]); print([(v['name'],v['viewType']) for v in O.views()])
