"""pairs of reservations of one transfer that ran at the same time"""
import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat/lb')
from dur import rows,P
import collections
since=sys.argv[1]; until=sys.argv[2] if len(sys.argv)>2 else ''
A=[]
for w,n in (('6ac628f6f43c1c6efbfc45cd','RESERVE'),('6afc6b3d13d72f8ee4cd4ee6','CHECK'),('6ac5afa8f43c1c6efbf32dea','BUTTON')):
    for r in rows(w,since,until):
        if r.get('completeDate'): A.append((r['title'],P(r['createDate']),P(r['completeDate']),n,r['id']))
by=collections.defaultdict(list)
for a in A: by[a[0]].append(a)
c=collections.Counter(); ex=[]
for t,l in by.items():
    l.sort(key=lambda a:a[1])
    for i in range(len(l)):
        for j in range(i+1,len(l)):
            if l[j][1]<l[i][2]:
                nested=l[i][3] in('RESERVE','BUTTON') and l[j][3]=='CHECK' and l[j][2]<=l[i][2] and False
                c[(l[i][3],l[j][3])]+=1; ex.append((t,str(l[i][1])[5:],str(l[i][2])[11:],l[i][3],str(l[j][1])[11:],str(l[j][2])[11:],l[j][3],l[i][4],l[j][4]))
print(len(A),'runs,',len(by),'transfers; overlapping pairs:',dict(c))
for e in sorted(ex,key=lambda e:e[1])[-int(sys.argv[3]) if len(sys.argv)>3 else -25:]: print(*e)
