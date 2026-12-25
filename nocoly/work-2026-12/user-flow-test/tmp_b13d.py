from fixlib import *
import fixlib; _fn=fixlib._fn
i='6b152b6c406cffbe8acf6637'
ns=_fn.summarize_flow_nodes(_fn.get_nodes(s,i),i)['nodes']
for n in ns:
    if n['name'] in ('Work out the journal items','Every tax'):
        d=_fn.get_node_detail(s,i,n['id'],n['type'])
        if n['name'].startswith('Work'): 
            c=d.get('code') or ''
            if '\n' not in c:
                c=base64.b64decode(c).decode()
            open('tmp_bookcode.js','w').write(c)
            print([(x['name'],x['value']) for x in d['inputDatas'] if x['name'][0]=='t'])
        else: print(json.dumps({k:d[k] for k in ('filters','sorts','numberFieldValue','number','actionId','appId') if k in d},ensure_ascii=False)[:1200])
