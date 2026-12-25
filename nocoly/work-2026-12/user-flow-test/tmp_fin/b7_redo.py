from fixlib import *
ids=json.load(open('tmp_fin/b7_ids.json')); W=Sheet('Product Categories','MASTER-B7',lane='finance')
acc={'Income':W.c('Income Account')['controlId'],'Expense':W.c('Expense Account')['controlId']}
what='The new helper fields are worked out for the categories that exist'
W.change({ids['Income'][0]:{'dataSource':'$'+acc['Expense']+'$'},ids['Expense'][0]:{'dataSource':'$'+acc['Income']+'$'}},what); time.sleep(6)
W.change({ids['Income'][0]:{'dataSource':'$'+acc['Income']+'$'},ids['Expense'][0]:{'dataSource':'$'+acc['Expense']+'$'}},what); time.sleep(10)
