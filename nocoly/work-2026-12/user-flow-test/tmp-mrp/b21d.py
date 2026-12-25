import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
from fixlib import _keys
from hap_cli.core import worksheet as W
U=Sheet('Unbuild Orders','MRP-B21','mrp'); lock(U.id,'MRP-B21','mrp')
try:
    b=U.button('Unbuild'); bk=U._backup('button',b); old=copy.deepcopy(b); st=b['filters'][0]
    base={**st,'values':[],'value':'','spliceType':2}
    grp=lambda l:{**st,'controlId':'','dataType':1,'filterType':0,'spliceType':1,'values':[],'value':'','isGroup':True,'groupFilters':l}
    T,L='6b2de9a24c38d63d3e83c093','6b2de9a24c38d63d3e83c091'
    if not st.get('isGroup'):
        b['filters']=[grp([st]),grp([{**base,'controlId':T,'dataType':11,'filterType':51,'values':['ac619023-8512-466e-8c6f-6cba5e2eebe5']},{**base,'controlId':T,'dataType':11,'filterType':7},{**base,'controlId':L,'dataType':29,'filterType':8}])]
        r=W.save_button(s,U.id,b,btn_id=b['btnId'],app_id=APP); print(str(r)[:200])
    n=U.button('Unbuild'); print(_keys(old,n)[:12]); print([(g['spliceType'],[(x['controlId'][-4:],x['filterType'],x['spliceType'],x['values']) for x in g['groupFilters']]) for g in n['filters']])
    change_log(kind='button',id=b['btnId'],name='Unbuild',finding='MRP-B21',lane='mrp',what='offered only when a tracked product names its lot',before=bk)
finally: unlock(U.id)
