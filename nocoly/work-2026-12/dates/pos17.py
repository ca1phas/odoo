import sys,json,re; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
C=Sheet('Contacts','LOOK','dates'); P=Sheet('POS Orders','LOOK','dates'); S_=Sheet('Sessions','LOOK','dates'); CF=Sheet('POS Configs','LOOK','dates'); PR='f887b7cc-6832-416c-8e7e-c730aec70a21'
def det(sh,i): g=s.api_call('Worksheet','GetRowDetail',{'worksheetId':sh.id,'rowId':i,'getType':1,'appId':APP}); g=g.get('data',g); return json.loads(g['rowData'])
def rel(sh,y,name): c=sh.c(name); v=y.get(c['controlId']); return [(k.get('name'),k.get('sid')) for k in json.loads(v)] if str(v).startswith('[') else []
def upd(sh,i,ctl): s.api_call('Worksheet','UpdateWorksheetRow',{'worksheetId':sh.id,'appId':APP,'rowId':i,'newOldControl':ctl,'projectId':PR})
FILE='/tmp/claude-0/s/904649822862/scratchpad/dates/pos17_before.json'; regular='d46e30eb-2b3b-4af4-85ff-ee9cd1af9652'; OID='3f8683f3-ea2c-4626-86ff-f62c80a9ccfb'
IDT,IDN,TIN='6ad981f2fe0c0b51fb8e198f','6ad981f2fe0c0b51fb8e1990','6ad981f2fe0c0b51fb8e1993'; by={c['controlId']:c for c in C.controls}
if sys.argv[1]=='set':
    o=det(P,OID); se=rel(P,o,'Session')[0]; so=det(S_,se[1]); shopf=[c['controlName'] for c in S_.controls if c['type']==29 and c.get('dataSource')==CF.id]; shop=rel(S_,so,shopf[0])[0]; sh=det(CF,shop[1])
    src=det(C,'2147565b-3c02-4183-86c6-b33d9a3c0c24'); good=det(C,'55ca8bdd-e7cc-43dd-a01c-936c999a9f46'); mine=det(C,regular); bef={}; ctl=[]
    for c in C.controls:
        if c['controlName'] not in('Phone','Mobile','Street','Street 2','City','ZIP','Zip','State','Country') or (c.get('fieldPermission') or '111')[0]!='1': continue
        v,m=src.get(c['controlId']),mine.get(c['controlId'])
        if v not in(None,'','[]') and m in(None,'','[]'):
            bef[c['controlId']]=m
            if c['type']==29: v=json.dumps([{'sid':k['sid'],'name':k.get('name')} for k in json.loads(v)],ensure_ascii=False)
            ctl.append({'controlId':c['controlId'],'controlName':c['controlName'],'type':c['type'],'value':v})
    for i,n,t in ((IDT,'ID Type',11),(IDN,'ID Number',2),(TIN,'Malaysian TIN',2)): bef[i]=mine.get(i); ctl.append({'controlId':i,'controlName':n,'type':t,'value':good[i]})
    json.dump({'contact':regular,'before':bef,'shop':shop[1],'journal':rel(CF,sh,'Sales Journal')},open(FILE,'w'),ensure_ascii=False); upd(C,regular,ctl); y=det(C,regular); print('filled in',[k['controlName'] for k in ctl],y.get(TIN)==good[TIN]); J=[('TEST UAT FIN Sales','787e5b96-05d8-4924-8eeb-70560fdf5ab6')]
else:
    B=json.load(open(FILE)); upd(C,regular,[{'controlId':i,'controlName':by[i]['controlName'],'type':by[i]['type'],'value':v or ('[]' if by[i]['type'] in(29,11) else '')} for i,v in B['before'].items()]); y=det(C,regular); print('customer as before',[(by[i]['controlName'],(y.get(i) or '') in((v or ''),'[]')) for i,v in B['before'].items()]); shop=(0,B['shop']); J=B['journal']
j=CF.c('Sales Journal'); upd(CF,shop[1],[{'controlId':j['controlId'],'controlName':'Sales Journal','type':29,'value':json.dumps([{'sid':i,'name':n} for n,i in J])}]); print('journal of the shop now',rel(CF,det(CF,shop[1]),'Sales Journal'))
