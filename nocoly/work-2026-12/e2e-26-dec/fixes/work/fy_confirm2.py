"""E2E-FIN-B13, 2: a document whose booking refuses goes back to draft.   fy_confirm2.py try | publish"""
import sys; A=sys.argv[1:]; sys.argv=['x']; sys.path[:0]=['/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work','/tmp/claude-0/s/540252497051/scratchpad/uft']
from salesr_lib import *
import fy_b13 as T
W='6aed2a4a25c83a31540eb6aa'; INV='6aa90facf363582dd37a62f7'; BOOK='6b152b6b406cffbe8acf65f2'; STATUS='6aa9f847e54d2a34fa4dfeef'; WHY='6b152b7a6833155b66a41433'
POSTED={'key':'4524c691-8ce2-46bf-8a27-c2a857379a81','value':'Posted'}; DRAFT_='0979d4bb-c722-4fa4-9591-1bfb0fb04d05'
N1,Q,Y,N,N2='The document, if it could not be booked','Is it booked?','Yes','No: back to draft','It is a draft again'
label=f'v2 {T.now():%H%M}'; docs=[T.make('inv',label,1),T.make('inv',label,2)] if A[0]=='publish' else []; t0=time.time()
f=Flow(W,'E2E-FIN-B13','financey')
try:
    st,sn=f.rows[0]['id'],f.rows[0]['name']; nxt=[r['name'] for r in f.rows]; assert nxt[nxt.index('Book the document')+1]=='What it reverses'
    a=f.add(BOOK,SEARCH,N1,action='406',ws=INV)
    f.set(a,{'appId':INV,'appType':1,'actionId':'406','executeType':2,'sorts':[{'controlId':'ctime','controlType':16,'isAsc':True}],'filters':[{'spliceType':1,'conditions':[[cond(a,N1,SEARCH,'406','rowid','Record ID',2,'9',[ref(st,sn,0,'','rowid','Record ID')]),cond(a,N1,SEARCH,'406',STATUS,'Status',11,'1',[{'value':POSTED}]),cond(a,N1,SEARCH,'406',WHY,'Why it was not confirmed',2,'7')]]}]})
    g,p=branch(f,a,Q,[(Y,[[cond(a,N1,SEARCH,'406','rowid','Record ID',2,'8')]]),(N,None)],move=True)
    like=next(copy.deepcopy(x) for x in f.d('Post the document')['fields'] if x['fieldId']==STATUS); like['fieldValue']=DRAFT_
    b=f.add(p[1],ACTION,N2,action='2',ws=INV); f.set(b,{'appId':INV,'appType':1,'actionId':'2','selectNodeId':a,'fields':[like]})
    f._read(); mp=(f.raw.get('data') or f.raw)['flowNodeMap']
    def walk(i,dep=0,seen=None):
        seen=set() if seen is None else seen
        while i and i in mp and i not in seen:
            seen.add(i); n=mp[i]; say('  '*dep+'- '+str(n.get('name')))
            for q in n.get('flowIds') or []: say('  '*(dep+1)+'> '+str(mp[q].get('name') or '(else)')); walk(mp[q].get('nextId'),dep+2,seen)
            i=n.get('nextId')
    walk(BOOK)
    D=f.diff(quiet=True); mine=[N1,Q,Y,N,N2]; echo=[n for n in D if n not in mine]; say('differs:',sorted(D)); assert all(all(x.startswith('.batchNodes') for x in D[n]) for n in echo),{n:D[n][:3] for n in echo}; e=f.d(a); assert e.get('executeType')==2; ok,tx=f.check(); say('valid',ok,'' if ok else tx[:400])
    if not ok or A[0]!='publish': f.drop(); raise SystemExit
    time.sleep(max(0,15-(time.time()-t0))); before=f.info['version']; f.publish(mine+echo,'A document whose booking refuses goes back to draft with its number and the reason; before it stayed Posted without a journal entry')
except SystemExit: raise
except BaseException as e:
    import traceback; traceback.print_exc(limit=2)
    try: f.drop()
    except Exception as x: say('drop',repr(x)[:200])
    raise SystemExit(1)
T.press(INV,'Confirm',docs[0]); t=time.time(); r=None
while time.time()-t<50:
    time.sleep(2); r=T.look(docs[0])
    if T.right(r): break
if T.right(r): say(T.hms(),f'own invoice confirmed and booked {time.time()-t:.0f} s after the press:',{k:r[k] for k in('number','status','items','debit','total')})
else: say('NOT RIGHT, taking the version back:',r); undo(W,before,lane='financey',why='own test invoice was not confirmed'); raise SystemExit(1)
# one that cannot be booked: the tax ids of a line name a tax that is not there
l=T.linked(T.LINES,'Invoice',docs[1])[0]; good=T.val(T.LINES,'Tax ids',l); s.api_call('Worksheet','UpdateWorksheetRow',{'worksheetId':T.LINES,'appId':APP,'rowId':l['rowid'],'newOldControl':T.fields(T.LINES,{'Tax ids':'["00000000-0000-0000-0000-000000000000"]'}),'triggerWorkflow':False}); time.sleep(1); T.press(INV,'Confirm',docs[1]); t=time.time(); seen=[]
while time.time()-t<30:
    r=T.look(docs[1]); v=(r['status'],r['number'],r['items'],r['why'][:70])
    if not seen or seen[-1][1]!=v: seen.append((round(time.time()-t),v))
    time.sleep(1.5)
say('cannot be booked:',seen)
s.api_call('Worksheet','UpdateWorksheetRow',{'worksheetId':T.LINES,'appId':APP,'rowId':l['rowid'],'newOldControl':T.fields(T.LINES,{'Tax ids':good}),'triggerWorkflow':False}); time.sleep(1); T.press(INV,'Confirm',docs[1]); t=time.time()
while time.time()-t<50:
    time.sleep(2); r=T.look(docs[1])
    if T.right(r): break
say('put right and confirmed again:',T.right(r),{k:r[k] for k in('number','status','items','debit','why')})
