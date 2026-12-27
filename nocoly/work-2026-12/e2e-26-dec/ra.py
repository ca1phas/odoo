import json
R=json.load(open('shots/masterc/E2E-MASTER-18-roles.json'))
def S(r,n): return R[r]['sheets'].get(n)
def rights(r):
    a=[];e=[];d=[];see=[]
    for n,s in R[r]['sheets'].items():
        if s['r']: see.append(n)
        if s['add']: a.append(n)
        if s['e']: e.append(n+('' if s['e']==100 else f"({s['e']})"))
        if s['d']: d.append(n+('' if s['d']==100 else f"({s['d']})"))
    return see,a,e,d
def eff(r):
    o={}
    for n,s in R[r]['sheets'].items():
        if not s['views'] and not s['add']: continue
        o[n]=(('A' if s['add'] else '')+('E%s'%('' if s['e']==100 else 'o') if s['e'] and s['vedit'] else '')+('D%s'%('' if s['d']==100 else 'o') if s['d'] and s['vdel'] else '')) or 'see'
    return o
def show(r):
    o=eff(r); g={}
    for n,v in o.items(): g.setdefault(v,[]).append(n)
    print('##',r,R[r]['users'],R[r]['gen'],'pages',len(R[r]['pages']))
    for k,l in g.items(): print(' ',k,len(l),', '.join(l) if len(l)<50 else ', '.join(l[:30])+' ...')
