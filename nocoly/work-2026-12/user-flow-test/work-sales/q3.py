import sys; sys.path.insert(0,'.')
from fixlib import *
O=ws_id('Orders'); QID='6ab3929d7d58b0f4498fe5a0'; CC='6b2bb63860452c88e558016f'
def live():
    r=s.api_call('Worksheet','GetQueryBySheetId',{'worksheetId':O}); r=r.get('data',r); return next(q for q in r['queries'] if q['id']==QID)
q=live(); lock(QID,'SALES-B3','sales')
try:
    b=json.loads(json.dumps(q)); assert not any(c['cid']==CC for c in q['configs'])
    q['configs'].append({'cid':CC,'subCid':CC,'pid':''})
    s.api_call('Worksheet','SaveQuery',q); a=live()
    print({k:(b.get(k),a.get(k)) for k in set(a)|set(b) if a.get(k)!=b.get(k) and k!='configs'}); print(len(b['configs']),len(a['configs']),[c['cid'] for c in a['configs']][:12]==[c['cid'] for c in b['configs']]+[CC])
    change_log(kind='query',id=QID,name='Order Lines from Quotation Template',finding='SALES-B3',lane='sales',what="hands over Customer's Copy too",before='fixes/backup/orders-queries.json')
finally: unlock(QID)
