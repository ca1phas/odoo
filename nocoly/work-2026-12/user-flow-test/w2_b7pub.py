exec(open('w2_b7pick.py').read().split("if 'event' in sys.argv")[0])
w=open('w2_pick.id').read()
r=_wf.publish(s,w,True); print((r or {}).get('isPublish')); n=wf_info(w); print(n)
change_log(kind='new workflow',id=w,name=n['name'],finding='WMS-B7',lane='wms2',what='new workflow: when Picked of an operation is ticked or unticked, its open detailed lines get the same',before=None,after=n['version'])
