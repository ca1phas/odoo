"""python3 lb/lots.py <MO reference>...   how many lots are named on the order, and are they the lots of its lines?"""
import sys,json
W=sys.argv[1:]; sys.argv=[sys.argv[0]]
from lib import *
from state import row,rel
MO=ws_id('Manufacturing Orders'); LL='6ac327555e337edf2bf1bfaa'
def pages(ws,i,f):
    out=[]
    for p in range(1,8):
        x=s.api_call('Worksheet','GetRowRelationRows',{'worksheetId':ws,'rowId':i,'controlId':f,'pageIndex':p,'pageSize':200,'getWorksheet':False}); q=x if isinstance(x,list) else x.get('data',x); q=q if isinstance(q,list) else q.get('data') or []; out+=q
        if len(q)<200: break
    return out
sid=lambda v: json.loads(v)[0]['sid'] if v and v.startswith('[{') else ''
if __name__=='__main__':
  for w in W:
    q=s.api_call('Worksheet','GetFilterRows',{'worksheetId':MO,'viewId':MO,'appId':APP,'searchType':1,'status':1,'pageSize':5,'pageIndex':1,'keyWords':w,'filterControls':[],'sortControls':[],'isGetWorksheet':False}); q=q if isinstance(q,list) else q.get('data',q); q=q if isinstance(q,list) else q.get('data'); i=q[0]['rowid']; r=row(MO,i)
    print(w,'closed',r.get('6b2aae894c38d63d3e7f4aef'))
    for nm,f,ts in (('Lots Used','6b2e2dc1bb0a1fd6d9c6e88e',['6b200bba6833155b66a63a4e']),('Lots Made','6b2e2dc1bb0a1fd6d9c6e890',['6b200bba6833155b66a63a50','6b29ff3f3c113f17705ed3ff'])):
        have=[x['rowid'] for x in pages(MO,i,f)]; want=set()
        for t in ts:
            if sid(r.get(t)): want|={sid(x.get(LL)) for x in pages(TR,sid(r[t]),'6ac327555e337edf2bf1bfb5')}
        want.discard(''); print('  ',nm,len(have),'named,',len(set(have)),'different;',len(want),'on its lines; missing',len(want-set(have)),'too many',len(set(have)-want))
