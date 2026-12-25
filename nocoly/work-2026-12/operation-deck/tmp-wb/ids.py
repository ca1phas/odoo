#!/usr/local/bin/python3.13
# ids.py "Worksheet" "title starts with" ... -> row ids from the cache
import json,sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/deck/tmp-wb'); import rows as R
w=sys.argv[1]; t=next(c for c in R.meta(w) if c.get('attribute')==1)['controlId']; d=json.load(open(R.R+w+'.json'))
for q in sys.argv[2:]: print(q,'=',[r['rowid'] for r in d if str(r.get(t) or '').startswith(q)][:3])
