from m2_g3a import *
I=load(); B=I['B']; FL=I['M7']['By-products Listed (Service)']
def rows(ws):
    out=[];p=1
    while True:
        r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':ws_id(ws),'appId':APP,'viewId':ws_id(ws),'pageIndex':p,'pageSize':200,'status':1,'getType':1,'filterControls':[],'fastFilters':[],'navGroupFilters':[],'sortControls':[]}); d=(r.get('data') or r); d=d.get('data',d) if isinstance(d,dict) else d; d=d if isinstance(d,list) else []
        out+=d
        if len(d)<200: return out
        p+=1
rid=lambda v:(re.findall(r'[0-9a-f]{8}-[0-9a-f-]{27}',str(v)) or [''])[0]
bps=[b for b in rows('By-products')]; mos=rows('Manufacturing Orders'); print(len(bps),len(mos))
bill='6b29ff17bb0a1fd6d9c15f32'; bybill={}
for b in bps:
    if rid(b.get(bill)): bybill.setdefault(rid(b[bill]),[]).append(b)
OPEN={'49a2402f-930c-4ab4-a601-ac0ef8e7f391','e37d206a-8067-4e05-aea2-f2264991d63f','f5c44376-f38b-4c06-8fb2-f23ed47886a8'}
todo=[m for m in mos if any(k in str(m.get('6b200bba6833155b66a63a39')) for k in OPEN) and rid(m.get('6b200bba6833155b66a63a3c')) in bybill and m['rowid'] not in {rid(b.get(B['Manufacturing Order'])) for b in bps}]
print([m['6b200bba6833155b66a63a38'] for m in todo])
if 'go' in sys.argv:
    import hashlib
    for m in todo:
        for b in bybill[rid(m['6b200bba6833155b66a63a3c'])]:
            data=[{'id':'6b29ff17bb0a1fd6d9c15f2e','value':[rid(b['6b29ff17bb0a1fd6d9c15f2e'])]},{'id':'6b29ff17bb0a1fd6d9c15f30','value':[rid(b['6b29ff17bb0a1fd6d9c15f30'])]},{'id':'6b29ff1860452c88e554e7c2','value':[rid(b['6b29ff1860452c88e554e7c2'])]},{'id':'6b29ff16bb0a1fd6d9c15f23','value':str(b['6b29ff16bb0a1fd6d9c15f23'])},{'id':'6b29ff16bb0a1fd6d9c15f24','value':str(b['6b29ff16bb0a1fd6d9c15f24'])},{'id':'6b2b3d6dee32e0febcf13bc9','value':str(b['6b2b3d6dee32e0febcf13bc9'])},{'id':B['Line of the Bill (Service)'],'value':b['rowid']},{'id':B['Manufacturing Order'],'value':[m['rowid']]}]
            r=subprocess.run(['hap','--profile','nocoly','--json','worksheet','record','create',ws_id('By-products'),'-a',APP,'--ignore-rules','--fields-json',json.dumps(data)],capture_output=True,text=True); print(m['6b200bba6833155b66a63a38'],(r.stdout or r.stderr)[:160].replace('\n',' '))
