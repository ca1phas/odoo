import json,collections,sys
sys.argv=[sys.argv[0]]
from bal import *
L=Sheet('Stock Move Lines'); LC={c['controlName']:c['controlId'] for c in L.controls if c['type'] not in (22,52)}
nm=lambda v: (json.loads(v)[0]['name'] if v and v.startswith('[{') else '')
G=collections.defaultdict(list)
for p in range(1,14):
    r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':L.id,'viewId':L.id,'appId':APP,'searchType':1,'status':1,'pageSize':200,'pageIndex':p,'keyWords':'','filterControls':[{'controlId':LC['Status'],'dataType':11,'spliceType':1,'filterType':2,'values':['74349f32-44c3-4958-918a-76e94e66c1de'],'dynamicSource':[]}],'sortControls':[{'controlId':'ctime','datatype':16,'isAsc':False}],'isGetWorksheet':False}); d=r if isinstance(r,list) else r.get('data',r); d=d if isinstance(d,list) else d.get('data')
    for x in d: G[(nm(x.get(LC['Transfer'])),nm(x.get(LC['Product'])))].append(x)
    if len(d)<200: break
n=0
for (t,p),l in G.items():
    src={sid(x.get(LC['Source Stock Balance'])) for x in l}-{''}; dst={sid(x.get(LC['Destination Stock Balance'])) for x in l}-{''}
    lots=[nm(x.get(LC['Lot/Serial Number'])) for x in l]
    if 1<len(l)<=6 and (len(src)>1 or len(dst)>1) and n<16:
        n+=1; B=(src if len(src)>1 else set())|(dst if len(dst)>1 else set()); R=[check(b) for b in B]
        print(t,p[:26],l[0]['ctime'][5:16],'lines',len(l),'lots',sorted(set(lots)),'| wrong:',[c[:3] for c in R if not c[3]] or 'none','of',len(R))
