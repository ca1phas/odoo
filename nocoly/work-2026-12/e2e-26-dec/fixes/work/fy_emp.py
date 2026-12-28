from fy_lib import *
# payments that point at an expense, newest first; and: does every payment that has an entry also show it on its own side?
c=ct(PAY,'Expense'); L=rows(PAY,[{'controlId':c['controlId'],'dataType':29,'spliceType':1,'filterType':8,'values':[],'value':''}],60,[{'controlId':'ctime','datatype':16,'isAsc':False}])
for x in L[:14]: print(x['ctime'],val(PAY,'Status',x),val(PAY,'Number',x),val(PAY,'Memo',x)[:40],'| expense',val(PAY,'Expense',x)[:40],'| invoices',repr(val(PAY,'Invoices',x)),'| entry',repr(val(PAY,'Journal Entry',x)),x['rowid'])
