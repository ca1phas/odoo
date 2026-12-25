import sys; sys.path.insert(0,'tmp-mrp'); from rl import *
i=show_cols('Work Orders')
def b(x): return json.dumps(x,ensure_ascii=False)
for v in i['views']: print('VIEW',v['viewId'],v['name'],v['viewType'],'filters',b([ (g.get('controlId'),g.get('filterType'),g.get('values')) for f in v.get('filters') or [] for g in (f.get('groupFilters') or [f])]),'cols',v.get('displayControls') or v.get('showControls'),{k:x for k,x in (v.get('advancedSetting') or {}).items() if k in('navfilters','clicktype','fastfilter','groupView','viewtitle','begindate')},'nav',v.get('navGroup'))
r=s.api_call('Worksheet','GetWorksheetControlRules',{'worksheetId':ws_id('Work Orders'),'type':1}); r=r.get('data',r)
for x in r: print('RULE',x['ruleId'],x['name'],x['type'],x.get('disabled'),[(y['type'],[c.get('controlId') for c in y['controls']],y.get('message')) for y in x['ruleItems']])
import subprocess
