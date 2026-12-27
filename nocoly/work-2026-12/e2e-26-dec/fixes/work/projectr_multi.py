"""where does a filter compare with the records of a list step, or with a result of a code step? (read only, from health/wfd)"""
import json,glob,os,collections
I={w['id']:w for w in json.load(open('snap/wfindex.json'))}
d=json.load(open('health/wfd/6b2b7e2bfde3866cd807f8ce.json')); n=d['nodes']; print(type(n), (n[0] if isinstance(n,list) else list(n.items())[0]).__repr__()[:300]); print(list(d['det'])[:3])
hits=collections.defaultdict(list)
def conds(o):
    if isinstance(o,dict):
        if 'conditionId' in o and 'conditionValues' in o: yield o
        for v in o.values(): yield from conds(v)
    elif isinstance(o,list):
        for v in o: yield from conds(v)
for f in glob.glob('health/wfd/*.json'):
    d=json.load(open(f)); N=d['nodes']; N={x['id']:x for x in (N if isinstance(N,list) else N.values())}
    for i,x in d['det'].items():
        t=N.get(i,{}).get('typeId')
        if t not in (7,9,13,6): continue
        for c in conds(x.get('filters') or []):
            for v in c.get('conditionValues') or []:
                if not isinstance(v,dict): continue
                src=N.get(v.get('nodeId') or '',{})
                if src.get('typeId') in (13,14):
                    hits[(t,x.get('actionId'),src['typeId'],c.get('filedTypeId'),c.get('conditionId'),v.get('controlId') if v.get('controlId')=='rowid' else 'field')].append((os.path.basename(f)[:-5],N[i]['name'],d['name']))
for k,v in sorted(hits.items(),key=lambda x:-len(x[1])): print(k,len(v),v[0][:3])
