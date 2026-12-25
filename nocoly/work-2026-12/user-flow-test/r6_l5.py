from fixlib import *
from hap_cli.core import chart as ch
import inspect; print(inspect.signature(ch.delete_chart)); 
g=ch.get_chart(s,'6b2e3110edbe0c4353a97285'); g=g.get('data',g); assert g['name']=='TEST UAT FIN billed'; print(ch.delete_chart(s,'6b2e3110edbe0c4353a97285'))
log_fix('finance','FINB-G2','done',
"On the Accounting Dashboard, Invoiced by month and Billed by month now take credit notes off and count receipts. To collect, Late from customers, To pay and Late to vendors take open credit notes off too. The help texts say so.",
"会计仪表板上的 Invoiced by month 和 Billed by month 现在会扣除贷项通知单并计入收据。To collect、Late from customers、To pay 和 Late to vendors 也会扣除未结的贷项通知单。说明文字已相应更新。",
objects=['charts of the page Accounting Dashboard 6b2af44e234ba14d93ba6ede: Invoiced by month 6b2af4621e8c1bff625c0452, Billed by month 6b2af4661e8c1bff625c0453, To collect 6b2af4531e8c1bff625c044b, Late from customers 6b2af4551e8c1bff625c044c, To pay 6b2af456edbe0c4353958de1, Late to vendors 6b2af4571e8c1bff625c044d'],
undo='Save the configurations kept in fixes/backup/chart.<chart id>.json again.',
test='Read the figures of the six charts before and after, added up the documents by type, opened the page in the browser.',
seen='November invoiced 75,950.79 less credit notes 18,495.99 = 57,454.80. December billed 32,620.89 + receipts 3,895.00 - credit notes 3,976.00 = 32,539.89. To collect 414,742.48 - 432.00 = 414,310.48. To pay 21,957.41 - 38.00 = 21,919.41. The page shows these figures.',
left='A month in which more is credited than billed shows a bar below zero. Late from customers went from 371,350.55 to 371,184.55; that difference of 166.00 was not added up from the documents.',
records=['none made; a private test chart was made and deleted'])
