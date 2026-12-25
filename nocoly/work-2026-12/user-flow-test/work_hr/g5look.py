import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
from wms3_idx import idx
w=Sheet('Job Positions'); print('service field there:',[c['controlName'] for c in w.controls if 'Service' in c['controlName']],'indexes',idx(w.id))
log_fix('hr','HR-G1','waiting','Not built. The permission system (auto mode) refused to add the hidden field that the check needs in the live app; Travis has to allow it.','没有做。权限系统（自动模式）拒绝在正式应用里新增这个检查需要的隐藏字段，需要 Travis 允许。',
 left='Design: hidden text field Company name (Service) on Job Positions = CONCAT("",Company), then one unique index on Job Position + Department + that field (WMS-B9 shows that the form then marks the fields with "Duplicates are not allowed"). First rename one of the two TEST UAT HR RC Job records (b82ff10c, d7687aab), the only double among 13 jobs; do not delete it. Stricter than Odoo: two equal jobs without a department are refused too. Nothing was created or tested.')
w=Sheet('Time Off Balances'); 
for c in w.controls: print(c['controlId'],c['type'],c['controlName'],c.get('fieldPermission'),(c.get('dataSource') or '')[:60],c.get('sourceControlId') or '',[o['value'] for o in c.get('options') or []][:4])
from hap_cli.core import chart,page
print([n for n in dir(chart) if not n.startswith('_')]); print([n for n in dir(page) if not n.startswith('_')])
