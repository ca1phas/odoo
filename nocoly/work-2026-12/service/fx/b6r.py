import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
P={'Contracts':('6b2039887b41a95eb722cbc6','6b2df1d23c113f1770641247'),'Services':('6b203992a62994a5e39a5335','6b2df1d4bb0a1fd6d9c6bc93')}
def rows(n):
    r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':ws_id(n),'viewId':ws_id(n),'appId':APP,'pageSize':200,'pageIndex':1,'status':1,'filterControls':[],'sortControls':[],'keyWords':'','isGetWorksheet':False}); d=r.get('data',r); return d.get('data') if isinstance(d,dict) else d
def link(x): 
    v=x or '[]'; v=json.loads(v) if isinstance(v,str) else v; return [i.get('sid') or i for i in v]
if __name__=='__main__':
    k=int(sys.argv[1])
    for n,(ve,lu) in P.items():
        todo=[r for r in rows(n) if not r.get(lu) and link(r.get(ve))][:k]
        for r in todo:
            c=['hap','--profile','nocoly','worksheet','record','update',ws_id(n),r['rowid'],'-a',APP,'--ignore-rules','--no-workflow','--fields-json',json.dumps([{'id':ve,'value':link(r[ve])}])]
            p=subprocess.run(c,capture_output=True,text=True); 
            if p.returncode: print(n,r['rowid'],(p.stdout+p.stderr)[:300])
        time.sleep(4); after=rows(n); print(n,'done',len(todo),[(r['rowid'][:8],r.get(lu)) for r in after][:40], 'no vehicle',sum(not link(r.get(ve)) for r in after))
