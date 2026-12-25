import subprocess,time,collections,sys
def snap():
    d={}
    for l in subprocess.run(['ps','-eo','pid,ppid,cputimes,rss,args'],capture_output=True,text=True).stdout.splitlines()[1:]:
        p,pp,c,r,a=l.split(None,4); d[int(p)]=(int(pp),float(c),int(r),a)
    return d
def ticks(p):
    try: s=open(f'/proc/{p}/stat').read().rsplit(')',1)[1].split(); return int(s[11])+int(s[12])
    except Exception: return None
P=snap(); T={p:ticks(p) for p in P}; time.sleep(8); Q={p:ticks(p) for p in P}
def owner(p):
    n=0
    while p in P and n<12:
        a=P[p][3]
        if 'lib/daemon.js' in a: return 'browser '+a.split()[2]
        p=P[p][0]; n+=1
    return None
C=collections.Counter(); M=collections.Counter()
for p in P:
    if T[p] is None or Q[p] is None: continue
    o=owner(p) or ('claude' if P[p][3].startswith(('claude','/opt/node22/bin/claude')) else 'other '+P[p][3].split()[0].split('/')[-1]); C[o]+=(Q[p]-T[p])/8; M[o]+=P[p][2]/1024
for o,c in C.most_common(18): print(f'{o:22}{c:6.0f}% cpu {M[o]:7.0f} MB')
