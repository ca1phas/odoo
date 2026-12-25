"""rep.py: read-only. lines(report id) -> Report Lines rows; led() -> fresh ledger lists. Uses the pull of ../fin"""
import sys,json,collections
sys.argv=[sys.argv[0]]; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/fin')
import pull as P
D=P.OUT; S=lambda: json.load(open('/tmp/claude-0/s/904649822862/scratchpad/finb/s.json'))
f=lambda v: float(str(v).replace(',','') or 0) if v not in ('',None,False,True) else 0.0
rid=lambda v: v[0]['id'] if isinstance(v,list) and v else None
nm=lambda v: v[0]['name'] if isinstance(v,list) and v else ''
def get(*n):
    with P.cf.ThreadPoolExecutor(6) as ex: list(ex.map(P.pull,n))
    return [json.load(open(D+x+'.json')) for x in n]
def lines(ids):
    """rows of Report Lines that belong to any of these reports"""
    r=json.load(open(D+'Report Lines.json')); R=['Statement of','Balances of','Aged of','Return of','Workings of','Compared of','Ledger of']
    return [x for x in r if any(rid(x.get(k)) in ids for k in R)]
