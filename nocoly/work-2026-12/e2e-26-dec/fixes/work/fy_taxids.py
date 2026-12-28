"""read-only: invoice lines with a tax and no Tax ids (all documents), and posted documents without journal items"""
import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work')
from fy_lib import *
import collections
def page(ws,p,flt=()):
    q=tries(s.api_call,'Worksheet','GetFilterRows',{'worksheetId':ws,'appId':APP,'viewId':ws,'pageIndex':p,'pageSize':200,'searchType':1,'status':1,'getType':7,'sortControls':[{'controlId':'ctime','datatype':16,'isAsc':True}],'filterControls':list(flt),'keyWords':'','isGetWorksheet':False}); d=q.get('data') if isinstance(q.get('data'),dict) else q; return d.get('data') or [],d.get('count') or 0
def every(ws,flt=()):
    a,n=page(ws,1,flt)
    with cf.ThreadPoolExecutor(6) as ex: Q=list(ex.map(lambda p:page(ws,p,flt)[0],range(2,(n+199)//200+1)))
    return {x['rowid']:x for l in [a]+Q for x in l}
f=lambda n,t: {'controlId':ct(LINES,n)['controlId'],'dataType':ct(LINES,n)['type'],'spliceType':1,'filterType':t,'dynamicSource':[],'values':[],'value':''}
L=every(LINES,[f('Taxes',8),f('Tax ids',7)]); print(len(L),'lines with a tax and no Tax ids')
def docs(rows_):
    o=collections.Counter()
    for x in rows_: o[(val(LINES,'Invoice',x) or 'no document')]+=1
    return o
print([(val(LINES,'Invoice',x)[:24],val(LINES,'Label',x)[:30],val(LINES,'Taxes',x)[:30],x['ctime'][5:16]) for x in list(L.values())[-25:]])
