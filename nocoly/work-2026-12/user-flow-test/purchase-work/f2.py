import sys; sys.path.insert(0,'.')
from fixlib import *
from fixlib import _fn,_wf,_clean,_ws
PO=ws_id('Purchase Orders'); SRC='6b2a8ad7ffa867db9166ae7f'
def rows(w): return _fn.summarize_flow_nodes(_fn.get_nodes(s,w),w)['nodes']
def det(w,i,t): d=_fn.get_node_detail(s,w,i,t); return _clean(d.get('data',d))
W=Sheet('Purchase Orders','PURCHASE-B2','purchase')
if not any(b['name']=='Print RFQ' for b in W.buttons()):
    old=W.buttons(); W._backup('buttons',old)
    d={k:v for k,v in W.button('Send RFQ').items() if k not in('btnId','updateTime','updateAccountId')}
    d.update(name='Print RFQ',clickType=1,confirmMsg='',sureName='',cancelName='',enableConfirm=False,workflowType=1,workflowId='',desc='Downloads this request for quotation as a PDF, to print or hand over. The request then reads RFQ Sent.')
    r=_ws.save_button(s,PO,d,app_id=APP); print(json.dumps(r)[:300])
b=W.button('Print RFQ'); print(b['btnId'],b['clickType'],b['desc'])
p=_ws.get_process_by_trigger_id(s,PO,b['btnId']); print(json.dumps(p)[:500])
json.dump(p,open('purchase-work/f2p.json','w'))
