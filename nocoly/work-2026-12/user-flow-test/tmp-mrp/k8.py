exec(open('/tmp/claude-0/s/904649822862/scratchpad/uat/tmp-mrp/bl.py').read())
from fixlib import _keys
M=Sheet('Manufacturing Orders','MRPB-G1','mrp'); lock(M.id,'MRPB-G1','mrp')
try:
    b=M.button('Plan'); bk=M._backup('button',b); old=copy.deepcopy(b); n=0
    for g in b['filters']:
        for x in g['groupFilters']:
            if x['controlId']=='6b2ac73fbb0a1fd6d9c22c43': x['controlId']='6b2e40be4c38d63d3e8408f1'; n+=1
    assert n==1; r=_ws.save_button(s,M.id,b,btn_id=b['btnId'],app_id=APP); print(str(r)[:100])
    change_log(kind='button',id=b['btnId'],name='Manufacturing Orders: Plan',finding='MRPB-G1',lane='mrp',what='offered while a work order can still be planned',before=bk)
    print(_keys(old,M.button('Plan'))[:8])
finally: unlock(M.id)
