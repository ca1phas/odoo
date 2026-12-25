# Projects: Recreate off (Copy does the whole job; Recreate opens the form, and what is typed there would be emptied again). Same as Orders, where only the right one of the two is on.
from lc import *
W=ws_id('Projects')
def get():
    r=s.api_call('Worksheet','GetSwitchPermit',{'worksheetId':W,'appId':APP}); return r if isinstance(r,list) else r.get('data',r)
lock(W,'PRJ-B19','project')
try:
    a=get(); p=f"{FIX}/backup/{W}.switches.{now():%d%H%M%S}.json"; json.dump(a,open(p,'w'),ensure_ascii=False)
    print([x for x in a if x['type']==37])
    new=copy.deepcopy(a)
    for x in new:
        if x['type']==37: x['state']=False
    r=s.api_call('Worksheet','BatchEditSwitch',{'worksheetId':W,'switchList':new}); print(str(r)[:120])
    b=get(); k=lambda l:{x['type']:{q:v for q,v in x.items()} for x in l}; d={t:(k(a).get(t),k(b).get(t)) for t in set(k(a))|set(k(b)) if k(a).get(t)!=k(b).get(t)}; print('differs:',d); assert set(d)=={37}
    change_log(kind='switch',id=W,name='Projects',finding='PRJ-B19',lane='project',steps=['Recreate (37)'],what='Recreate off in the menu of a project; Copy, right beside it, does the whole job. What was typed on the form of Recreate would have been emptied again',before='on',backup=os.path.basename(p))
finally: unlock(W)
