import sys,json,collections,os
sys.path[:0]=['/tmp/claude-0/s/904649822862/scratchpad/nav','/tmp/claude-0/s/904649822862/scratchpad/roleplan']; os.chdir('/tmp/claude-0/s/904649822862/scratchpad/nav')
from plan_full import *; from zh_names import *; import nav
_v=sys.argv; sys.argv=['x','none']; from roles_set import rights,ceo_model; import ceo; sys.argv=_v
CEO=ceo_model(copy.deepcopy(M['Member'])); NOW['CEO']=T['CEO']=rights(CEO); PN['CEO']=PT['CEO']={p['name']:bool(p['checked']) for p in CEO['pages']}
for k in DECK: DECK[k]=['CEO']+DECK[k]
HID=[f['fieldName'] for s in CEO['sheets'] for f in s['fields'] if f.get('notRead') and any(v['canRead'] for v in s['views'])]
S=json.load(open('/home/user/odoo/nocoly/build/applang_zh_hans.json'))['strings']; zh=lambda n: ZH.get(n) or S.get(n) or ''
roles=[r for _,l in DEPT for r in l]; assert sorted(roles)==sorted(list(M)+['CEO']); ix={r:k for k,r in enumerate(roles)}
def walk(l,path=()):
    for x in l:
        yield path+(x['name'],),x
        yield from walk(x.get('childSections') or [],path+(x['name'],))
PUB={r:'公开资料' for r in ('Employee','Time Off Officer','Recruiter','Maintenance Manager','Project Administrator','Timesheets - Own Timesheets','Timesheets - All Timesheets','Timesheets Administrator','Expenses - Team Approver','Expenses - All Approver','Expenses Administrator')}; SA=('Salesperson - Personal Pipeline','Sales Manager'); PU=('Purchase User','Purchase Administrator'); TS=('Timesheets - Own Timesheets','Timesheets - All Timesheets','Timesheets Administrator')
PRIV={r:'不含私人项目' for r in SA+PU+TS+('Employee','Project User')}
PART={'Employees':PUB,'Projects':PRIV,'Tasks':PRIV,'Milestones':PRIV,'Project Updates':PRIV,'Task Stage Changes':PRIV,'Transfers':{r:'只限出货' for r in SA},'Invoices':{**{r:'客户发票' for r in SA},**{r:'供应商账单' for r in PU},**{r:'采购收据' for r in EXP},'Invoicing':'不含其他分录'},'Invoice Lines':{SA[0]:'自己的发票',**{r:'未对上的' for r in PU}},'MyInvois Documents':{r:'POS 的' for r in POS},'Analytic Lines':{**{r:'待开票工时' for r in SA},**{r:'只限工时' for r in TS+('Employee',)}},'Activities':{'HR Officer':'员工和应聘者','Recruiter':'应聘者的'},'Activity Plan Launches':{'HR Officer':'员工的'}}
for l,x in PART.items():      # a label only where the role really is limited to some views
    for r in list(x):
        c=C[r][NM[l]]
        if not c: x=PART[l]={k:v for k,v in x.items() if k!=r}; continue
        assert c['vo']<c['vt'],(l,r)
mods=[]; seen=set(); rank={}
for p,x in walk(nav.live()):
    for k,w in enumerate(x.get('workSheetInfo') or []): rank[p+(w['workSheetName'],)]=k
for p,x in walk(nav.live()):
    items=[w for w in x.get('workSheetInfo') or [] if w['type']==0 and w['workSheetId'] in W and not w['workSheetName'].startswith(('TEST','ZZ')) and w['workSheetName']!='Operation Deck']
    if not items: continue
    m=next((m for m in mods if m['n']==p[0]),None)
    if not m: m={'n':p[0],'z':MOD[p[0]],'g':[]}; mods.append(m)
    g={'n':p[1] if len(p)>1 else '','z':FOLD.get(p[1],'') if len(p)>1 else '','l':[]}; m['g'].append(g)
    for w in items:
        i=w['workSheetId']; seen.add(i); n=W[i]['name']
        g['l'].append({'n':n,'z':zh(n),'c':[[NOW[r][i],T[r][i] if T[r][i]!=NOW[r][i] else 0,WHY.get((r,i),'') if T[r][i]!=NOW[r][i] else '',PART.get(n,{}).get(r,'') if T[r][i]!=NONE else ''] for r in roles]})
for m in mods: m['g'].sort(key=lambda g: -1 if not g['n'] else rank.get((m['n'],g['n']),99))
left=[W[i]['name'] for i in W if i not in seen]; exp=collections.Counter(n for n in M for i in W if (R[n][i].get('worksheetExport') or {}).get('enable') and sees(R[n][i])); imp=collections.Counter(n for n in M for i in W if (R[n][i].get('worksheetImport') or {}).get('enable') and sees(R[n][i])); sha=collections.Counter(n for n in M for i in W if ((R[n][i].get('worksheetShareView') or {}).get('enable') or (R[n][i].get('recordShare') or {}).get('enable')) and sees(R[n][i]))
pages=[{'n':p,'z':zh(p),'c':[[int(PN[r][p]),int(PT[r][p])] for r in roles]} for p in PG if not p.startswith('ZZ')]
deck=[{'n':k,'z':MOD.get(k,''),'c':[int(r in v) for r in roles]} for k,v in DECK.items()]
hid=[len(HID) if r=='CEO' else len([1 for i in W for f in (C[r][i]['hid'] if C[r][i] else [])]) for r in roles]
out={'roles':[{'n':r,'z':ROLES[r][0],'d':ROLES[r][1],'g':g,'hid':hid[ix[r]],**({'neu':1} if r=='CEO' else {})} for g,l in DEPT for r in l],'mods':mods,'pages':pages,'deck':deck}
json.dump(out,open('../roleplan/data.json','w'),ensure_ascii=False,separators=(',',':'))
if __name__=='__main__':
    print('modules',len(mods),'worksheets',sum(len(g['l']) for m in mods for g in m['g']),'left out',left); print('no Chinese',[l['n'] for m in mods for g in m['g'] for l in g['l'] if not l['z']],[p['n'] for p in pages if not p['z']]); print('export',dict(exp),'import',dict(imp),'share',dict(sha)); print('new off',sum(1 for i in W if not W[i]['switches'].get('10',True)),'del off',sum(1 for i in W if not W[i]['switches'].get('39',True))); print(os.path.getsize('../roleplan/data.json'),'pages',len(pages))
