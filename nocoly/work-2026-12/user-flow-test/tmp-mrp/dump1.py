import sys,json; ids=sys.argv[1:]; sys.argv=['x']; exec(open('/tmp/claude-0/s/904649822862/scratchpad/uat/tmp-mrp/bl.py').read())
p='tmp-mrp/live.json'; L=json.load(open(p))
for w in ids:
    i=wf_info(w); out=[]
    for r in [x for x in _fn.summarize_flow_nodes(_fn.get_nodes(s,w),w)['nodes'] if not x.get('detached')]:
        d=_fn.get_node_detail(s,w,r['id'],r['type']); d={k:v for k,v in d.get('data',d).items() if k not in('flowNodeMap','controls')}
        if d.get('code') and r['type']==14:
            try: d['code']=base64.b64decode(d['code'],validate=True).decode()
            except Exception: pass
        out.append(dict(name=r['name'],id=r['id'],type=r['type'],action=r.get('action'),depth=r['depth'],d=d))
    L[w]=dict(name=i['name'],ws='',on=i['on'],nodes=out); print(i['name'],i['last'],i['by'],i['status'])
json.dump(L,open(p,'w'),ensure_ascii=False)
