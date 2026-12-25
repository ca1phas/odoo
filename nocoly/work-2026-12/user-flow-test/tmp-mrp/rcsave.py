#!/usr/bin/env python3
# rcsave.py ID result cause seen rec,rec
import json,sys,os,datetime
f='recheck/mrp.json'
d=json.load(open(f)) if os.path.exists(f) else {"module":"mrp","checks":[]}
i,r,c,s,rec=sys.argv[1:6]
now=(datetime.datetime.now(datetime.timezone.utc)+datetime.timedelta(hours=8)).strftime('%H:%M')
d['checks']=[x for x in d['checks'] if x['id']!=i]+[{"id":i,"result":r,"cause_ok":c,"seen":s,"records":[x for x in rec.split(',') if x],"at":now}]
json.dump(d,open(f,'w'),ensure_ascii=False,indent=1)
