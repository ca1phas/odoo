"""E2E-NEW-B34, step 1c: the call goes over the line only when it is still there (a line deleted within seconds would make the run fail).   build1c.py [publish]"""
import sys; sys.argv=[sys.argv[0]]+sys.argv[1:]
from build1 import *; from build1 import _fn, _wf
f=Flow(A_LINE,ID,LANE)
try:
    st,sn=f.rows[0]['id'],f.rows[0]['name']; X='Work them out after the last change'; L='The line, if it is still there'; p=next(r['id'] for r in f.rows if r['name']=='Many: once, after the last change')
    a=f.add(p,MANY,L,action='400',ws=LINES); f.set(a,{'appId':LINES,'appType':1,'actionId':'400','execute':True,'sorts':[{'controlId':'ctime','controlType':16,'isAsc':True}],'filters':[{'spliceType':1,'conditions':[[cond(a,L,MANY,'400','rowid','Record ID',2,'1',[ref(st,sn,0,'','rowid','Record ID')])]]}]})
    f.set(X,lambda d:d.update(selectNodeId=a)); f._read(); f.show(); d=f.diff(quiet=True); print('differs',d); ok,t=f.check(); print('valid',ok,'' if ok else t[:500])
    if ok and 'publish' in sys.argv: save(line_version=f.publish([X,L],'the lines are worked out only when the changed line is still there'))
    else: f.drop()
except BaseException as e: print(repr(e)[:900]); f.drop(); raise
