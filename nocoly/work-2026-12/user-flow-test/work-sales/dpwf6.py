import sys; sys.path.insert(0,'.')
from fixlib import *
from hap_cli.core import flow_node as _fn
src='6b2ba3e1ffa867db912a63af'; n=next(x for x in _fn.summarize_flow_nodes(_fn.get_nodes(s,src),src)['nodes'] if x['name']=='Let the price list go first')
d=_fn.get_node_detail(s,src,n['id'],n['type']); d=d.get('data',d); cfg={k:v for k,v in d.items() if k in('actionId','executeTimeType','numberFieldValue','secondFieldValue','minuteFieldValue','hourFieldValue','dayFieldValue','unit','number','time')}; print(n['type'],n.get('action'),{k:(v.get('fieldValue') if isinstance(v,dict) else v) for k,v in cfg.items()})
for k,v in cfg.items():
    if isinstance(v,dict) and str(v.get('fieldValue'))=='6': v['fieldValue']='12'
f=Flow(open('work-sales/dpwf.id').read(),'SALES-B5','sales')
try:
    f.add('Yes, so it is a copy',DELAY,'Let the other steps for a new line end first',cfg,action=str(n.get('action') or d.get('actionId') or ''))
    f.show(); print({k:(v.get('fieldValue') if isinstance(v,dict) else v) for k,v in f.d('Let the other').items() if k in cfg})
    f.publish(['Let the other','The old down payment line goes'],'waits 12 seconds, so that no other workflow writes to a line that is gone')
except Exception: f.drop(); raise
