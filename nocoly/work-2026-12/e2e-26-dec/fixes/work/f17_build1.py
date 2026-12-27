"""E2E-FIN-17: Confirm refuses a document whose lines are still being made. Field, Credit Note, Confirm one document."""
import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
import fixlib
INV='6aa90facf363582dd37a62f7'; NOW='$5d39140d381d42d20db0c4da-nowTime$'; NAME='Lines Being Made (Service)'
FIND='E2E-FIN-17'; LANE='financer'
def field():
    w=Sheet('Invoices',FIND,lane=LANE); have=[c for c in w.controls if c['controlName']==NAME]
    if have: fixlib.unlock(INV); return have[0]['controlId']
    like=next(c for c in w.controls if c['type']==2 and c.get('fieldPermission')=='011' and '(Service)' in c['controlName'])
    new=w.add([dict(controlName=NAME,type=2,enumDefault=like['enumDefault'],alias='x_lines_busy',desc='Set while the lines of the document are being made.',hint='',fieldPermission='011',sectionId=like.get('sectionId') or '',row=9999,col=0,size=like.get('size') or 12,advancedSetting={'sorttype':'en'},required=False,attribute=0,userPermission=0)],'new hidden text field: since when the lines of the document are being made')
    return new[NAME]
MARK=field(); say('field',MARK)
setm={'fieldId':MARK,'type':2,'fieldValue':NOW}; clr={'fieldId':MARK,'type':2,'isClear':True}
def fields(d,one): d['fields']=[x for x in d.get('fields') or [] if x.get('fieldId')!=MARK]+[one]
def done(f,after,name,node):
    a=f.add(after,ACTION,name,action='2',ws=INV); f.set(a,{'appId':INV,'appType':1,'actionId':'2','selectNodeId':f.id(node),'fields':[clr]}); return a
if __name__=='__main__':
    # 1. Confirm first knows the mark
    f=Flow('6aed2a4a25c83a31540eb6aa',FIND,LANE); X='Check the document and its date'; st=next(r['id'] for r in f.rows if r['type']==START); c=f.code(X)
    say('code ends:',c.rstrip()[-260:].replace('\n',' / '))
    if 'x_lines_busy' not in c:
        c=c.rstrip()+"""

// The lines of a document that Credit Note, Create Invoice and the like make come one after the other, under load over half a minute.
// Confirmed in that time it was posted with the lines there were (27 Dec 2026: 20 of 40). In: making (Lines Being Made, x_lines_busy:
// since when; emptied when all lines are there), moment (now). A mark older than an hour is one of a run that failed and no longer counts.
(function () {
  function at(v) { var m = String(v === undefined || v === null ? '' : v).match(/(\\d{4})\\D(\\d{1,2})\\D(\\d{1,2})\\D+(\\d{1,2}):(\\d{1,2})(?::(\\d{1,2}))?/); return m ? Date.UTC(+m[1], m[2] - 1, +m[3], +m[4], +m[5], +(m[6] || 0)) : 0; }
  var mark = String(input.making === undefined || input.making === null ? '' : input.making).trim(), a = at(mark), b = at(input.moment);
  if (!mark || String(input.mode) !== 'confirm' || (a && b && b - a > 3600000)) return;
  output.refusal = 'The lines of this document are still being made. Look at it again in a moment, then confirm it.';
})();
"""
        def ch(d):
            d['code']=base64.b64encode(c.encode()).decode(); d['inputDatas']=[i for i in d['inputDatas'] if i['name'] not in('making','moment')]+[{'name':'making','value':f'${st}-{MARK}$'},{'name':'moment','value':NOW}]
        f.set(X,ch)
        f.publish([X],'Confirm refuses a document whose lines are still being made')
    # 2. Credit Note sets it and takes it off
    f=Flow('6ad9e5b04c214f5981bdde03',FIND,LANE)
    for n in ('Make the customer credit note','Make the vendor credit note','Make the new draft'): f.set(n,lambda d: fields(d,setm))
    done(f,'One credit note line per invoice line','All its lines are there','Find the credit note just made'); done(f,'The same lines on the new draft','All lines of the new draft are there','Make the new draft')
    f.publish(['Make the customer credit note','Make the vendor credit note','Make the new draft','All its lines are there','All lines of the new draft are there'],'The credit note and the new draft say that their lines are still being made, until all of them are there')
