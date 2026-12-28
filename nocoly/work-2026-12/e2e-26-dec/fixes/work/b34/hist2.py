"""Histogram of the runs in a file of runs.py: per workflow per minute (start of the run), only titles that contain a text; and how long the runs took."""
import json,sys,collections,datetime
f,grep=sys.argv[1],sys.argv[2] if len(sys.argv)>2 else ''; mn=int(sys.argv[3]) if len(sys.argv)>3 else 20
D=json.load(open(f)); P=lambda t: datetime.datetime.strptime(t,'%Y-%m-%d %H:%M:%S')
mins=sorted({x['createDate'][11:16] for w in D for x in w['runs']})
print('minutes',mins[0],'to',mins[-1],len(mins))
rows=[]
for w in D:
    r=[x for x in w['runs'] if grep.lower() in (x.get('title') or '').lower()]
    if len(r)<mn: continue
    c=collections.Counter(x['createDate'][11:16] for x in r); du=sorted((P(x['completeDate'])-P(x['createDate'])).total_seconds() for x in r if x.get('completeDate'))
    rows.append((min(x['createDate'] for x in r),w['name'],len(r),c,du))
for t,n,k,c,du in sorted(rows): print(f"{t[11:]} {k:4} {n[:58]:58} "+' '.join(f"{m[3:]}:{c[m]}" for m in mins if c[m])+f" | s median {du[len(du)//2]:.0f} max {du[-1]:.0f} sum {sum(du):.0f}")
