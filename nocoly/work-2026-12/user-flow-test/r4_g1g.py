from fixlib import *
import glob
hit=None
for p in glob.glob('fixes/backup/*.json'):
    try: d=json.load(open(p))
    except Exception: continue
    if not isinstance(d,dict) or 'details' not in d: continue
    for i,x in d['details'].items():
        if 'pushType' in x and x.get('content'): hit=hit or (d['info']['name'],i,x); print(d['info']['name'],x.get('name'),x['pushType'],x.get('promptType'),x.get('duration'),str(x.get('content'))[:90]); 
print(json.dumps(hit,ensure_ascii=False)[:1500])
