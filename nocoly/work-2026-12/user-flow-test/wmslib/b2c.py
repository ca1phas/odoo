exec(open('wmslib/b2b.py').read().split("try:\n")[0])
import inspect
C='6b2e070affa867db9166d8fd'; print(inspect.signature(_wf.rename_process),inspect.signature(_wf.publish))
N='Inventory Sub - a scanned line takes the scanned quantity'
try:
    try: _wf.rename_process(s,C,N)
    except TypeError: _wf.rename_process(s,APP,C,N)
    r=_wf.publish(s,C,True); print('child',(r or {}).get('isPublish')); i=wf_info(C); print(i); assert i['on'] and i['status']==2
    change_log(kind='new workflow',id=C,name=N,finding='WMSC-B2',lane='wms',what='new sub-process of Validate: a line that was scanned takes the scanned quantity as its quantity and is ticked as picked',before=None,after=i['version'])
    f.set(j['n'],lambda d:d.update(subProcessName=N))
    f.publish([f.nodes[x]['name'] for x in f.added],'A transfer that was scanned in part: what was scanned is what is done, the rest is asked as a backorder')
except BaseException as e:
    import traceback; traceback.print_exc(); f.drop()
