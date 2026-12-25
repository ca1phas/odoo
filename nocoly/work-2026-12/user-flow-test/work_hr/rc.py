import json,sys,datetime
f='recheck/hr.json'
try: d=json.load(open(f))
except FileNotFoundError: d={"module":"hr","checks":[]}
i,res,c,seen,*recs=sys.argv[1:]
d['checks']=[x for x in d['checks'] if x['id']!=i]+[{"id":i,"result":res,"cause_ok":c,"seen":seen[:200],"records":recs,"at":(datetime.datetime.now(datetime.UTC)+datetime.timedelta(hours=8)).strftime('%H:%M')}]
json.dump(d,open(f,'w'),ensure_ascii=False,indent=1); print(len(d['checks']),len(seen))
