"""Values lost inside a run and messages without their facts (26 Dec 2026, lane audit).   python3 fixes/me/lost1.py batchjoin|batchleft|activity|interviewer|lot|hours|reserve|expense|task"""
import sys; sys.path[:0]=['/tmp/claude-0/s/540252497051/scratchpad/uft','/tmp/claude-0/s/540252497051/scratchpad/uft/health']
from fixlib import *
import lost
def fid(ws,name):
    l=[c for c,v in lost.FN.items() if v[0]==ws and v[1]==name]
    if len(l)!=1: raise Stop(f'{len(l)} fields {ws} › {name}')
    return l[0]
def ws(name): return next(k for k,v in lost.WS.items() if v==name)
V=lambda n,c:f'${n}-{c}$'; I=lambda n,v:dict(name=n,value=v,type=None,nodeId='')
DMY="function dmy(s) { var m = /(\\d{4})-(\\d\\d?)-(\\d\\d?)(?:[ T](\\d\\d):(\\d\\d))?/.exec(String(s === undefined || s === null ? '' : s)); if (!m) return ''; var h = Number(m[4]); return ('0' + m[3]).slice(-2) + '/' + ('0' + m[2]).slice(-2) + '/' + m[1] + (m[4] && m[4] + m[5] !== '0000' ? ' ' + ('0' + (h % 12 || 12)).slice(-2) + ':' + m[5] + (h < 12 ? ' AM' : ' PM') : ''); }\nfunction text(v) { v = String(v === undefined || v === null ? '' : v).trim(); if (v.charAt(0) === '[') { try { v = JSON.parse(v).join(', '); } catch (e) {} } return v; }\n"
def cond(f,own,name,field,ftype,cid,values):
    vs=[dict(nodeId=v['nodeId'],nodeName=(f.nodes.get(v['nodeId']) or {}).get('name') or 'This process parameter',nodeType=(f.nodes.get(v['nodeId']) or {}).get('type',100),appType=1,actionId='406' if (f.nodes.get(v['nodeId']) or {}).get('type')==SEARCH else '',controlId=v['controlId'],controlName=lost.FN.get(v['controlId'],('','Record ID'))[1],sourceType=0) for v in values]
    return dict(nodeId=own,nodeName=name,nodeType=7,appType=1,actionId='406',filedId=field,filedValue=lost.FN.get(field,('','Record ID'))[1],sourceType=0,filedTypeId=ftype,enumDefault=0,conditionId=cid,conditionValues=vs)
def search(f,after,name,wsname,conds,sorts=None):                 # one record, carry on when there is none
    n=f.add(after,SEARCH,name,action='406',ws=ws(wsname)); f.set(n,dict(appId=ws(wsname),appType=1,actionId='406',filters=[dict(spliceType=1,conditions=[[cond(f,n,name,*c) for c in conds]])],executeType=2,**({'sorts':sorts} if sorts else {}))); return n
def code(f,after,name,src,ins,test):
    n=f.add(after,CODE,name,action='102'); f.set(n,dict(code=DMY+src,inputDatas=[I(k,v) for k,v in ins.items()])); r=f.results(n,test); say('  test:',json.dumps(r,ensure_ascii=False)[:330]); return n
def go(wid,finding,fn,what):
    f=Flow(wid,finding,lane='audit')
    try: may=fn(f); f.publish(may,what)
    except BaseException as e: say('STOPPED',(str(e) or repr(e))[:500]); f.drop(); raise SystemExit(1)
def full(end): return next(w for w in lost.IDX if w.endswith(end))
def batchjoin(f): f.set('The selected transfers',dict(execute=True)); return ['The selected transfers']
def batchleft(f): f.set('The ones that did not go along',dict(execute=True)); return ['The ones that did not go along']
def activity(f):
    n=f.id('The date in words'); d=f.d(n); c=f.code(n); t=f.start if hasattr(f,'start') else None; t=re.match(r'\$([0-9a-f]{24})-',next(x['value'] for x in d['inputDatas'] if x['name']=='due'))[1]
    m=f.id('New activity for you') if 'New activity for you' in [x['name'] for x in f.nodes.values()] else f.id('Activity handed over to you'); old=f.d(m)['sendContent']
    if 'output.more' in c: raise Stop('done already')
    c=c.rstrip()+"\n// Where a meeting is and its link, in the words of the reminder; first the customer or document it is about.\nfunction said(v) { return String(v === undefined || v === null ? '' : v).trim(); }\noutput.more = (said(input.doc) ? ' ' + said(input.doc) + '.' : '') + (meeting && said(input.place) ? ' Place: ' + said(input.place) + '.' : '') + (meeting && said(input.link) ? ' ' + said(input.link) : '');\n"
    A=lambda x:V(t,fid('Activities',x)); f.set(n,dict(code=c,inputDatas=d['inputDatas']+[I('doc',A('Document')),I('place',A('Location')),I('link',A('Videocall URL'))]))
    r=f.results(n,{'due':'2026-12-28 14:30','start':'2026-12-28 14:30','kind':'1','doc':'Applicant Aida','place':'Room 1','link':'https://meet.example/x'}); say('  test:',json.dumps(r,ensure_ascii=False)[:260])
    head=old.split(V(n,'text'))[0]; f.set(m,dict(sendContent=head+V(n,'text')+'.'+V(n,'more'))); say('  ',old[-90:],'->',f.d(m)['sendContent'][-90:]); return [f.nodes[n]['name'],f.nodes[m]['name']]
def interviewer(f):
    a=f.id('The applicant again'); m=f.id('Assigned to you'); st=fid('Activities','Meeting Start')
    n=search(f,a,'The next interview','Activities',[(fid('Activities','Applicant'),29,'33',[dict(nodeId=a,controlId='rowid')]),(fid('Activities','Active'),36,'29',[]),(st,16,'7',[])],[dict(controlId=st,controlType=16,isAsc=False)])
    G=lambda x:V(n,fid('Activities',x)); P=lambda x:V(a,fid('Applicants',x))
    k=code(f,n,'What is said',"// Who, for which job, and when and where the interview is, when one is planned already.\nvar start = text(input.start), now = text(input.now), out = 'You have been assigned as an interviewer for ' + text(input.name) + (text(input.job) ? ', ' + text(input.job) : '') + '.';\nif (start && start.slice(0, 16) >= now.slice(0, 16)) out += ' The interview is on ' + dmy(start) + '.' + (text(input.place) ? ' Place: ' + text(input.place) + '.' : '') + (text(input.link) ? ' ' + text(input.link) : '');\noutput = { text: out };\n",
        dict(name=P("Applicant's Name"),job=P('Job name'),start=G('Meeting Start'),place=G('Location'),link=G('Videocall URL'),now='$5d39140d381d42d20db0c4da-nowTime$'),{'name':'Aida','job':'Sales Manager','start':'2026-12-28 14:30','place':'Room 1','link':'https://meet.example/x','now':'2026-12-26 19:00'})
    f.set(m,dict(sendContent=V(k,'text'))); return ['The next interview','What is said','Assigned to you']
def lot(f):
    t=f.d('Lot about to expire')['selectNodeId']; q=f.id('Internal stock of this lot (Stock Ledger)'); L=lambda x:V(t,fid('Lots & Serial Numbers',x))
    p=search(f,f.id('Mark: expiry reminder sent'),'Its product','Product Variants',[('rowid',2,'1',[dict(nodeId=t,controlId=fid('Lots & Serial Numbers','Product'))])])
    k=code(f,p,'The words of the alert',"// Which lot, of what, how much is left and when it expires.\nvar end = dmy(text(input.expires).slice(0, 10)), n = parseFloat(text(input.left)) || 0;\noutput = { text: 'Lot/serial number ' + text(input.lot) + (text(input.product) ? ' of ' + text(input.product) : '') + ': its alert date has been reached.' + (end ? ' It expires on ' + end + '.' : '') + ' ' + Math.round(n * 1000) / 1000 + ' still in stock. Decide what to do with it: sell it first, send it back or scrap it.' };\n",
        dict(lot=L('Lot/Serial Number'),product=V(p,fid('Product Variants','Display Name')),expires=L('Expiration Date'),left=V(q,'number_fx_id')),{'lot':'LOT-7','product':'[MILK] Milk','expires':'2026-12-30 00:00','left':'24.000'})
    f.set('Lot about to expire',dict(sendContent=V(k,'text'))); return ['Its product','The words of the alert','Lot about to expire']
def hours(f):
    m='Deleted hours are on an invoice'; t=re.search(r'"nodeId": "([0-9a-f]{24})"',json.dumps(f.d('Their order line')['filters'][0]['conditions'][0][0]['conditionValues']))[1]; A=lambda x:V(t,fid('Analytic Lines',x))
    y=f.id('Yes') if [x['name'] for x in f.nodes.values()].count('Yes')==1 else [i for i,x in f.nodes.items() if x['name']=='Yes'][-1]
    say('  path',y[-4:],f.nodes[y].get('name')); p=search(f,y,'The invoice they are on','Invoices',[('rowid',2,'1',[dict(nodeId=t,controlId=fid('Analytic Lines','Billed On'))])])
    f.set(m,dict(sendContent=f"The hours you deleted ({A('Quantity')} h, {A('Description')}) are on the invoice {V(p,fid('Invoices','Number'))}. If they should not be billed, make a credit note for them; if they should, enter them again.")); return ['The invoice they are on',m]
def reserve(f):
    c=f.id('Current'); ref=V(c,fid('Transfers','Reference')); ch=[]
    for i,x in f.nodes.items():
        if x['type']==CC:
            o=f.d(i)['sendContent']
            if '$' not in o: f.set(i,dict(sendContent=ref+': '+o[0].lower()+o[1:] if False else ref+': '+o)); ch.append(x['name'])
    return ch
def expense(f):
    o=f.d('About a request')['sendContent']; e=V(f.id('The employee'),fid('Employees','Employee Name')); assert o.startswith('An expense waits for your approval'); f.set('About a request',dict(sendContent=o.replace('An expense waits',f'An expense of {e} waits',1))); return ['About a request']
def task(f):
    t=f.id('The task'); T=lambda x:V(t,x); D=[c for c,v in lost.FN.items() if v[0]=='Tasks' and v[1]=='Deadline' and len(c)==24][0]
    y=f.id('Yes'); p=search(f,y,'Its project','Projects',[('rowid',2,'1',[dict(nodeId=t,controlId=fid('Tasks','Project'))])])
    k=code(f,p,'What is said',"// Which task, in which project, and until when.\noutput = { text: 'You have been assigned to the task ' + text(input.title) + (text(input.project) ? ' in the project ' + text(input.project) : '') + '.' + (dmy(input.deadline) ? ' Deadline: ' + dmy(input.deadline) + '.' : '') };\n",dict(title=T(fid('Tasks','Title')),project=V(p,fid('Projects','Name')),deadline=T(D)),{'title':'Draw the plan','project':'New shop','deadline':'2026-12-30 17:00'})
    f.set('New task for you',dict(sendContent=V(k,'text'))); return ['Its project','What is said','New task for you']
J={'batchjoin':[('90b2e','LOST-1',batchjoin,'Transfers chosen on a batch take the Responsible of the batch: the list is read before the choice is emptied')],
   'batchleft':[('2305b','LOST-2',batchleft,'Transfers that are left out of a batch at Validate go on to the next automatic batch: the list is read before they leave')],
   'activity':[('cc25b','LOST-3',activity,'The notice about a new meeting says where it is and gives its link'),('097b2','LOST-3',activity,'The notice about a meeting that is handed over says where it is and gives its link')],
   'interviewer':[('565d0','LOST-4',interviewer,'An interviewer is told the job, and when and where the interview is')],
   'lot':[('54d79','LOST-5',lot,'The expiry alert names the lot, its product, the expiration date and what is left')],
   'hours':[('76d30','LOST-6',hours,'The notice about deleted hours names the hours and the invoice')],
   'reserve':[('c45cd','LOST-7',reserve,'The notice names the transfer'),('d4ee6','LOST-7',reserve,'The notice names the transfer')],
   'expense':[('5b928','LOST-8',expense,'The approver is told whose expense it is')],
   'task':[('28479','LOST-9',task,'The notice about a new task names its project and its deadline')]}
if __name__=='__main__':
    for k in sys.argv[1:]:
        for e,fi,fn,what in J[k]: go(full(e),fi,fn,what)
