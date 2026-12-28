from fy_lib import *
x=one(PAY,'76396f1e-8ddb-49bd-9f82-215d9ad9b940')
print({n:val(PAY,n,x) for n in('Status','Number','Payment Type','Amount','Date','Memo','Partner Type','Journal','Customer/Vendor','Invoices','Payment Method')}, {n:sids(PAY,n,x) for n in('Journal','Customer/Vendor','Invoices','Payment Method')})
y=one(PAY,'2cd53e26-ef16-4a39-8e46-29d10c348897')
print({n:val(PAY,n,y) for n in('Status','Number','Payment Type','Amount','Date','Memo','Partner Type','Journal','Customer/Vendor','Invoices','Payment Method')}, {n:sids(PAY,n,y) for n in('Journal','Customer/Vendor','Invoices','Payment Method','Journal Entry')})
e=one(INV,'aa507553-b07a-4639-9d2c-88c3aa097614'); print({n:val(INV,n,e) for n in('Number','Type','Status','Total','Accounting Date','Journal','Customer / Vendor','Payment','Customer Reference')})
JO='6aa8f5191204328eb1af162a'
