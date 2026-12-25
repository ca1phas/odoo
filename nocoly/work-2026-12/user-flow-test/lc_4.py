# PRJ-B19: the copy also starts without the first one's Still to Invoice (a stored number)
from lc import *
c=Sheet('Projects').c('Still to Invoice'); print(c['controlId'],c['type'],c.get('alias'),c.get('default'),(c.get('advancedSetting') or {}).get('defsource'))
f=Flow('6b2dfc68ffa867db915e1baf','PRJ-B19','project')
try:
    def ch(d):
        assert not any(x['fieldId']==c['controlId'] for x in d['fields'])
        ex=[x for x in d['fields'] if x.get('isClear') and x['type']==15][0]; n={k:copy.deepcopy(v) for k,v in ex.items() if k not in ('fieldName','alias','controlName','desc')}
        n.update(fieldId=c['controlId'],type=6,enumDefault=c.get('enumDefault',0),fieldValueType='6',isClear=True); d['fields'].append(n)
    f.set('It starts on its own',ch); x=[x for x in f.d('It starts on its own')['fields'] if x['fieldId']==c['controlId']]; print(x); assert x and x[0]['isClear']
    f.diff(); f.publish(['It starts on its own'],"a copy starts without the first project's Still to Invoice")
except BaseException: f.drop(); raise
