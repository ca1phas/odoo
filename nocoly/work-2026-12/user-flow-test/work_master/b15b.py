import sys; sys.argv=['x']; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat/work_master')
from b15 import *; import collections
OFFSW=['worksheetShareView','worksheetImport','worksheetExport','worksheetBatchOperation','recordShare','payment']
R=Role(NM,'MASTER-B15')
try:
    oth=collections.Counter((x['readLevel'],x['editLevel'],x['removeLevel'],x['canAdd'],any(v['canRead'] for v in x['views'])) for x in R.old['sheets'] if x['sheetName'] not in DON); print('others as created',oth,'general',{k:v['enable'] for k,v in R.old.items() if isinstance(v,dict)})
    for w,n in DON.items():
        src=sh(lm(n),w); dst=R.sheet(w)
        for k in src:
            if k not in('sheetId','sheetName','sortIndex','navigateHide','iconUrl'): dst[k]=copy.deepcopy(src[k])
        dst['worksheetExport']['enable']=False
        if w in('Pricelists','Price Rules'):
            dst['removeLevel']=100
            for v in dst['views']: v['canRemove']=v['canRead']
    off=lambda w,b:R.sheet(w)['unableCustomButtons'].append({'buttonId':b})
    off('Product Variants','6b2bcd97ee32e0febcf2d051')
    for v in R.sheet('Product Variants')['views']:
        if v['viewName']=='Stock Valuation': v['canRead']=v['canEdit']=v['canRemove']=False
    R.page('Configuration Dashboard')['checked']=True
    ok=R.save('the new role gets its rights: product lists full, what a product form reads read-only, the page Configuration Dashboard')
except BaseException: R.drop(); raise
m=model(ids()[NM])
for w in DON:
    x=sh(m,w); print(w,x['readLevel'],x['editLevel'],x['removeLevel'],x['canAdd'],'views',sum(v['canRead'] for v in x['views']),'/',len(x['views']),'btn off',len(x['unableCustomButtons']),'hidden',sum(f['notRead'] for f in x['fields']),{k:x[k]['enable'] for k in OFFSW if x[k]['enable']})
print('open besides',[x['sheetName'] for x in m['sheets'] if any(v['canRead'] for v in x['views']) and x['sheetName'] not in DON],'members',m['userIds'],[p['name'] for p in m['pages'] if p['checked']],m['roleType'])
