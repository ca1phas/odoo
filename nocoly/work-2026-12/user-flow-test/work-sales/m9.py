from fixlib import *
f=Flow('6b10d82737de72479dca59bd','MASTER-B9','sales')
try:
    q=copy.deepcopy(f.d('Not goods, and still ticked')['conditions']+f.d('Unticked, and still tracked')['conditions'])
    f.set('Track Inventory or Product Type changed',lambda d:d.update(triggerId='2',operateCondition=q))
    d=f.d('Track Inventory or Product Type changed'); print(d['triggerId'],d['assignFieldIds'],[[ (c['filedValue'],c['conditionId'],[v['value'] for v in c['conditionValues']]) for c in g] for g in d['operateCondition']])
    assert len(d['operateCondition'])==2
    f.diff()
    if sys.argv[1:]==['go']: f.publish(['Track Inventory or Product Type changed'],'a new product starts it too; it starts only when there is something to untick')
    else: f.drop()
except BaseException: f.drop(); raise
