"""Read-only: the history of a record, one line per entry.   log.py orders|lines|moves|transfers <row id or order number> [from HH:MM] [to HH:MM]"""
from lib import *; import re
WS={'orders':ORDERS,'lines':LINES,'moves':MOVES,'transfers':TRANS}
def find(no):
    d=s.api_call('Worksheet','GetFilterRows',{'worksheetId':ORDERS,'viewId':ORDERS,'appId':APP,'pageIndex':1,'pageSize':3,'status':1,'keyWords':no,'filterControls':[],'searchType':1,'notGetTotal':True}); d=d.get('data',d); d=d if isinstance(d,list) else d['data']; return d[0]
def full(ws,rid,maxp=30):
    out=[]
    for p in range(1,maxp):
        d=s.api_call('Worksheet','GetWorksheetOperationLogs',{'worksheetId':ws,'rowId':rid,'pageIndex':p,'pageSize':100,'objectType':2}); d=d.get('data',d); l=d.get('logs') or []; out+=l
        if len(l)<100: break
    r=[]
    for g in out:
        c=g.get('operatContent') or g; who=re.sub('<[^>]+>','',(g.get('opeartorInfo') or {}).get('fullname',''))
        r.append((c.get('createTime') or '',who,c.get('type'),[(e['name'],str(e.get('oldText') or e.get('oldValue') or ''),str(e.get('newText') or e.get('newValue') or '')) for e in c.get('logData') or []]))
    return sorted(r,key=lambda t:t[0])
if __name__=='__main__':
    ws=WS[sys.argv[1]]; rid=sys.argv[2]; rid=find(rid)['rowid'] if re.fullmatch(r'S\d+',rid) else rid; a=sys.argv[3] if len(sys.argv)>3 else ''; b=sys.argv[4] if len(sys.argv)>4 else '99'
    prev=None; n=0
    for t,who,ty,e in full(ws,rid):
        if t[11:16]<a or t[11:16]>b: continue
        k=(who,str([(x[0],x[2][:46]) for x in e])[:330])
        if prev and k==prev[1]: n+=1; continue
        if n: print(f'          … {n} more like it')
        n=0; print(t[11:19],who[:62],'|',k[1]); prev=(t,k)
    if n: print(f'          … {n} more like it')
