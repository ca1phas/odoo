from fixlib import *
w=Sheet('Projects','PRJ-B19','service')
base=dict(row=9999,col=0,size=6,fieldPermission='011',required=False)
new=w.add([dict(base,controlName='Its own record (Service)',type=2,enumDefault=2,alias='x_project__own',advancedSetting={"analysislink":"1","sorttype":"en"}),
           dict(base,controlName='Is a copy (Service)',type=36,alias='x_project__is_copy',advancedSetting={"showtype":"0","defsource":'[{"cid":"","rcid":"","staticValue":"0"}]'})],'hidden helper fields: which record this is, and that it was made with Copy')
json.dump(new,open('svc3_b19.json','w'))
for n in new:
    c=w.c(n); print(n,c['controlId'],c['type'],c['fieldPermission'],c.get('sectionId'),c['row'])
print('sections',{c.get('sectionId') for c in w.controls if c['row']==9999})
r=w.rule('Template, when the project was made from one'); print(json.dumps(r)[:1500])
