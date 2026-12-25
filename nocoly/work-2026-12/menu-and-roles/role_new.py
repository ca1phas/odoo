import json,collections
D=json.load(open('buttons_live.json')); M=json.load(open('roles_live.json')); T0=1798128000; new=lambda i: len(str(i))==24 and int(str(i)[:8],16)>=T0
sees=lambda sh: any(v['canRead'] for v in sh['views'])
R={n:{sh['sheetId']:sh for sh in m['sheets']} for n,m in M.items()}
# level: 20 own records, 30 own and subordinates' ..., 100 all
if __name__=='__main__':
    print('levels in use',collections.Counter((sh['readLevel'],sh['editLevel'],sh['removeLevel']) for m in M.values() for sh in m['sheets'] if sees(sh)).most_common(12)); v=next(v for sh in R['Accounting Read-only'].values() if sees(sh) for v in sh['views'] if v['canRead']); print('a view',v)
    print('\nNEW VIEWS'); 
    for i,nm in D['sheets'].items():
        for v in R['Member'][i]['views']:
            if new(v['viewId']) and nm!='Operation Deck':
                users=[n for n in M if sees(R[n][i])]; o=[n for n in users if any(x['viewId']==v['viewId'] and x['canRead'] for x in R[n][i]['views'])]
                print(f"  {nm} › {v['viewName']} | open {o} | use the list but not this view: {[n for n in users if n not in o]}")
    print('\nNEW BUTTONS'); k=0
    for i,l in D['buttons'].items():
        for b in l:
            if new(b['btnId']) and b['status']==1 and not b.get('disabled'):
                k+=1; users=[n for n in M if sees(R[n][i])]; ro=[n for n in users if not any(v['canEdit'] for v in R[n][i]['views'])]; cl=[n for n in users if b['btnId'] in [ (x.get('btnId') or x.get('buttonId') or x) if isinstance(x,dict) else x for x in (R[n][i].get('unableCustomButtons') or [])]]
                print(f"  {D['sheets'][i]} › {b['name']} | users {len(users)} | can only read: {ro} | already closed: {cl}")
    print(k,'new buttons')
