import json,sys,collections
from roles import roles,byid,menu
R=roles(); print(len(R),'roles read')
def cell(w):
    s=w['recordDataScope']; a=w['recordActions']['add']
    vs=w['recordPermissionInViews']; seen=[v for v in vs if v['read']]
    return s['read'],s['edit'],s['delete'],a,len(seen),len(vs)
def code(c):
    r,e,d,a,nv,tv=c
    if r==0 and e==0 and d==0 and not a: return '-'
    m={0:'0',20:'o',30:'t',100:'A'}
    return f"{m.get(r,r)}{m.get(e,e)}{m.get(d,d)}{'+' if a else ''}"+(f"[{nv}/{tv}v]" if nv!=tv else '')
names=list(R)
M={n:{w['id']:cell(w) for w in R[n]['worksheetPermissions']} for n in names}
if __name__=='__main__':
    # legend: read edit delete (0 none, o own, t team, A all) + = may add; [seen views/all views]
    for n in names:
        d=R[n]; c=collections.Counter(code(x) if '[' not in code(x) else code(x).split('[')[0]+'[..]' for x in M[n].values())
        pg=[byid.get(p['id'],{}).get('name',p['id']) for p in d['pagePermissions'] if p['enable']]
        print(f"\n{n} | type {d['type']} scope {d['permissionScope']} | hideApp {d['hideAppForMembers']} | worksheets {len(M[n])} | {dict(c)} | pages {len(pg)}/{len(d['pagePermissions'])}: {', '.join(pg)[:400]}")
        g=d['globalPermissions']; print('   global on:',[k for k,v in g.items() if v is True])
