import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat/work_master')
from rl import *; from rcell import D
# owner of invoice lines against salesperson of the invoice
from hap_cli.core import worksheet as W
c=[x for x in Sheet("Invoice Lines","MASTER-B23","master").controls]
print(len(c),[ (x['controlName'],x['type'],x['controlId']) for x in c if x['type'] in(26,30,29)])
i=Sheet('Invoices','MASTER-B23','master')
print([ (x['controlName'],x['type'],x['controlId'],x.get('dataSource')) for x in i.controls if x['type'] in(29,34) and 'ine' in x['controlName']])
v=i.view('My Invoices'); print({k:v[k] for k in v if k in('name','filters','viewType','viewId','advancedSetting')})
