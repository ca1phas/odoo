from m2_g3a import *
from fixlib import _rel_ids,_sig,_keys,_ws,_wf
I=load(); B=I['B']; L=('MRP-B7','mrp2'); Q=B['Quantity That Counts (Service)']
b=Sheet('By-products',*L); lock(b.id,*L)
try:
    b.load(); bk=b._backup('fields',b.controls); before={c['controlId']:_sig(c) for c in b.controls}
    assert not any(Q in json.dumps(c) for c in b.controls if c['controlId']!=Q), 'still used'
    r=_ws.save_controls(s,b.id,_rel_ids([c for c in copy.deepcopy(b.controls) if c['controlId']!=Q]),version=b.version)
    b.load(); after={c['controlId']:_sig(c) for c in b.controls}
    print('gone',[i for i in before if i not in after]==[Q],'others changed',[i for i in after if before.get(i)!=after[i]])
    change_log(kind='fields',id=b.id,name=b.name,finding=L[0],lane=L[1],steps=['Quantity That Counts (Service)'],what='helper made half an hour ago and not needed taken away again',backup=bk)
finally: unlock(b.id)
v=b.views()[0]; print(v['name'],v.get('filters'))
f0=dict(controlId='6b29ff17bb0a1fd6d9c15f32',dataType=29,spliceType=1,filterType=8,dateRange=0,dateRangeType=0,value='',values=[],minValue='',maxValue='',isAsc=False,dynamicSource=[],advancedSetting={},isGroup=False,groupFilters=[],emptyRule=0)
v['filters']=[f0]; b.save_view(v,['filters'],'the list of by-products of bills stays as it was; those of orders stand on the order')
print(json.dumps(b.views()[0].get('filters'))[:300])
c=I['F']['child']; i=wf_info(c); print(i); 
try: print(_wf.update_process(s,c,name='ZZ obsolete – unused draft sub-process (made 25 Dec by mistake)')); print(wf_info(c)['name'])
except Exception as e: print('rename',repr(e)[:200])
