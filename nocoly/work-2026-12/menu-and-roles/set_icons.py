import sys; sys.path.insert(0,'.'); from nav import *; from icon_plan import *
only=sys.argv[1:]; W=where(live(True)); before={n:v[0][2] for n,v in W.items()}
for n,ic in ICONS.items():
    if only and n not in only: continue
    g,c,w,sec=W[n][0]
    if w.get('icon')==ic: continue
    AP.edit_worksheet_in_section(s,A,sec,w['workSheetId'],name=w['workSheetName'],icon=ic,item_type=w['type'])
if not only:
    for g in live():
        for c in g.get('childSections') or []:
            ic=FOLDER.get((g['name'],c['name']))
            if ic and c.get('icon')!=ic: s.api_call('HomeApp','UpdateAppSection',{'appId':A,'appSectionId':c['appSectionId'],'appSectionName':c['name'],'icon':ic})
N={n:v[0][2] for n,v in where(live()).items()}; ch={n:{k:(before[n].get(k),N[n].get(k)) for k in before[n] if before[n].get(k)!=N[n].get(k)} for n in before if n in N and before[n]!=N[n]}
print(len(ch),'entries changed; anything but the icon:',{n:d for n,d in ch.items() if set(d)-{'icon','iconUrl'}}); print('not as planned:',[n for n in ICONS if (not only or n in only) and N[n].get('icon')!=ICONS[n]])
