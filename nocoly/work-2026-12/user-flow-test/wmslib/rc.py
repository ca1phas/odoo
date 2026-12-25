import json,sys,os,time
f='recheck/wms.json'; d=json.load(open(f)) if os.path.exists(f) else {"module":"wms","checks":[]}
i,r,c,s,*rec=sys.argv[1:]
d['checks']=[x for x in d['checks'] if x['id']!=i]+[{"id":i,"result":r,"cause_ok":c,"seen":s,"records":rec,"at":time.strftime('%H:%M',time.gmtime(time.time()+8*3600))}]
json.dump(d,open(f,'w'),ensure_ascii=False,indent=1); print(len(d['checks']),'saved')
