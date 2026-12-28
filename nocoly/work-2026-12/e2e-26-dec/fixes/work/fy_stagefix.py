"""takes back the doubled +1 of our own test tasks with a -1 row of the same task, project, stage and date.   fy_stagefix.py show|do"""
import sys; A=sys.argv[1:]; sys.argv=['x']; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work')
from fy_stages import *
R,T,G=load(); done=0; other=[]
for (t,st,pr),l in G.items():
    if not t: continue
    l.sort(key=lambda x:x['ctime']); n=str((T.get(t) or {}).get(NOTE) or '').split('|'); want=1 if len(n)==3 and n[0]==st and n[1]==pr else 0; tot=sum(float(val(LOG,'Change',x) or 0) for x in l)
    if tot==want: continue
    dbl=[b for a,b in zip(l,l[1:]) if float(val(LOG,'Change',a) or 0)==1 and float(val(LOG,'Change',b) or 0)==1 and a['ctime']==b['ctime']]; name=val(LOG,'Task Name',l[0])
    if len(dbl)!=1 or tot-want!=1: other.append((name,val(LOG,'Stage',l[0]),tot,want,len(dbl))); continue
    if not name.startswith('TEST'): other.append((name,'not ours')); continue
    x=dbl[0]; v={'Task Name':name,'Task':t,'Project':pr,'Stage':st,'Date':val(LOG,'Date',x),'Change':'-1'}; print(name,'|',val(LOG,'Stage',x),'|',v['Date'],'| sum',tot,'->',want)
    if A[0]=='do':
        i=add(LOG,v); y=one(LOG,i); assert val(LOG,'Change',y)[:2]=='-1' and val(LOG,'Date',y)==v['Date'] and sids(LOG,'Task',y)==[t] and sids(LOG,'Stage',y)==[st] and not val(LOG,'Days in the Stage',y),y; done+=1; open(f'{FIX}/work/fy/stagefix.jsonl','a').write(json.dumps(dict(at=stamp(),row=i,for_row=x['rowid'],task=name))+'\n')
print(done,'rows made; not put right:',other)
