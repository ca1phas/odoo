import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat'); 
from fixlib import *
import collections
def rows(ws):
    out=[]; i=0
    while True:
        i+=1; r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':ws,'appId':APP,'viewId':ws,'pageSize':200,'pageIndex':i,'filterControls':[],'searchType':1,'status':1})
        d=r.get('data',r); d=d.get('data',d) if isinstance(d,dict) else d; out+=d
        if len(d)<200: return out
if __name__=='__main__':
    R=rows('6b200b8a6833155b66a63a1a'); print(len(R),collections.Counter(str(x.get('6b2e23fbbb0a1fd6d9c6e11d')) for x in R)); e=[x for x in R if not x.get('6b2e23fbbb0a1fd6d9c6e11d')]; print([str(x.get('6b200b8a050e3b2a11d0d377'))[:120] for x in e[:4]])
