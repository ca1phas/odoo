"""what HAP's word search looks at: counts only (only reads).  posx_words.py '<sheet>' '<words>' …"""
import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
def ask(ws,q,flt=None,size=200,**k):
    r=s.api_call('Worksheet','GetFilterRows',{'appId':APP,'worksheetId':ws,'viewId':ws,'searchType':1,'status':1,'pageIndex':1,'pageSize':size,'keyWords':q,'filterControls':flt or [],'sortControls':[],'isGetWorksheet':False,**k}); r=r.get('data',r) if 'resultCode' not in r else r
    return r
if __name__=='__main__':
    ws=ws_id(sys.argv[1]); w=Sheet(sys.argv[1],'E2E-POS-B9','posx'); t=next(c['controlId'] for c in w.controls if c.get('attribute')==1)
    for q in sys.argv[2:]:
        r=ask(ws,q); rows=r.get('data') or []; say(repr(q),'->',r.get('count'),'| code',r.get('resultCode'),'|',' ; '.join(sorted({str(x.get(t))[:60] for x in rows})[:4]))
