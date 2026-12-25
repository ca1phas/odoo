import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
import subprocess
def rows(sh,kw='TEST'):
    r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':sh.id,'appId':APP,'viewId':sh.id,'pageIndex':1,'pageSize':200,'searchType':1,'status':1,'sortControls':[],'filterControls':[],'keyWords':kw}); d=r.get('data',r); return (d.get('data') if isinstance(d,dict) else d) or []
def job(ws,a,b,bad,good,pick):
    sh=Sheet(ws,'DATES','dates'); A,B=sh.c(a)['controlId'],sh.c(b)['controlId']; t=[c for c in sh.controls if c.get('attribute')==1][0]['controlId']; R=[x for x in rows(sh) if x.get(A) and x.get(B) and pick in str(x.get(t))]; x=R[0]; d=datetime.datetime.strptime(x[A][:10],'%Y-%m-%d')
    return sh,B,x[B],dict(n=f"{ws} {x.get(t)} start {x[A]}",w=sh.id,row=x['rowid'],f=b,bad=(d-datetime.timedelta(days=2)).strftime(bad),good=(d+datetime.timedelta(days=3)).strftime(good))
J=[job('Maintenance Requests','Scheduled Date','Scheduled End','%d/%m/%Y 01:02:03 PM','%d/%m/%Y 05:06:07 PM','TEST UAT SERVICE'),job('Projects','Start Date','Expiration Date','%d/%m/%Y','%d/%m/%Y','TEST')]
js=open('../dates/rule.js',encoding='utf-8').read(); P=[]
for (sh,B,old,x),tag in zip(J,('ga','gb')): p=subprocess.Popen(['./e','-t','75',tag],stdin=subprocess.PIPE,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True); p.stdin.write('const X='+json.dumps(x,ensure_ascii=False)+';\n'+js); p.stdin.close(); P.append(p)
for p,(sh,B,old,x) in zip(P,J):
    print('\n'.join(l[:420] for l in p.stdout.read().splitlines() if 'NOTE' not in l and l.strip())); g=s.api_call('Worksheet','GetRowDetail',{'worksheetId':sh.id,'rowId':x['row'],'getType':1,'appId':APP}); g=g.get('data',g); now_=json.loads(g['rowData']).get(B); print('   stored now:',now_,'| wanted from',x['good'],'| before',old)
    c=sh.c(B); s.api_call('Worksheet','UpdateWorksheetRow',{'worksheetId':sh.id,'appId':APP,'rowId':x['row'],'newOldControl':[{'controlId':B,'controlName':c['controlName'],'type':c['type'],'value':old}],'projectId':'f887b7cc-6832-416c-8e7e-c730aec70a21'}); print('   put back')
