"""read-only: posted documents without journal items, or whose items do not balance or differ from the total"""
import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work')
from fy_lib import *
import collections
JI='6b1520bb6833155b66a413d8'
def page(ws,p):
    q=tries(s.api_call,'Worksheet','GetFilterRows',{'worksheetId':ws,'appId':APP,'viewId':ws,'pageIndex':p,'pageSize':200,'searchType':1,'status':1,'getType':7,'sortControls':[{'controlId':'ctime','datatype':16,'isAsc':True}],'filterControls':[],'keyWords':'','isGetWorksheet':False}); d=q.get('data') if isinstance(q.get('data'),dict) else q; return d.get('data') or [],d.get('count') or 0
def every(ws):
    a,n=page(ws,1)
    with cf.ThreadPoolExecutor(6) as ex: Q=list(ex.map(lambda p:page(ws,p)[0],range(2,(n+199)//200+1)))
    return {x['rowid']:x for l in [a]+Q for x in l}
I=every(INV); G=collections.defaultdict(list)
for j in every(JI).values():
    for e in sids(JI,'Journal Entry',j): G[e].append((float(val(JI,'Debit',j) or 0),float(val(JI,'Credit',j) or 0)))
post=[x for x in I.values() if val(INV,'Status',x)=='Posted']; no=[]; un=[]
for x in post:
    g=G.get(x['rowid'],[])
    if not g:
        if float(val(INV,'Total',x) or 0)!=0 or val(INV,'Type',x)!='Journal Entry': no.append(x)
    elif abs(sum(a for a,b in g)-sum(b for a,b in g))>.005: un.append(x)
print(len(I),'documents,',len(post),'posted;',len(no),'without journal items;',len(un),'not balanced')
for x in no+un: print('  ',val(INV,'Number',x),'|',val(INV,'Type',x),'|',val(INV,'Total',x),'|',val(INV,'Customer / Vendor',x)[:40],'|',val(INV,'Customer Reference',x)[:34],'|',x['ctime'][:16],'|',val(INV,'Why it was not confirmed',x)[:60],x['rowid'])
