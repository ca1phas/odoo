"""E2E-HR-B1: the chart's layout.   python3 fixes/work/crmr_chartset.py <worksheet> <view> <key>=<value>"""
import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
w=Sheet(sys.argv[1],'E2E-HR-B1','crmr'); k,x=sys.argv[3].split('='); v=w.view(sys.argv[2]); lock(w.id,'E2E-HR-B1','crmr')
try:
    b=w._backup('view',v); s.api_call('Worksheet','SaveWorksheetView',{'appId':APP,'worksheetId':w.id,'viewId':v['viewId'],'name':v['name'],'viewType':v['viewType'],'advancedSetting':{k:x},'editAttrs':['advancedSetting'],'editAdKeys':[k]})
    n=w.view(v['viewId']); f=lambda y:(json.loads(y['advancedSetting']) if isinstance(y['advancedSetting'],str) else y['advancedSetting']); a,c=f(v),f(n); print('differs:',{q:(str(a.get(q))[:40],str(c.get(q))[:40]) for q in set(a)|set(c) if a.get(q)!=c.get(q)},'| rest same:',{q for q in v if q not in('advancedSetting','controls') and v[q]!=n.get(q)} or 'yes')
    change_log(kind='view',id=w.id,name=w.name,finding='E2E-HR-B1',lane='crmr',steps=[v['name']],what=f'{k} = {x}',backup=b)
finally: unlock(w.id)
