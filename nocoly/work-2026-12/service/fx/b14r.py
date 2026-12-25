from fixlib import *
al=ws_id('Analytic Lines'); import fixlib
hits=[]
for n in ['Tasks','Projects','Monthly Timesheets','Employees','Orders','Order Lines','Invoices','Invoice Lines','Analytic Accounts','Time Off','Contacts','Products','Units & Packagings','Chart of Accounts']:
    try: c=s.api_call('Worksheet','GetWorksheetInfo',{'worksheetId':ws_id(n),'getTemplate':True})['template']['controls']
    except Exception as e: print(n,str(e)[:60]); continue
    for x in c:
        if x['type'] in(29,34) and x.get('dataSource')==al: a=x['advancedSetting']; hits.append((n,x['controlName'],x['controlId'])); print(n,'|',x['controlName'],x['type'],x['fieldPermission'],'showtype',a.get('showtype'),'del',a.get('allowdelete'),'cancel',a.get('allowcancel'))
if len(sys.argv)>1:
    for n,f,i in [h for h in hits if h[0] not in('Order Lines','Invoice Lines')]:
        w=Sheet(n,'PRJ-B14','service')
        if w.c(i)['advancedSetting'].get('allowdelete')!='0':
            def ch(c): c['advancedSetting']={**c['advancedSetting'],'allowdelete':'0'}
            w.change({i:ch},'no Delete on a row of the table of hours')
