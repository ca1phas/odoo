import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
from hap_cli.core import flow_node as fn
W=[w for w in json.load(open('snap/wfindex.json')) if w['on'] and w['ws'] in('Transfer','Stock Moves','Stock Move Lines','Lots / Serial Numbers','Lots','Lot/Serial Numbers')]
def one(w):
    out=[]
    try:
        raw=fn.get_nodes(s,w['id'])
        for r in fn.summarize_flow_nodes(raw,w['id'])['nodes']:
            if r['type'] in(1,): continue
            d=fn.get_node_detail(s,w['id'],r['id'],r['type']); d=d.get('data',d); d={k:v for k,v in d.items() if k not in HEAVY}
            rel={k:d.get(k) for k in('inputDatas','filters','conditions')}; t=json.dumps(rel); fw=[x for x in d.get('fields') or [] if x.get('fieldId')=='6ac3239c0e590eb436fe2de9' and (x.get('fieldValue') or x.get('fieldValueId'))]
            fr=[x for x in d.get('fields') or [] if '6ac3239c0e590eb436fe2de9' in str(x.get('fieldValue'))+str(x.get('fieldValueId'))]
            if '6ac3239c0e590eb436fe2de9' in t or fw or fr: out.append((r['name'],r['type'],'R' if '2de9' in t or fr else '', 'W' if fw else ''))
    except Exception as e: out.append(('ERR',str(e)[:50]))
    return w,out
W=[w for w in W if re.search(r'(?i)valid|lot|post|quant|serial|receipt|ledger|line',w['name'])]; print(len(W),flush=True)
with cf.ThreadPoolExecutor(20) as ex:
    for w,o in ex.map(one,W):
        if o: print(w['ws'],'|',w['name'],w['id'],o[:5],flush=True)
