import json,sys,datetime,os
f='/tmp/claude-0/s/904649822862/scratchpad/uat/recheck/wmsb.json'
d=json.load(open(f)) if os.path.exists(f) else {"module":"wmsb","checks":[]}
c=json.load(sys.stdin); c['at']=(datetime.datetime.utcnow()+datetime.timedelta(hours=8)).strftime('%H:%M')
d['checks']=[x for x in d['checks'] if x['id']!=c['id']]+[c]; json.dump(d,open(f,'w'),ensure_ascii=False,indent=1); print(len(d['checks']))
