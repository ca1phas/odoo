exec(open('/tmp/claude-0/s/904649822862/scratchpad/uat/tmp-mrp/bl.py').read())
from fixlib import _keys
W=optkeys('Work Orders','Status')['Waiting Another Operation']; U=Sheet('Work Orders','MRP-B3','mrp'); lock(U.id,'MRP-B3','mrp')
try:
    b=U.button('Start'); bk=U._backup('button',b); old=copy.deepcopy(b); g=b['filters'][0]['groupFilters']
    if not any(W in x['values'] for x in g):
        g.append({**copy.deepcopy(g[0]),'values':[W],'value':json.dumps([W])}); r=_ws.save_button(s,U.id,b,btn_id=b['btnId'],app_id=APP); print(str(r)[:120])
        change_log(kind='button',id=b['btnId'],name='Work Orders: Start',finding='MRP-B3',lane='mrp',what='also offered while the work order waits for the one before',before=bk)
    print(_keys(old,U.button('Start'))[:8])
finally: unlock(U.id)
