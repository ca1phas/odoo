"""role x worksheet: what counts today, and what Odoo 19.0 gives the same groups"""
import sys,json,collections,io,contextlib
sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat/work_master')
_a=sys.argv; sys.argv=['x']
with contextlib.redirect_stderr(io.StringIO()): from odooacl import acl,closure,rights,ALIAS,ROLE,names as GN
sys.argv=_a
from role_new import M,R,D,sees,new
W=json.load(open('sheets_live.json')); BASE=closure(['base.group_user'])
AB={'Member':'Mem','Accounting Administrator':'AcA','Accountant':'Acc','Invoicing':'Inv','Accounting Read-only':'AcR','Salesperson - Personal Pipeline':'Sal','Sales Manager':'SaM','POS Cashier':'PoC','POS Manager':'PoM','Inventory User':'WhU','Inventory Administrator':'WhA','HR Officer':'HR','Employee':'Emp','Time Off Officer':'TOf','Recruiter':'Rec','Fleet Manager':'Fle','Purchase User':'PuU','Purchase Administrator':'PuA','Manufacturing User':'MrU','Manufacturing Administrator':'MrA','Maintenance Manager':'Mai','Project User':'PrU','Project Administrator':'PrA','Timesheets - Own Timesheets':'TsO','Timesheets - All Timesheets':'TsA','Timesheets Administrator':'TsM','Expenses - Team Approver':'ExT','Expenses - All Approver':'ExA','Expenses Administrator':'ExM','Product Manager':'Pro'}
ROLE=dict(ROLE); ROLE.setdefault('Product Manager',['product.group_product_manager']); ROLE.setdefault('Member',['base.group_user'])
def cell(n,i):
    sh=R[n][i]; o=[v for v in sh['views'] if v['canRead']]
    if not o: return None
    sw=W[i]['switches']; new_=sw.get('10',True); del_=sw.get('39',True)
    e=sh['editLevel'] if any(v['canEdit'] for v in o) else 0; d=sh['removeLevel'] if any(v['canRemove'] for v in o) else 0
    return dict(r=sh['readLevel'],a=bool(sh['canAdd']),e=e,d=d,vo=len(o),vt=len(sh['views']),new=bool(new_),dele=bool(del_),hid=[f['fieldName'] for f in sh['fields'] if f.get('notRead')],ro=[f['fieldName'] for f in sh['fields'] if f.get('notEdit') and not f.get('notRead')])
def odoo(n,i):
    m=ALIAS.get(W[i]['alias'],W[i]['alias'])
    if m not in acl: return None
    full,_=rights(ROLE[n],m); s=closure(ROLE[n])-BASE; own=[0]*4
    for g,r,w,c,u,mm in acl[m]:
        if g in s:
            for k,v in enumerate((r,w,c,u)): own[k]|=v
    return dict(full=full,own=own,model=m)
C={n:{i:cell(n,i) for i in W} for n in M}; O={n:{i:odoo(n,i) for i in W} for n in M}
def code(c): 
    if not c: return '·'
    z={0:'',20:'o',30:'t',100:''}; return 'V'+z[c['r']]+('+' if c['a'] else '')+(('E'+z[c['e']]) if c['e'] else '')+(('D'+z[c['d']]) if c['d'] else '')
if __name__=='__main__':
    nm=[i for i in W if W[i]['alias'] and ALIAS.get(W[i]['alias'],W[i]['alias']) not in acl]; print('no Odoo model:',len(nm),[W[i]['name'] for i in nm]); cnt=collections.Counter()
    for n in M:
        for i in W:
            c=C[n][i]; o=O[n][i]
            if o is None: continue
            f=o['full']; l=[bool(c),bool(c and c['e']),bool(c and c['a']),bool(c and c['d'])]
            for k,t in enumerate(('view','edit','add','delete')): cnt[(t,'same' if l[k]==bool(f[k]) else 'less' if f[k] else 'more')]+=1
    print(cnt); json.dump({'C':C,'O':O},open('matrix.json','w'),ensure_ascii=False)
