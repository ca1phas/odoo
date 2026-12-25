import json,os,sys,datetime
f='/tmp/claude-0/s/904649822862/scratchpad/uat/recheck/purchase.json'
d=json.load(open(f)) if os.path.exists(f) else {"module":"purchase","checks":[]}
at=(datetime.datetime.utcnow()+datetime.timedelta(hours=8)).strftime('%H:%M')
for x in json.load(sys.stdin):
    i,r,c,s,rec=x; s=s[:200]; d['checks']=[y for y in d['checks'] if y['id']!=i]+[dict(id=i,result=r,cause_ok=c,seen=s,records=rec,at=at)]
json.dump(d,open(f,'w'),ensure_ascii=False,indent=1); print(len(d['checks']))
