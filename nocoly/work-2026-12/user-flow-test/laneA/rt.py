from act import *
def allrows():
    rows=[]
    for p in range(1,20):
        r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':W.id,'appId':APP,'viewId':W.id,'pageIndex':p,'pageSize':100,'searchType':1,'status':1}); d=r.get('data',r); l=(d.get('data') if isinstance(d,dict) else d) or []
        rows+=l
        if len(l)<100: break
    return rows
if __name__=='__main__':
    rows=allrows(); n=now().strftime('%Y-%m-%d %H:%M:%S'); e=0
    for x in rows:
        st=x.get(F['Status']) or ''; fut=(x.get(F['Due Date']) or '')>n and 'e57ab284' in st
        if not x.get(F['RT']): e+=1
        if fut: print(x['rowid'][:8],x.get(F['Summary'])[:40],'| start',x.get(F['Meeting Start']),'| due',x.get(F['Due Date']),'| rem',x.get(F['Reminder']),'| meeting',x.get(F['Type creates a calendar event']),'| RT',x.get(F['RT']),'| to',','.join(a['fullname'][:12] for a in json.loads(x.get(F['Assigned To']) or '[]')))
    print(len(rows),'records,',e,'without a reminder time')
