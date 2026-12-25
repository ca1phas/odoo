import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
log_fix('sales','PRJ-B15','done','Confirm now refuses an order with a service that needs a project when neither the order nor the product names one and no other line makes one. A message says to choose a project.','如果订单上有需要项目的服务，而订单和产品都没有指定项目，其他订单行也不会创建项目，确认会被拒绝，并提示先选择项目。',
 objects=['workflow Confirm 6ab10707886e6e7c8b386eb3 (5 new steps after Go on)','field Service Project (Service) on Products 6b2deb7dbb0a1fd6d9c6b9ae, Product Variants 6b2deb7fee32e0febcf4ede4, Order Lines 6b2deb8360452c88e55a231e (hidden look-ups)'], undo="undo('6ab10707886e6e7c8b386eb3','6b2d9f46e4b29d3f7d8e0720'); the three hidden fields can stay",
 test='1 x Fixed installation without a project: Confirm; then a project on the order and Confirm again; an ordinary order with a chair; an order with a line that makes the project',
 seen='S00861 stayed a Quotation with the message; with a project it became a Sales Order with its task. S00862 (chair) and S00863 were confirmed as before. Every run done.',
 left='Two other ways get no message: a service added to an order that is already confirmed, and an order confirmed by the customer signature. A product with its own Project was not tested: no product in the app has one.',
 records=['S00861 5d77e670','S00862 e8cc04dc','S00863 e5d69342'])
log_fix('sales','PRJ-B16','done','The order of the lines no longer matters: services that make a project go first, then those that only need one, so every sold service gets its task.','订单行的先后顺序不再影响结果：会创建项目的服务先处理，只需要项目的服务后处理，每项售出的服务都会有任务。',
 objects=['workflow Sales - The services of a confirmed order make their projects and tasks 6b2b411df628c04aa336eb31, step Which lines make something?'], undo="undo('6b2b411df628c04aa336eb31','6b2bae9bbecccd95cf5d8b12')",
 test='Order with Fixed installation above Support hours prepaid, no project, Confirm', seen='S00863: one project, both lines have their task; all runs done', left='Older orders such as S00714 and S00760 stay without the task.', records=['S00863 e5d69342'])
