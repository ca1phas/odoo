from fixlib import *
f=Flow('6b200c3e7550ca82e61f0a0a','MRP-B18','mrp')
try:
    f.show()
    for i,r in f.nodes.items():
        d=f.d(i); print('---',d['name'],r['type'],r.get('actionId'))
        print(json.dumps({k:d.get(k) for k in ('triggerId','assignFieldIds','executeType','fields')},ensure_ascii=False)[:900])
        for k in ('operateCondition','conditions','filters'):
            if d.get(k): print(k,json.dumps(d[k],ensure_ascii=False)[:2500])
finally: unlock('6b200c3e7550ca82e61f0a0a')
