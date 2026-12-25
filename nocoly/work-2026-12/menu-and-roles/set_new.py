import sys; sys.path.insert(0,'.'); from nav import *; from icons_new import *
import concurrent.futures as cf
S=live(True); W=where(S); B={v[0][2]['workSheetId']:dict(v[0][2],_s=v[0][3]) for v in W.values()}; miss=[n for n in NEW if n not in W]; assert not miss,miss
todo=[(n,ic,*W[n][0][2:]) for n,ic in NEW.items() if W[n][0][2]['icon']!=ic]; print(len(todo),'to set')
for n,ic,w,sec in todo: AP.edit_worksheet_in_section(s,A,sec,w['workSheetId'],name=w['workSheetName'],icon=ic,item_type=w['type'])
for g in S:
    for c in g.get('childSections') or []:
        ic=FOLDERS.get((g['name'],c['name']))
        if ic and c.get('icon')!=ic: s.api_call('HomeApp','UpdateAppSection',{'appId':A,'appSectionId':c['appSectionId'],'appSectionName':c['name'],'icon':ic})
L=live(); N={v[0][2]['workSheetId']:dict(v[0][2],_s=v[0][3]) for v in where(L).values()}
ch={B[i]['workSheetName']:{k for k in B[i] if B[i].get(k)!=N[i].get(k)} for i in B if i in N and B[i]!=N[i]}
print(len(B),len(N),'entries |',len(ch),'changed | anything but the icon:',{n:d for n,d in ch.items() if d-{'icon','iconUrl'}},'| not as planned:',[n for n,i in NEW.items() if where(L)[n][0][2]['icon']!=i],[k for k,i in FOLDERS.items() if next(c for g in L if g['name']==k[0] for c in g['childSections'] if c['name']==k[1]).get('icon')!=i])
json.dump(sorted({v['icon'] for v in N.values()}|{c.get('icon') for g in L for c in g.get('childSections') or []}|{g.get('icon') for g in L}),open('in_use.json','w'))
