from fixlib import *
from fixlib import _wf
F=json.load(open('wmslib/b19.json'))
for w,k in((F['sub'],'new sub-process'),(F['wid'],'new workflow')):
    r=subprocess.run(['hap','--profile','nocoly','workflow','validate',w,'-a',APP],capture_output=True,text=True)
    if not re.search(r'canPublish\s+true',r.stdout): print(r.stdout[-700:]); break
    if wf_info(w)['status']!=2:
        print((_wf.publish(s,w,True) or {}).get('isPublish')); i=wf_info(w); print(i['name'],i['on'],i['status']); change_log(kind=k,id=w,name=i['name'],finding='MRP-B19',lane='wms',what='a finished manufacturing order names the lots used and made',before='',after=i['version'])
