import json,sys
from fixlib import *
from hap_cli.core import flow_node as fn
from fixlib import _clean,_canon
def show(wid,names=None,cut=1100):
  raw=fn.get_nodes(s,wid); rows=[r for r in fn.summarize_flow_nodes(raw,wid)['nodes'] if not r.get('detached')]
  for r in rows:
    if names and r['name'] not in names: continue
    d=fn.get_node_detail(s,wid,r['id'],r['type']); d=_clean(d.get('data',d))
    if d.get('fields') and r['type']!=0:
      print('##',r['name'],r['id'],'type',r['type'],'sel',d.get('selectNodeId'),'app',d.get('appId'),'act',d.get('actionId'))
      for f in d['fields']: print('   ',f.get('fieldName') or '',f['fieldId'],f['type'],'|',repr(f.get('fieldValue'))[:120],'|',f.get('nodeId'),f.get('fieldValueId'),f.get('fieldValueName'),f.get('isClear') or '')
    else: print('##',r['name'],r['id'],r['type'],json.dumps(_canon(d),ensure_ascii=False)[:cut])
if __name__=='__main__': show(sys.argv[1],sys.argv[2].split('|') if len(sys.argv)>2 and sys.argv[2] else None,int(sys.argv[3]) if len(sys.argv)>3 else 1100)
