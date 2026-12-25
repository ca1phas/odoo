#!/usr/bin/env python3
"""add_fin.py ID result cause_ok "seen" "rec1;rec2" : adds one check to recheck/finance.json"""
import json,sys,os,datetime
p='/tmp/claude-0/s/904649822862/scratchpad/uat/recheck/finance.json'
d=json.load(open(p)) if os.path.exists(p) else {"module":"finance","checks":[]}
i,r,c,s,rec=sys.argv[1:6]
d['checks']=[x for x in d['checks'] if x['id']!=i]+[{"id":i,"result":r,"cause_ok":c,"seen":s,"records":[x for x in rec.split(';') if x],"at":(datetime.datetime.utcnow()+datetime.timedelta(hours=8)).strftime('%H:%M')}]
json.dump(d,open(p,'w'),ensure_ascii=False,indent=1); print(len(d['checks']),'saved')
