import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
c=Sheet('Analytic Lines','x','sales').c('Billable Type'); lab=[o['value'] for o in c['options'] if o['key']=='9a8714d1-dc38-54d9-9766-830cd05001fb'][0]; print('Billable Type =',lab)
log_fix('sales','PRJ-B20','done','A task made with Create Task, and its sub-tasks, now take the customer and the sales order item of the template, or those of the project. Hours logged on it are billed to the order.','用「Create Task」创建的任务及其子任务，现在会带上模板的客户和销售订单行，模板没有时取项目的。在任务上登记的工时会计入该订单。',
 objects=['workflow Project - Create Task 6b2acdedbecccd95cfc6a959, steps Make the task and The same sub-tasks','its list of workflows it may start: two added (6b201ce0a7d279fdd1be7078, 6b2b3c2afde3866cd8d41ebe)'], undo="undo('6b2acdedbecccd95cfc6a959','6b2d5cb1e4b29d3f7d77819a'); the old settings are in fixes/backup/6b2acdedbecccd95cfc6a959.config.json",
 test='Create Task on a template with a sub-task in the sold project of S00699; one hour on the new task; Create Task on a template in a project without a customer; run history',
 seen=f'Task and sub-task have customer, order item and S00699; the hour names the order item, Billable Type {lab}. The plain one is made without them, as it should. All runs done.',
 left='A template without a customer in a project that has one was not tried on screen. Tasks made earlier with the button stay without customer and order item.',
 records=['Task 8d6f00a6','Task 039ba73a','Task ccb709c9 (template)','Task cc34d4cd','Analytic Line a4b6a945'])
