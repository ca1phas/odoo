"""Sets the roles of EMS as planned.  python3 roles_set.py plan|check | do <role…|all> | ceo | back <role>
Every role: read fresh, back up, change only what the plan names, save once, read back and compare every cell (rl.Role)."""
import sys,json,copy,collections,io,contextlib,time
A=sys.argv[1:]; sys.argv=['x']; sys.path[:0]=['/tmp/claude-0/s/904649822862/scratchpad/nav','/tmp/claude-0/s/904649822862/scratchpad/uat/work_master','/tmp/claude-0/s/904649822862/scratchpad/uat']
from plan_full import *; import ceo, plan_full as PF
B=D['buttons']; NEWB={i:[b for b in l if new(b['btnId'])] for i,l in B.items()}
DONOR={('POS Cashier','Packaging Barcodes'):'Inventory User',('POS Manager','Packaging Barcodes'):'Inventory User',('POS Cashier','Units & Packagings'):'Inventory User',('POS Manager','Units & Packagings'):'Inventory User',
 ('Manufacturing User','Scrap'):'Inventory User',('Manufacturing Administrator','Scrap'):'Inventory User',('Maintenance Manager','Activities'):'Project User',('Maintenance Manager','Activity Types'):'Project User',
 (SAL,'CRM Tags'):'Sales Manager',(SAL,'Contact Tags'):'Sales Manager',('Recruiter','Sources'):SAL,('Recruiter','Mediums'):SAL,('Recruiter','Employment Types'):'HR Officer',('HR Officer','Vehicles'):'Inventory User',
 **{(r,'Transfers'):'Manufacturing User' for r in ACC},**{(r,'Stock Moves'):'POS Cashier' for r in ACC},('Purchase Administrator','Bank Accounts'):'Purchase User',('Inventory Administrator','Vendor Pricelists'):'Inventory User',
 ('Purchase Administrator','Price Rules'):'Accountant',('Manufacturing Administrator','Price Rules'):'Accountant',**{(r,'Analytic Lines'):None for r in EXP},
 ('Member','Contacts'):'Project User',('Member','Products'):'Employee',('Member','Product Variants'):'Manufacturing User',('Member','Activities'):'Project User'}
KEYS=['canAdd','readLevel','editLevel','removeLevel','canReadExtendAttrs','canEditExtendAttrs','canRemoveExtendAttrs','unableCustomButtons','unablePrintTemplates','worksheetShareView','worksheetImport','worksheetExport','worksheetDiscuss','worksheetLogging','worksheetBatchOperation','worksheetFilter','worksheetStats','recordShare','recordDiscussion','recordSystemPrinting','recordAttachmentDownload','recordLogging','payment']
def sheet(m,i): return next(s for s in m['sheets'] if s['sheetId']==i)
def copy_from(s,d):
    for k in KEYS:
        if k in d: s[k]=copy.deepcopy(d[k])
    dv={v['viewId']:v for v in d['views']}; df={f['fieldId']:f for f in d['fields']}
    for v in s['views']:
        for k in('canRead','canEdit','canRemove'): v[k]=dv[v['viewId']][k]
    for f in s['fields']:
        for k in('notRead','notEdit','notAdd'):
            if f['fieldId'] in df: f[k]=df[f['fieldId']][k]
def only_view(s):
    s.update(canAdd=False,readLevel=100,editLevel=0,removeLevel=0)
    for v in s['views']: v['canEdit']=v['canRemove']=False
def shut(s):
    s.update(canAdd=False,readLevel=20,editLevel=20,removeLevel=20)
    for v in s['views']: v['canRead']=v['canEdit']=v['canRemove']=False
def close(s,ids):
    have={x['buttonId'] for x in s['unableCustomButtons'] or []}; s['unableCustomButtons']=(s['unableCustomButtons'] or [])+[{'buttonId':b} for b in ids if b not in have]
def target(r,m,live=None):
    """changes the model m of the role r in place"""
    live=live or M
    for (rr,i) in diff:
        if rr!=r: continue
        s=sheet(m,i); n=W[i]['name']; t=T[r][i]
        if t==NONE: shut(s); continue
        d=DONOR[(r,n)]
        if d: copy_from(s,sheet(live[d],i))
        if t==V: only_view(s)
        if t==OWN:
            s['removeLevel']=0
            for v in s['views']: v['canRemove']=False
        if n=='Stock Moves':
            for v in s['views']: v['canRead']=True
    if r=='Member': m['generalAdd']['enable']=False
    for p in m['pages']:
        if p['name'] in PT[r]: p['checked']=PT[r][p['name']]
    s=sheet(m,NM['Operation Deck']); pg={p for p,l in DECK.items() if r in l}
    if pg:
        s.update(canAdd=False,readLevel=100,editLevel=0,removeLevel=0)
        for v in s['views']: v.update(canRead=v['viewName'] in pg,canEdit=False,canRemove=False)
        for k in('worksheetShareView','worksheetImport','worksheetExport','worksheetBatchOperation','recordShare'): s[k]={**s[k],'enable':False}
    for (l,vn),rs in VIEWS.items():
        if r not in rs: continue
        s=sheet(m,NM[l]); like=next(v for v in s['views'] if v['canRead'] and not new(v['viewId'])) if (l,vn)!=('Analytic Lines','Not Billed') else next(v for v in s['views'] if v['viewName']=='Hours to Bill')
        v=next(v for v in s['views'] if v['viewName']==vn and new(v['viewId'])); v.update(canRead=True,canEdit=like['canEdit'],canRemove=like['canRemove'])
        if (l,vn)==('POS Payments','Unpaid Orders'):
            assert not any(x['canRemove'] for x in s['views']),r; v['canRemove']=True; s['removeLevel']=20 if r=='POS Cashier' else 100
    for s in m['sheets']:      # the buttons made today: closed to a role that can only look, or that may not add the record the button makes
        i=s['sheetId']; o=[v for v in s['views'] if v['canRead']]
        if not o: continue
        look=not(s['editLevel'] and any(v['canEdit'] for v in o)); ids=[]
        for b in NEWB.get(i,[]):
            need=RP.NEEDS.get(b['name'])
            if look or (need and not sheet(m,NM[need])['canAdd']): ids.append(b['btnId'])
        close(s,ids)
    return m
def ceo_model(m,live=None):
    live=live or M; do=set(ceo.lists(W)); priv={f['fieldId'] for f in sheet(live['Recruiter'],NM['Employees'])['fields'] if f.get('notRead')}
    for s in m['sheets']:
        i=s['sheetId']
        if i not in do: shut(s); continue
        n=W[i]['name']; only_view(s); r=ceo.RIGHT.get(n)
        for k in KEYS[9:]: s[k]=copy.deepcopy(sheet(live['Accountant'],NM['Orders'])[k])
        for v in s['views']: v['canRead']=True
        if r:
            s.update(canAdd=True,editLevel={1:20,3:100}[r[2]])
            for v in s['views']: v['canEdit']=True
        for f in s['fields']: f['notRead']=f['fieldId'] in priv; f['notEdit']=f['notAdd']=f['notRead']
        s['unableCustomButtons']=[{'buttonId':b['btnId']} for b in B.get(i,[]) if (n,b['name']) not in ceo.OPEN]
    s=sheet(m,NM['Operation Deck']); s.update(canAdd=False,readLevel=100,editLevel=0,removeLevel=0)
    for k in KEYS[9:]: s[k]=copy.deepcopy(sheet(live['Accountant'],NM['Orders'])[k])
    for v in s['views']: v.update(canRead=v['viewName'] in DECK,canEdit=False,canRemove=False)
    for p in m['pages']: p['checked']=not p['name'].startswith('ZZ') and p['name'] not in ceo.NOPAGE
    return m
def rights(m):      # what the model gives, in the plan's terms
    out={}
    for s in m['sheets']:
        i=s['sheetId']
        if i not in W: continue
        o=[v for v in s['views'] if v['canRead']]
        c=dict(r=s['readLevel'],a=s['canAdd'],e=s['editLevel'] if any(v['canEdit'] for v in o) else 0,d=s['removeLevel'] if any(v['canRemove'] for v in o) else 0,new=W[i]['switches'].get('10',True),dele=W[i]['switches'].get('39',True)) if o else None
        out[i]=st(c)
    return out
def verify(r,m):
    g=rights(m); bad=[(W[i]['name'],T[r][i],g[i]) for i in W if g[i]!=T[r][i] and W[i]['name']!='Operation Deck' and not(W[i]['name']=='POS Payments' and r in POS)]
    return bad
if __name__=='__main__':
    if A[0]=='plan':
        tot=collections.Counter()
        for r in M:
            m=target(r,copy.deepcopy(M[r])); bad=verify(r,m); from rl import diff as dd; x=dd(M[r],m); tot['cells']+=len(x); print(f"{r}: {len(x)} settings on {len({k[0] for k in x})} items"+(f"  NOT AS PLANNED {bad[:4]}" if bad else ''))
        print(tot)
    if A[0] in('do','back'):
        import subprocess, rl
        l=json.loads(subprocess.run(['hap','--profile','nocoly','--json','app','role','list','-a',rl.APP],capture_output=True,text=True).stdout); l=l.get('data',l) if isinstance(l,dict) else l; l=l.get('roles',l) if isinstance(l,dict) else l
        rl.IDS.update({x['name']:x['id'] for x in l}); names=A[1:] if A[1:]!=['all'] else list(M); t0=time.time()
        for r in names:
            if time.time()-t0>95: print('time is up before',r); break
            o=rl.Role(r,'ROLES')
            if A[0]=='back': o.m=json.load(open(sorted(__import__('glob').glob(f"{rl.FIX}/backup/roles/{r.replace(' ','_')}.ROLES.*.json"))[0])); print(r,'back',o.save('back to the settings before the role plan')); continue
            away=rl.diff(M[r],o.old)
            if away: print(r,'was changed by somebody since the plan:',list(away.items())[:4]); o.drop(); continue
            target(r,o.m); n=len(o.plan())
            if not n: print(r,'nothing to change'); o.drop(); continue
            ok=o.save('role plan of 25 Dec 2026 (nocoly/worksheets/44-role-plan.md), approved by Travis'); print(f'{r}: {n} settings, {"read back as wanted" if ok else "NOT AS WANTED"}, as planned: {not verify(r,rl.model(o.id))}')
            if not ok: break
