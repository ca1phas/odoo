exec(open('/tmp/claude-0/s/904649822862/scratchpad/uat/tmp-mrp/bl.py').read())
wo=Sheet('Work Orders','MRPB-G1','mrp'); mo=Sheet('Manufacturing Orders','MRPB-G1','mrp')
W='bed09e0c-1cb7-4674-afc3-db2f68dc4bb5'; R='6fbc4d9d-49f6-44e8-a8da-b0e6c81d52db'; ST=wo.c('Status')['controlId']
sf={"controlId":ST,"filterType":51,"dataType":11,"spliceType":1,"dateRange":0,"dateRangeType":0,"values":[W,R],"value":"","isAsc":False,"dynamicSource":[],"isGroup":False,"groupFilters":None}
NP='# Planned Work Orders (Service)'; TP='# Work Orders to Plan (Service)'
if not any(c['controlName']==TP for c in mo.controls):
    c=mo.c(NP); n={x:copy.deepcopy(c[x]) for x in ('type','enumDefault','enumDefault2','sourceControlType','strDefault','advancedSetting','unit','dot','dataSource','sourceControlId') if x in c}
    n.update(controlName=TP,row=9999,col=0,size=6,fieldPermission='011',desc=''); n['advancedSetting']['filters']=json.dumps([sf]); mo.add([n],'counts the work orders that can still be planned'); mo.load()
c=mo.c(NP); fl=json.loads(c['advancedSetting']['filters'])
if len(fl)==1:
    new=json.dumps([{**fl[0]},sf]); 
    def a(c): c['advancedSetting']['filters']=new
    mo.change({NP:a},'counts only planned work orders that are not started or finished'); mo.load()
for q in (NP,TP):
    keep=mo.c(q)['advancedSetting']['filters']
    def e(c): c['advancedSetting']['filters']=''
    def b(c): c['advancedSetting']['filters']=keep
    try: mo.change({q:e},'count again on old orders, 1'); mo.load()
    finally: mo.change({q:b},'count again on old orders, 2'); mo.load()
for q in (NP,TP): print(q,mo.c(q)['controlId'],mo.c(q)['row'],mo.c(q)['fieldPermission'],mo.c(q)['advancedSetting']['filters'][:700])
