from g11_wf import *
f=Flow('6b2abf90fde3866cd86e7a00','CRM-G11','crm')
try:
    c=copy.deepcopy(f.d('Yes')['conditions']); a=c[0][0]; a['conditionId']='8'; b=copy.deepcopy(a); b.update(filedId='clear',filedValue='clear'); c=[[a,b]]
    f.set('No',lambda d:d.update(name='No',operateCondition=c,conditions=c))
    f.publish(['No'],'the path No is taken only when neither the date nor the month changes')
except BaseException: f.drop(); raise
