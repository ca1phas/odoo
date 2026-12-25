"""python3 lb/pm.py <button> <from index> <to index> [gap ms]   press a button on receipts of lb/recs.json, one tab each"""
import sys,json,subprocess
R=json.load(open('lb/recs.json')); b,a,z=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); gap=sys.argv[4] if len(sys.argv)>4 else '0'
ids=[r[1] for r in R[a:z]]
js=open('lb/many.js').read()+f"\nconst RR=await many({json.dumps(ids)},{json.dumps(b)},{gap}); log(JSON.stringify(RR.pressed), JSON.stringify(RR.out)); for(const t of RR.left) await t.p.close().catch(()=>{{}});\n"
r=subprocess.run(['./e','-t','95','wms'],input=js,capture_output=True,text=True); print(r.stdout[-1500:],r.stderr[-300:])
