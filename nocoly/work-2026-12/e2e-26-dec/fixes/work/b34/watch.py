"""Watches an order from Confirm to a reserved delivery.  watch.py <order number> <minutes>"""
from log import *
T_ST=fid(TRANS,'Status',11); T_SO='6ac313b75e337edf2bf1ba17'; M_TR='6ac327555e337edf2bf1bf5c'; ST={o['key']:o['value'] for o in F(TRANS)[T_ST]['options']}
o=find(sys.argv[1]); E=time.time()+float(sys.argv[2])*60; last=None; n0=json.loads('[]')
N=int(sys.argv[3]) if len(sys.argv)>3 else None
while time.time()<E:
    t=rows(TRANS,[rel(T_SO,o['rowid'])],5); now=(dt.datetime.utcnow()+dt.timedelta(hours=8)).strftime('%H:%M:%S')
    if t:
        n=s.api_call('Worksheet','GetFilterRowsTotalNum',{'worksheetId':MOVES,'viewId':MOVES,'appId':APP,'filterControls':[rel(M_TR,t[0]['rowid'])],'keyWords':'','searchType':1,'status':1,'getType':1}); n=n.get('data') if isinstance(n,dict) else n
        k=(n,ST.get((json.loads(t[0].get(T_ST) or '[""]') or [''])[0]))
        if k!=last: print(now,'operations',k[0],'|',k[1],flush=True); last=k
        if k[1] in ('Ready','Done') : break
    time.sleep(12)
