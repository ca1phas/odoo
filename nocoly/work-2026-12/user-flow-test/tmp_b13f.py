from fixlib import *
import fixlib
_fn=fixlib._fn; S=fixlib.s; import glob
# any published flow with a 13/401 step reading Taxes
for i in ['6aab44254f2a99acac0f026f','6ab60da594093ab76b0e11fd','6aab447416473257ad590b41']:
    for n in _fn.summarize_flow_nodes(_fn.get_nodes(S,i),i)['nodes']:
        if n['type']==13:
            d=_fn.get_node_detail(S,i,n['id'],13)
            print(i,n['name'],d.get('actionId'),d.get('appId'),json.dumps({k:v for k,v in d.items() if k in('selectNodeId','fields','sorts','execute','executeType','findFields','filters')},ensure_ascii=False)[:500])
