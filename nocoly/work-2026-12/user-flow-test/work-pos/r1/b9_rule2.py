import sys; sys.path.insert(0,'.')
from fixlib import *
P=Sheet('POS Presets','POS-B9','pos'); r=json.loads(json.dumps(P.rule('Slots and minutes are above 0'))); r.pop('ruleId')
a,b=P.c('Work from')['controlId'],P.c('Work to')['controlId']; f=r['filters'][:1]; g=f[0]['groupFilters']; g[1].update(controlId=a,dataType=46,filterType=int(sys.argv[1]),dateRange=0,value='',values=[],dynamicSource=[{'rcid':'','cid':b,'staticValue':'','isAsync':False}])
ne=copy.deepcopy(g[1]); ne.update(controlId=b,filterType=8,dynamicSource=[]); g.append(ne)
r.update(name='The start time is before the end time',filters=f,ruleItems=[{**r['ruleItems'][0],'message':'The start time must be before the end time.','controls':[{**r['ruleItems'][0]['controls'][0],'controlId':i} for i in(a,b)]}])
old=[x for x in P.rules() if x['name']==r['name']]
if old: r['ruleId']=old[0]['ruleId']
print(P.save_rule(r,'times in the right order'))
