import sys; sys.path.insert(0,'.')
from fixlib import *
W='6b2ba3e1ffa867db912a63af'; OL=ws_id('Order Lines'); ST='6b2ba3e1ffa867db912a63b0'
f=Flow(W,'SALES-B6','sales')
try:
    def secs(n):
        def g(d): d['secondFieldValue']['fieldValue']=str(n)
        return g
    # B7
    f.set('6b2ba435f628c04aa376bc57',secs(15)); f.set('6b2ba436fde3866cd836a565',secs(15))
    # B6
    path='6b2ba3f4becccd95cf461cd2'
    a=f.add(path,DELAY,'A later run may still do it',action='301')
    c=copy.deepcopy(f.d('6b2ba410e4b29d3f7d63bdd1')); c.pop('name'); c['secondFieldValue']['fieldValue']='15'; f.set(a,c)
    b=f.add(a,SEARCH,'The line, if this is still its last run',action='406',ws=OL)
    o=json.loads(json.dumps(f.d('6b2ba3f0ffa867db912a64c9')).replace('6b2ba3f0ffa867db912a64c9',b).replace('The line, if no later run has marked it','The line, if this is still its last run')); o.pop('name'); f.set(b,o)
    g=f.add(b,BRANCH,'Did no later run take it over?',extra={'gatewayType':2,'moveType':1})
    ps=[i for i in f.added if f.nodes[i]['type']==PATH]
    def cond(nid,name,cid): return {'nodeId':nid,'nodeName':name,'nodeType':7,'appType':1,'actionId':'406','filedId':'rowid','filedValue':'Record ID','sourceType':0,'filedTypeId':2,'enumDefault':0,'conditionId':cid,'conditionValues':[]}
    kids=[r['id'] for r in f.rows if r['id'] in ps]; first=kids[0]; second=kids[1]
    q=[[cond(b,'The line, if this is still its last run','7')]]
    f.set(first,lambda d:d.update(name='Yes, it is not priced',operateCondition=q,conditions=q))
    f.set(second,lambda d:d.update(name='Another run did it',operateCondition=[],conditions=[]))
    for n in ('6b2ba418fde3866cd836546b','6b2ba3fffde3866cd83613e6'):
        def acc(d):
            a=copy.deepcopy(d['accounts'][0]); a.update(roleId='caid',roleName='Creator'); d['accounts'].append(a)
        f.set(n,acc)
    print('EXEC',f.d(b).get('executeType'),[r['id'] for r in f.rows if r['id'] in ps], json.dumps(f.d(first))[:700]); print(f.d('6b2ba418fde3866cd836546b')['accounts'])
    print(f.check())
    if 'go' in sys.argv: f.publish(['Let the totals follow','A later run may still do it','The line, if this is still its last run','Did no later run take it over?','Yes, it is not priced','Another run did it','A combo is not complete','The products of a combo were not added'],'the message that a combo was not added comes only when no later run adds its products; both messages also reach the person who made the line; lines that go are deleted after 15 seconds, when the workflows on them have ended')
    else: f.drop()
except Exception as e:
    print('ERR',repr(e)); f.drop(); raise
