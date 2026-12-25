# what a project and its copy look like now: lc_see.py <id> [<id> …]
from lc import *
N=fld('Projects'); inv={}
for k,v in N.items(): inv.setdefault(v,k)
def short(k,v):
    if str(v)[:14]=='[{"accountId":': return who(v)
    if str(v)[:7]=='[{"sid"': return [b for a,b in rel(v)]
    return str(v)[:60]
S=['Name','Stage','Analytic Account','Start Date','Expiration Date','Sales Order Item','Sales Order','Status','Last progress','Is a copy (Service)','Template','Task Count','Closed Task Count','Milestone Count','Reached Milestone Count','Time Spent','Allocated Time','Costs','Revenue','Still to Invoice','Tags','Project Manager']
OWN='6b2dfc484c38d63d3e83ccfe'
def see(i):
    r=row('Projects',i); o={n:short(n,r.get(inv[n])) for n in S if n in inv}; o['time recorded']=r.get('6b201ca7050e3b2a11d0d7b2'); o['marker is own']=r.get(OWN)==i; o['active']=r.get(inv['Active']); return o
def kids(ws,i,alias,cols):
    w=Sheet(ws); f=[c['controlId'] for c in w.controls if c.get('alias')==alias][0]; iv={}
    for c in w.controls: iv.setdefault(c['controlName'],c['controlId'])
    for t in full(ws,[x['rowid'] for x in rows(ws) if (rel(x.get(f)) or [('','')])[0][0]==i]): print('    ',ws[:-1],t['rowid'][:8],{c:short(c,t.get(iv[c])) for c in cols})
if __name__=='__main__':
    for i in sys.argv[1:]:
        print(i,see(i)); kids('Tasks',i,'project_id',['Title','Stage','Parent Task','Milestone','Assignees','Deadline','Time Spent']); kids('Milestones',i,'project_id',['Name','Deadline','Reached','Sales Order Item'])
