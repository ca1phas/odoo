import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat/wmslib')
from k_w import *
from fixlib import _fn,_wf
g=mk(F['sub'],'sub')
for r in list(g.rows):
    if r['type']==MANY or (r['type']==FORMULA and r['action']=='107'): g.set(r['id'],{'execute':True})
g._read(); print([(r['name'],g.det[r['id']].get('execute')) for r in g.rows if r['type'] in(MANY,FORMULA)])
names={'sub':('Manufacturing Sub - How many sets the parts are enough for','Works out how many whole sets the parts of a bill are enough for and writes On Hand and Forecasted of the set.')}
subprocess.run(['hap','--profile','nocoly','workflow','update',F['sub'],'-n',names['sub'][0],'-d',names['sub'][1]],capture_output=True)
for k,kind in(('sub','new sub-process'),('w2','new workflow'),('w1','new workflow')):
    w=F[k]; r=subprocess.run(['hap','--profile','nocoly','workflow','validate',w,'-a',APP],capture_output=True,text=True)
    if not re.search(r'canPublish\s+true',r.stdout): print(k,r.stdout[-600:]); break
    if wf_info(w)['status']!=2 or not wf_info(w)['on']:
        print(k,(_wf.publish(s,w,True) or {}).get('isPublish')); i=wf_info(w); print(i['name'],i['on'],i['status']); change_log(kind=kind,id=w,name=i['name'],finding='MRP-B13',lane='wms',what='On Hand and Forecasted of a set follow its parts',before='',after=i['version'])
