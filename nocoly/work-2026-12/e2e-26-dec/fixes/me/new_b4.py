"""E2E-NEW-B4: the invitation to an interview goes out with its place and the link to the meeting (Travis, 26 Dec 2026, 18:27).   python3 fixes/me/new_b4.py field|flow|button"""
import sys,copy,json; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
P='6b2ac35dfde3866cd8701c52'; T='6b2ac35fbecccd95cfb83dd8'; PLACE='6b2ac2f0ee32e0febcf0825d'; INVITE='6b2ac2f0ee32e0febcf0825e'; URL='6ab2102be43d174ab375482e'; LOC='6ab2102be43d174ab375482c'
def link():
    w=Sheet('Applicants','E2E-NEW-B4',lane='me'); w.load(); l=[c for c in w.controls if c['controlName']=='Interview Link']; return l[0]['controlId'] if l else ''
do=sys.argv[1]
if do=='field':
    w=Sheet('Applicants','E2E-NEW-B4',lane='me'); w.load()
    if link(): say('there already',link())
    else:
        c={k:v for k,v in w.c('Interview Place').items() if k in ('type','row','col','size','enumDefault','fieldPermission','advancedSetting')}
        w.add([dict(c,controlName='Interview Link',alias='x_interview_link',desc='The link to the online meeting, for example Google Meet or Teams.')],'A field for the link of an online interview')
    w.load(); w.change({'Interview Place':{'desc':'A room or an address.'}},'The help of Interview Place: the link has a field of its own now'); say(link())
if do=='flow':
    L=link(); assert L; f=Flow(P,'E2E-NEW-B4',lane='me')
    try:
        V=lambda c:f'${T}-{c}$'; I=lambda n,v:dict(name=n,value=v,type=None,nodeId='')
        c=f.code('When it is'); a='output = problem ?'; assert c.count(a)==1 and 'input.link' not in c
        c=c.replace(a,"if (!problem && Number(String(input.invite || '').trim()) === 1 && !String(input.place || '').trim() && !String(input.link || '').trim()) problem = 'say where it is (a place or a meeting link).';\n"+a)
        f.set('When it is',dict(code=c,inputDatas=f.d('When it is')['inputDatas']+[I('invite',V(INVITE)),I('place',V(PLACE)),I('link',V(L))])); f.results('When it is',{'times':'2027-01-08 10:00|2027-01-08 11:00','place':'Room 1'})
        c=f.code('The words of the email'); a='place: text(input.place) }'; assert c.count(a)==1
        c=c.replace(a,"place: [text(input.place), text(input.link)].filter(function (x) { return x; }).join(', ') }")
        d=f.d('The words of the email')['inputDatas']; f.set('The words of the email',dict(code=c,inputDatas=d+[I('link',V(L))])); f.results('The words of the email',{x['name']:(x['value'] if '$' not in (x['value'] or '') else {'email':'a@example.com','want':'1','text':'Dear {applicant}'}.get(x['name'],'x')) for x in d})
        def url(d):
            loc=next(x for x in d['fields'] if x['fieldId']==LOC); u=next(x for x in d['fields'] if x['fieldId']==URL); u.update({k:copy.deepcopy(v) for k,v in loc.items() if k not in ('fieldId','alias')}); u['fieldValue']=V(L); u['fieldValueId']=L
        f.set('The interview',url)
        def empty(d):
            p=next(x for x in d['fields'] if x['fieldId']==PLACE); d['fields'].append(dict(copy.deepcopy(p),fieldId=L,alias='x_interview_link'))
        f.set('Empty the form',empty)
        f.publish(['When it is','The words of the email','The interview','Empty the form'],'An interview keeps the link of the meeting, and the applicant is invited only when there is a place or a link')
    except BaseException as e: say('STOPPED',(str(e) or repr(e))[:700]); f.drop(); raise SystemExit(1)
if do=='button':
    L=link(); assert L; w=Sheet('Applicants'); b=w.button('Meeting'); ws=w.id
    if any(x['controlId']==L for x in b['writeControls']): say('in the window already'); raise SystemExit
    sys.path.insert(0,'/home/user/odoo/nocoly/build'); src=open('/home/user/odoo/nocoly/build/buttons.py').read(); i=src.index('def ids('); j=src.index('def save_look('); ns={'re':re,'copy':copy,'json':json}; exec(src[i:j],ns)
    json.dump(b,open(f'{FIX}/backup/button-Meeting-{now():%d%H%M%S}.json','w'),ensure_ascii=False); wc=copy.deepcopy(b['writeControls']); k=next(n for n,x in enumerate(wc) if x['controlId']==PLACE); wc.insert(k+1,{'controlId':L,'type':2,'defsource':''})
    p={k:b.get(k) for k in ('btnId','name','isAllView','relationControl','writeType','writeObject','clickType','showType','enableConfirm','verifyPwd','workflowType','isBatch','color','icon')}
    p.update(worksheetId=ws,appId=APP,filters=[ns['cond'](x) for x in b.get('filters') or []],confirmMsg=b.get('confirmMsg') or '',sureName=b.get('sureName') or '',cancelName=b.get('cancelName') or '',workflowId=b.get('workflowId') or '',desc=(b.get('desc') or '').strip(),writeControls=wc,addRelationControlId=b.get('addRelationControl') or '',advancedSetting=b.get('advancedSetting') or {},displayViews=b.get('displayViews') or [])
    s.api_call('Worksheet','SaveWorksheetBtn',p); a=w.button('Meeting'); moved=[k for k in set(a)|set(b) if k not in ('updateTime','updateAccountId','iconUrl') and (a.get(k) or '')!=(b.get(k) or '')]; say('differs after saving:',moved,'| fields of the window:',[x['controlId'][-4:] for x in a['writeControls']])
    change_log(kind='button',id=b['btnId'],name='Applicants › Meeting',finding='E2E-NEW-B4',lane='me',steps=moved,what='The window asks for the link of the meeting')
