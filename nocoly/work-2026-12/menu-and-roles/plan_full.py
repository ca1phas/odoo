"""The whole-app role plan: today's right and the planned one for every role on every worksheet, page, deck page and new button."""
import json,collections,copy
from matrix import *
import roles_plan as RP
NM={v['name']:i for i,v in W.items()}; ACC=RP.ACC; EXP=RP.EXP; SAL='Salesperson - Personal Pipeline'; MR=['Manufacturing User','Manufacturing Administrator']; POS=['POS Cashier','POS Manager']
def st(c):      # what counts: [view, add, edit, delete] with 0 none, 1 own, 2 team, 3 all
    if not c: return [0,0,0,0]
    z={0:0,20:1,30:2,100:3}; return [z[c['r']],3 if c['a'] and c['new'] else 0,z[c['e']],z[c['d']] if c['dele'] else 0]
NOW={n:{i:st(C[n][i]) for i in W} for n in M}; T=copy.deepcopy(NOW); WHY={}
def put(l,roles,v,why):
    for r in ([roles] if isinstance(roles,str) else roles):
        i=NM[l]; v2=list(v); 
        if not W[i]['switches'].get('10',True): v2[1]=0
        if not W[i]['switches'].get('39',True): v2[3]=0
        T[r][i]=v2; WHY[(r,i)]=why
V=[3,0,0,0]; VAE=[3,3,3,0]; OWN=[1,3,1,0]; NONE=[0,0,0,0]
CH=[('开放','收银员扫得到整包的条码',POS,['Packaging Barcodes','Units & Packagings'],V),
    ('开放','生产时可以登记报废的材料',MR,['Scrap'],VAE),
    ('开放','维护主管可以在维修申请上排活动',['Maintenance Manager'],['Activities'],OWN),
    ('开放','排活动时要看活动类型',['Maintenance Manager'],['Activity Types'],V),
    ('开放','销售员工作中可以自己加标签',[SAL],['CRM Tags','Contact Tags'],VAE),
    ('开放','招聘要看来源、渠道和雇用类型',['Recruiter'],['Sources','Mediums','Employment Types'],V),
    ('开放','人事要看员工开哪辆公司车',['HR Officer'],['Vehicles'],V),
    ('开放','财务付款前可以核对有没有收到货',ACC,['Transfers','Stock Moves'],V),
    ('收紧','供应商的银行账户只由财务修改，避免付错钱',['Purchase Administrator'],['Bank Accounts'],V),
    ('收紧','供应商价格由采购和产品负责人维护',['Inventory Administrator'],['Vendor Pricelists'],V),
    ('收紧','销售价格只由销售经理和产品负责人改',['Purchase Administrator','Manufacturing Administrator'],['Price Rules'],V),
    ('收紧','审批报销不需要修改别人的工时和成本',EXP,['Analytic Lines'],V)]
for k,why,rs,ls,v in CH:
    for l in ls: put(l,rs,v,why)
KEEP={'Contacts':V,'Products':V,'Product Variants':V,'Activities':OWN}; MW='没有指定岗位的人只看基本资料'
for i in W:
    n=W[i]['name']; tgt=KEEP.get(n,NONE)
    if n in KEEP: put(n,'Member',tgt,MW)
    elif NOW['Member'][i]!=NONE: T['Member'][i]=list(NONE); WHY[('Member',i)]=MW
diff=[(r,i) for r in M for i in W if NOW[r][i]!=T[r][i]]
# pages
PG=collections.OrderedDict((p['name'],p['pageId']) for p in M['Member']['pages']); PN={r:{p['name']:bool(p['checked']) for p in M[r]['pages']} for r in M}; PT=copy.deepcopy(PN)
for p in PG:
    if PT['Member'][p]: PT['Member'][p]=False
for r in RP.PAGES['Expenses Analysis']: PT[r]['Expenses Analysis']=True
pd=[(r,p) for r in M for p in PG if PN[r][p]!=PT[r][p]]
# deck, views, buttons
DECK=collections.OrderedDict((k,[r for r in v if not (r=='Member' and k!='Contacts')]) for k,v in RP.DECK.items()); DECK['Employees']=['HR Officer','Employee']
VIEWS={k:[r for r in v if r!='Member'] for k,v in RP.VIEWS.items()}
CLOSE=collections.OrderedDict((k,[r for r in v if T[r][NM[k[0]]]!=NONE]) for k,v in RP.CLOSE.items()); CLOSE=collections.OrderedDict((k,v) for k,v in CLOSE.items() if v)
if __name__=='__main__':
    print('worksheets',len(W),'cells changed',len(diff),'by role',collections.Counter(r for r,i in diff)); no=[(r,w) for k,why,rs,ls,v in CH for r in rs for w in ls if NOW[r][NM[w]]==T[r][NM[w]]]; print('listed but no change:',no)
    for r,i in diff:
        if r!='Member': print('  ',r,'|',W[i]['name'],NOW[r][i],'→',T[r][i])
    print('Member sees now',sum(x!=NONE for x in NOW['Member'].values()),'→',sum(x!=NONE for x in T['Member'].values())); print('pages changed',len(pd),pd[:12]); print('deck',sum(map(len,DECK.values())),'views',sum(map(len,VIEWS.values())),'buttons',len(CLOSE),sum(map(len,CLOSE.values())))
