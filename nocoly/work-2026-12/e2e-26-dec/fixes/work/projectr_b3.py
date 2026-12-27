"""E2E-WMS-B3: a package that holds nothing, also not in the packages inside it, stands nowhere"""
from projectr_lib import *
PK='Packages'; LOC='6ac3275a0e590eb436fe2f98'; CON='6ac3275a0e590eb436fe2fa4'; SUBR='6b0f0799cfa34af4ca2de803'; SUBN='Inventory Sub - refresh package contents'
def inside(w,step):
    f=Flow(w,'E2E-WMS-B3','projectr')
    def ch(d):
        assert len(d['conditions'])==1 and len(d['conditions'][0])==1,d['conditions']; d['conditions'][0].append(cond(PK,LOC,31,node=f.nodes[f.id(step)]))
    f.set(step,ch); x=f.d(step); say([[(c['filedValue'],c['conditionId']) for c in g] for g in x['conditions']],x.get('executeType'),f.check()[0]); return f
def follow():
    f=Flow('6b2e77b0e4b29d3f7dfd39ac','E2E-WMS-B3','projectr'); C='Is it in a container now?'; code=f.code(C); assert "placed:e(input.l)?'1':'0'" in code
    new=code.replace("output={has:e(input.c)?'1':'0', placed:e(input.l)?'1':'0', name:e(input.name)};","// the place is kept as a record id: the first list below empties the place of this package itself, and a later step would read it anew\nvar place=(e(input.l).match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/)||[''])[0];\noutput={has:e(input.c)?'1':'0', placed:place?'1':'0', name:e(input.name), place:place||'-'};"); assert new!=code
    f.set(C,lambda d: d.update(code=new)); f.results(C,{'c':'[{"sid":"x"}]','name':'PACK/1','l':'[{"sid":"aaaaaaaa-0000-4000-8000-000000000001"}]'})
    v=val(f,C,'place','place'); v.update(appType=12,actionId='102')
    for n in ('Packages at its place without stock of their own','Still at its place without stock of their own'):
        def ch(d):
            k=0
            for g in d['filters']:
                for a in g['conditions']:
                    for c in a:
                        if c['filedId']==LOC: c['conditionValues']=[dict(v)]; k+=1
            assert k==1
        f.set(n,ch)
    say(f.check()[0]); return f
def branch(f,after,name,yes,conds,no):
    had=set(f.nodes); f.add(after,BRANCH,name,None,extra={'gatewayType':2}); p=[r['id'] for r in f.rows if r['id'] not in had and r['type']==PATH]; f.set(p[0],dict(name=yes,conditions=conds)); f.set(p[1],dict(name=no)); f._read(); return p
def up(f,after,frm,names):
    """the package that holds it: read again what it holds, and the one that holds that one"""
    a,q,yes,b,a2,q2,yes2,b2,no=names; rel20=lambda src: dict(appId=ws_id(PK),appType=1,selectNodeId=f.id(src),actionId='20',executeType=2,fields=[dict(fieldId=CON,type=29,enumDefault=1,notEmptyActionField=True)])
    def one(after,src,a,q,yes,b):
        n=f.add(after,ACTION,a,None,action='20',ws=ws_id(PK)); f.set(n,rel20(src)); nd=f.nodes[n]
        c=dict(cond(PK,'rowid',7,node=nd)); p=branch(f,n,q,yes,[[c]],no)
        x=f.add(p[0],SUB,b,ws=ws_id(PK)); f.set(x,{'appId':ws_id(PK),'appType':1,'selectNodeId':n,'executeType':1,'subProcessId':SUBR,'subProcessName':SUBN,'nextExecute':True,'fields':[],'executeAllCount':50000}); return n,x
    n,x=one(after,frm,a,q,yes,b); return one(x,n,a2,q2,yes2,b2)
NAMES=('The package that holds it','Does a package hold it?','Yes, one holds it','That one reads its contents again','What holds that one','Is that one in a package too?','Yes, that one too','The outer one reads its contents again','No package around it')
def unpack():
    f=Flow('6ac61d12f43c1c6efbfb7d0e','E2E-WMS-B3','projectr'); up(f,'Nested Child Present','Current',NAMES); f.show() if 'show' in sys.argv else None; say(f.check()); return f
if __name__=='__main__':
    a=sys.argv[1]
    f={'sub':lambda: inside(SUBR,'A package inside it'),'button':lambda: inside('6ac5c08bacc2cad9b0372348','A package inside it'),'follow':follow,'unpack':unpack}[a]()
    say({k:[y[:160] for y in v[:5]] for k,v in f.diff(quiet=True).items()})
    if 'publish' in sys.argv:
        f.publish({'sub':['A package inside it'],'button':['A package inside it'],'follow':['Is it in a container now?','Packages at its place without stock of their own','Still at its place without stock of their own'],'unpack':list(NAMES)}[a],
          {'sub':'a package without stock of its own stands where a package inside it stands that has a place; when none has one, it stands nowhere','button':'a package that holds only packages without a place loses its own place too','follow':'the place is kept as a record id, so that the packages left empty are found also after the place of this package was emptied','unpack':'after Unpack the package around it, and the one around that, read again what they hold: an empty one loses its place'}[a])
