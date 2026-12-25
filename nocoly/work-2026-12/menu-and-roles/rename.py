import sys; sys.path.insert(0,'.'); from nav import *
E={'CRM Pipeline Dashboard':'CRM Pipeline','Sales Operations Dashboard':'Sales Operations','Sales Performance Dashboard':'Sales Performance','Sales Manager Dashboard':'Sales Manager','Inventory Operations Dashboard':'Inventory Operations','Inventory Reporting Dashboard':'Inventory Reporting','Manufacturing Dashboard':'Production Dashboard','Point of Sale Analysis':'POS Analysis','Configuration Dashboard':'Settings','Bank Reconciliation Lines':'Reconciliation Lines','Transfer':'Transfers','POS System':'POS Terminals'}
G={'Repair':'Repairs','Point of Sale (POS)':'Point of Sale'}
if __name__=='__main__':
    only=sys.argv[1:]; S=live(True); W=where(S); B={v[0][2]['workSheetId']:dict(v[0][2],_sec=v[0][3]) for v in W.values()}
    clash=[n for o,n in E.items() if n in W and o in W]; assert not clash,clash
    for o,n in E.items():
        if (only and o not in only) or o not in W: continue
        _,_,w,sec=W[o][0]; AP.edit_worksheet_in_section(s,A,sec,w['workSheetId'],name=n,icon=w['icon'],item_type=w['type'])
    if not only:
        for g in S:
            if g['name'] in G: AP.edit_section(s,A,g['appSectionId'],G[g['name']])
    N={v[0][2]['workSheetId']:dict(v[0][2],_sec=v[0][3]) for v in where(live()).values()}
    ch={B[i]['workSheetName']:{k:(B[i].get(k),N[i].get(k)) for k in B[i] if B[i].get(k)!=N[i].get(k)} for i in B if i in N and B[i]!=N[i]}
    print(len(B),len(N),'entries |',len(ch),'changed:',{n:d.get('workSheetName',('',''))[1] for n,d in ch.items()}); print('anything but the name:',{n:d for n,d in ch.items() if set(d)-{'workSheetName'}}); print('groups:',[g['name'] for g in live()])
