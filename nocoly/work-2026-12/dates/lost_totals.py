"""Every total that feeds another total (the place where a value can get lost), compared with the records it adds up.  Read only."""
import sys,json,collections,concurrent.futures as cf,time; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat'); sys.argv=['x']+sys.argv[1:]
src=open('/tmp/claude-0/s/904649822862/scratchpad/dates/levels.py').read().split("print(len([1 for c")[0]; exec(src)
from fixlib import *
FEED=set()
def feeders(ws,cid,deep=0):
    c=F.get((ws,cid)); 
    if not c or deep>8: return
    if c['type']==37: FEED.add((ws,cid)); return
    if c['type']==30:
        r=rel(ws,c); r and feeders(r.get('dataSource'),c.get('sourceControlId'),deep+1); return
    if c['type'] in(31,53,32):
        for x in set(IDS.findall(json.dumps(c.get('dataSource') or '')+json.dumps((c.get('advancedSetting') or {}).get('defaultfunc') or ''))):
            if x!=cid: feeders(ws,x,deep+1)
for n,w,name,cid,v in out:
    ws=[k for k in F if k[1]==cid][0][0]; c=F[(ws,cid)]; r=rel(ws,c); feeders(r['dataSource'],c['sourceControlId'])
def page(ws,p):
    for k in range(4):
        try: q=s.api_call('Worksheet','GetFilterRows',{'worksheetId':ws,'appId':APP,'viewId':ws,'pageIndex':p,'pageSize':200,'searchType':1,'status':1,'getType':7,'sortControls':[{'controlId':'ctime','datatype':16,'isAsc':True}],'filterControls':[],'keyWords':''}); d=q.get('data',q); return (d.get('data') if isinstance(d,dict) else d) or [],(q.get('count') or (d.get('count') if isinstance(d,dict) else 0) or 0)
        except Exception as e: err=e; time.sleep(1+k)
    raise err
ROWS={}
def every(ws):
    if ws not in ROWS:
        a,n=page(ws,1); P=(n+199)//200
        with cf.ThreadPoolExecutor(6) as ex: R=list(ex.map(lambda p:page(ws,p)[0],range(2,P+1)))
        ROWS[ws]={x['rowid']:x for l in [a]+R for x in l}
    return ROWS[ws]
num=lambda v:float(v) if v not in(None,'') else 0.0
if __name__=='__main__':
    for ws,cid in sorted(FEED,key=lambda k:(W[k[0]],F[k]['controlName'])):
        c=F[(ws,cid)]; r=rel(ws,c); w=r['dataSource']; f=json.loads((c.get('advancedSetting') or {}).get('filters') or '[]'); src=F.get((w,c.get('sourceControlId')))
        print(W[ws],'›',c['controlName'],cid,'| through',r['controlName'],'->',W.get(w),'›',src and src['controlName'],'| agg',c.get('enumDefault'),'| back field',r.get('sourceControlId'),'| filter',[(F.get((w,x['controlId']),{}).get('controlName'),x['filterType'],x.get('values'),x.get('value'),x['spliceType']) for g in f for x in (g.get('groupFilters') or [g])][:4])
