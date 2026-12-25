import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat/work_master')
from rl import *
V,C=['Vendors'],['Customers']
T={'Purchase User':V,'Purchase Administrator':V,'Salesperson - Personal Pipeline':C,'Sales Manager':C,'Accounting Administrator':C+V,'Accountant':C+V,'Invoicing':C+V,'Accounting Read-only':C+V}
only=[a for a in sys.argv[1:] if a!='go'] or list(T)
for n in only:
    R=Role(n,'MASTER-B6')
    try:
        x=R.sheet('Contacts'); base=next(v for v in x['views'] if v['viewName']=='Contacts')
        assert base['canRead']
        for w in T[n]:
            v=next(v for v in x['views'] if v['viewName']==w)
            for a in ('canRead','canEdit','canRemove'): v[a]=base[a]
        p=R.plan(); print(n,[(k[2][:-5],k[3],b) for k,(a,b) in p.items()])
        if 'go' not in sys.argv: R.drop(); continue
        if not p: print(' nothing to do'); R.drop(); continue
        if not R.save('may open the view(s) '+' and '.join(T[n])+' of Contacts, with the rights of the view Contacts'): print('STOPPED'); break
    except BaseException: R.drop(); raise
