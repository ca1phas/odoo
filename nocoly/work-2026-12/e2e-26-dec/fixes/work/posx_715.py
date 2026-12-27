"""which payment or order makes 7.15 (only reads)"""
import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
def rows(ws):
    out=[]; p=1
    while 1:
        r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':ws,'pageSize':500,'pageIndex':p,'searchType':1,'status':1,'getType':7,'keyWords':'','filterControls':[],'sortControls':[]}); r=r if 'resultCode' in r else r['data']; out+=r['data']; p+=1
        if len(r['data'])<500: return out
O,P=Sheet('POS Orders','E2E-POS-B9','posx'),Sheet('POS Payments','E2E-POS-B9','posx'); c=lambda w,n: w.c(n)['controlId']; num=lambda v: float(v or 0)
od={r['rowid']:r for r in rows(O.id)}; pay={}; st={o['key']:o['value'] for o in O.c('Status')['options']}
for r in rows(P.id):
    for x in json.loads(r.get(c(P,'POS Order')) or '[]'): pay[x['sid']]=round(pay.get(x['sid'],0)+num(r.get(c(P,'Amount'))),2)
say(len(od),'orders',len(pay),'with payments')
for i,r in od.items():
    state=st.get((json.loads(r.get(c(O,'Status')) or '[]') or [''])[0],'?'); got=pay.get(i,0); want=round(num(r.get(c(O,'Total')))+num(r.get(c(O,'Rounding'))),2); chg=num(r.get(c(O,'Change Given')))
    if state in('Paid','Posted') and abs(got-chg-want)>0.004 or state not in('Paid','Posted') and got and abs(got-7.15)<0.01 or abs(want-7.15)<.005 and r['ctime']>'2026-12-26 22': say(r.get(c(O,'Order Reference')),state,'made',r['ctime'],'paid',got,'change',chg,'order with rounding',want)
