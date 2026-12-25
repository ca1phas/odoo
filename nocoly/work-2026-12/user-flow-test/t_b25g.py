from fixlib import *
w=Sheet('Attribute Values','MASTER-B25',lane='master'); a=copy.deepcopy(w.c('Active'))
N='Made on the Form (Service)'
try: w.c(N)
except Exception:
    a.update(controlName=N,alias='made_on_form',desc='Ticked by the form when a value is added there.',row=9,col=0); w.add([a],'says that a value was added on the form, where the attribute is always asked')
w=Sheet('Attribute Values','MASTER-B25',lane='master'); n=w.c(N); print({k:n.get(k) for k in('controlId','type','fieldPermission','row','advancedSetting')})
r=w.rule('A value needs its attribute'); g=r['filters'][0]['groupFilters']; print(g)
if len(g)==1:
    x=copy.deepcopy(g[0]); g[0]['spliceType']=1; x.update(controlId=n['controlId'],dataType=36,filterType=6,spliceType=1,value='1',values=['1']); g.append(x)
    w.save_rule(r,'only for values made outside the form')
print(Sheet('Attribute Values').rule('A value needs')['filters'])
import openpyxl
b=openpyxl.Workbook(); [b.active.append(r) for r in [['Value','Attribute'],['TEST UAT MASTER B25 Sand','TEST UAT MASTER Colour'],['TEST UAT MASTER B25 Moss',None]]]; b.save('work_master/imp/b25d.xlsx')
b=openpyxl.Workbook(); [b.active.append(r) for r in [['Value'],['TEST UAT MASTER B25 Clay']]]; b.save('work_master/imp/b25e.xlsx')
