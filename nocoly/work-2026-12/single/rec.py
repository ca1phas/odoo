import json,sys,time,os
f='/tmp/claude-0/s/904649822862/scratchpad/uat/recheck/project.json'
d=json.load(open(f)); i,r,c,s,rec=sys.argv[1:6]
t=time.strftime('%H:%M',time.gmtime(time.time()+8*3600))
d['checks']=[x for x in d['checks'] if x['id']!=i]+[dict(id=i,result=r,cause_ok=c,seen=s,records=rec.split(',') if rec else [],at=t)]
json.dump(d,open(f,'w'),indent=1,ensure_ascii=False); print(len(d['checks']))
