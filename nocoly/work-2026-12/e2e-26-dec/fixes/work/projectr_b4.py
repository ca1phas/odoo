"""E2E-WMS-B4: Container of a package does not offer the packages that lie inside it"""
from projectr_lib import *
FULL,REF='6ac3240d896787ba363049a7','6ac3240d896787ba363049a6'
w=Sheet('Packages','E2E-WMS-B4','projectr'); say('version',w.version)
new=dict(controlId=FULL,dataType=2,spliceType=1,filterType=5,dateRange=0,dateRangeType=0,value='',values=[],minValue='',maxValue='',isAsc=False,dynamicSource=[dict(rcid='',cid=REF,staticValue='',isAsync=False,type=0)],advancedSetting={},isGroup=False,groupFilters=[],emptyRule=1)
def ch(c):
    a=c['advancedSetting']; g=json.loads(a['filters']); assert all(x.get('isGroup') for x in g),'not groups'
    for x in g:
        say('  group:',[(nm.get(y['controlId'],y['controlId']),y['filterType'],(y.get('dynamicSource') or [{}])[0].get('cid') if y.get('dynamicSource') else y.get('values')) for y in x['groupFilters']])
        if not any(y['controlId']==FULL for y in x['groupFilters']): x['groupFilters'].append(copy.deepcopy(new))
    a['filters']=json.dumps(g,ensure_ascii=False)
nm={c['controlId']:c['controlName'] for c in w.controls}
if 'go' in sys.argv: w.change({'Container':ch},'the list of Container leaves out the packages that lie inside this one'); w.load()
g=json.loads(w.c('Container')['advancedSetting']['filters'])
for x in g: say('now:',x.get('spliceType'),[(nm.get(y['controlId'],y['controlId']),y['filterType'],[nm.get(d.get('cid'),d.get('cid')) for d in y.get('dynamicSource') or []],y.get('emptyRule')) for y in x['groupFilters']])
