import json,sys,os,datetime
p='/tmp/claude-0/s/904649822862/scratchpad/uat/recheck/crm.json'
d=json.load(open(p)) if os.path.exists(p) else {"module":"crm","checks":[]}
for l in sys.stdin:
    l=l.strip()
    if not l: continue
    i,res,cok,seen,recs=[x.strip() for x in (l.split('|')+[''])[:5]]
    d['checks']=[c for c in d['checks'] if c['id']!=i]
    d['checks'].append({"id":i,"result":res,"cause_ok":cok,"seen":seen,"records":[r for r in recs.split(';') if r],"at":(datetime.datetime.utcnow()+datetime.timedelta(hours=8)).strftime('%H:%M')})
json.dump(d,open(p,'w'),ensure_ascii=False,indent=1); print(len(d['checks']))
