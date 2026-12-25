# who may press what: 30 roles x every button that is shown somewhere
import sys,json,collections; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/buttons'); import look
D='/tmp/claude-0/s/904649822862/scratchpad/buttons/'; R=json.load(open(D+'roles_now.json')); B=json.load(open('/tmp/claude-0/s/904649822862/scratchpad/dates/buttons_all.json'))
R={n:r for n,r in R.items() if r.get('sheets') and r.get('roleType') in(0,None) and n not in('Administrator','Operator','Developer','Charger')}
def sh(r,i): return next((x for x in r['sheets'] if x['sheetId']==i),None)
rows=[]
for b in B:
    if b['name'].startswith('ZZ'): continue
    o=[]; v=[]
    for n,r in R.items():
        s=sh(r,b['wsId'])
        if not s or not any(x['canRead'] for x in s['views']): continue
        shut={x if isinstance(x,str) else x.get('buttonId') or x.get('btnId') for x in s.get('unableCustomButtons') or []}
        if b['btnId'] in shut: continue
        o.append(n); 
        if not any(x['canEdit'] for x in s['views']) and not s.get('canAdd'): v.append(n)
    see=[n for n,r in R.items() if (lambda s: s and any(x['canRead'] for x in s['views']))(sh(r,b['wsId']))]
    rows.append({'ws':b['ws'],'name':b['name'],'btnId':b['btnId'],'group':look.MEANING[look.of(b['ws'],b['name'])[0]],'open':o,'see':len(see),'viewOnly':v,'desc':b.get('desc') or '','views':len(b.get('displayViews') or []) if not b.get('isAllView') else 'all','cond':bool(b.get('filters')),'ask':bool(b.get('enableConfirm') or b.get('confirmMsg')) or b['clickType']==3})
json.dump(rows,open(D+'audit.json','w'),ensure_ascii=False)
if __name__=='__main__':
    print(len(R),'roles',list(R)); closed=sum(1 for x in rows if len(x['open'])<x['see']); print('buttons',len(rows),'| closed for at least one role that sees the record:',closed,'| open to every role that sees it:',len(rows)-closed)
    print('\nOPEN TO ROLES THAT CANNOT EDIT THE RECORD:')
    for x in rows:
        if x['viewOnly']: print(' ',x['ws'],'>',x['name'],f"[{x['group']}]",'|',', '.join(x['viewOnly']))
    print('\nSTOP / FINISH / CAREFUL BUTTONS OPEN TO MANY ROLES (6+):')
    for x in rows:
        if x['group'].split(':')[0] in('stop','careful','finish or approve') and len(x['open'])>=7: print(' ',x['ws'],'>',x['name'],len(x['open']),'of',x['see'],'|',', '.join(x['open'])[:260])
