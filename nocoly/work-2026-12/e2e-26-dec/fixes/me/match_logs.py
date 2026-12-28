"""E2E-FIN-B8: the matching number every journal item had before Unreconcile emptied it (read only) → /dev/shm/olds.json"""
import sys,json,os,time,concurrent.futures as cf; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
M,D,C='6b15fb0d6833155b66a41c9b','6b15fb0d6833155b66a41c9c','6b15fb0d6833155b66a41c9d'; i=ws_id('Journal Items'); J=json.load(open('/dev/shm/ji.json')); P='/dev/shm/olds.json'; O=json.load(open(P)) if os.path.exists(P) else {}
T=[r['rowid'] for r in J if (float(r.get(D) or 0) or float(r.get(C) or 0)) and not r.get(M) and r['rowid'] not in O]; print(len(T),'to read',flush=True)
def one(x):
    for k in range(3):
        try:
            d=s.api_call('Worksheet','GetWorksheetOperationLogs',{'worksheetId':i,'rowId':x,'pageIndex':1,'pageSize':50,'objectType':2,'filterUniqueIds':[],'operatorIds':[],'controlIds':[M]}); d=d.get('data',d); h=[]
            for l in d.get('logs') or []:
                c=l['operatContent']
                for y in c.get('logData') or []:
                    if y.get('id')==M: h.append((c['createTime'],y.get('oldValue') or '',y.get('newValue') or '',re.sub('<[^>]+>','',(l.get('opeartorInfo') or {}).get('fullname') or '')))
            return x,h
        except Exception as e: time.sleep(1+k)
    return x,None
t=time.time()
with cf.ThreadPoolExecutor(14) as p:
    for n,(x,h) in enumerate(p.map(one,T),1):
        if h is not None: O[x]=h
        if n%200==0: json.dump(O,open(P,'w')); print(n,int(time.time()-t),'s',flush=True)
json.dump(O,open(P,'w')); print('done',len(O),int(time.time()-t),'s')
