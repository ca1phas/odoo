import json,sys,os,time,subprocess
p='/tmp/claude-0/s/904649822862/scratchpad/uat/recheck/finb.json'
d=json.load(open(p)) if os.path.exists(p) else {"module":"finb","checks":[]}
n=json.load(sys.stdin); n["at"]=subprocess.check_output(['date','+%H:%M'],env={**os.environ,'TZ':'Asia/Kuala_Lumpur'},text=True).strip()
d["checks"]=[c for c in d["checks"] if c["id"]!=n["id"]]+[n]; json.dump(d,open(p,'w'),indent=1,ensure_ascii=False); print([c["id"]+' '+c["result"] for c in d["checks"]])
