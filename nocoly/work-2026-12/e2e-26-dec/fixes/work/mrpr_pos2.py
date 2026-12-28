"""E2E-POS-B2: a till sale (or refund) of only services makes no delivery (return) any more; the workflow that fills a new transfer looks first whether it is still there."""
import json,sys,copy; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
from fixlib import _fn
sys.path.insert(0,UAT+'/fixes/work')
from mrpr_same import order_only
F,L='E2E-POS-B2','mrpr'; POL='POS Order Lines'
def field():
    w=Sheet(POL,F,L); l=[c for c in w.controls if c['controlName']=='Product Type']
    if l: return w,l[0]
    c=Sheet('Order Lines').c('6ab39f1ee54d2a34faaab141'); new={k:copy.deepcopy(c[k]) for k in('type','enumDefault','strDefault','fieldPermission','advancedSetting','size','sourceControlId','sourceControlType','controlName','alias') if k in c}
    new.update(row=9999,dataSource='$'+w.c('6ad9d4bfcf181d9d8633a2b7')['controlId']+'$')
    try: w.add([new],'hidden kind of the product, for the workflows')
    except Stop: time.sleep(4)
    w.load(); c=w.c('Product Type'); say('  read back',{k:c.get(k) for k in('controlId','type','dataSource','sourceControlId','sourceControlType','fieldPermission','alias')}); return w,c
def detail(wid,name):
    d=json.load(open(f'{UAT}/health/wfd/{wid}.json')); return copy.deepcopy([x for x in d['det'].values() if x.get('name')==name][0])
def cnt_filters(w,pt,start,nid,name,sign):
    """lines of this order, sold or taken back, that are not a service (an unknown kind counts as goods, then all goes as before); both conditions are taken from steps that work"""
    a=detail('6adb01a466b2b75000f6e8bc','Find Order Lines to Ship')['filters'][0]['conditions'][0]; order=copy.deepcopy(a[0])
    o=detail('6b2baeafbecccd95cf5decc4','Something other than a service'); k=copy.deepcopy([c for q in o['filters'] for g in q['conditions'] for c in g if c['filedValue']=='Product Type' and c['conditionId']=='10'][0])
    k.update(filedId=pt['controlId']); sid,sname=start
    for v in order['conditionValues']: v.update(nodeId=sid,nodeName=sname)
    for c in(order,k): c.update(nodeId=nid,nodeName=name,nodeType=18,actionId='107')
    return [{'spliceType':1,'conditions':[[order,k]]}]
def shortcut(wid,path_name,words,sign,na_name):
    """after <path_name>: count the goods; without any the order is Not Applicable and no transfer is made; else everything goes on as before"""
    w,pt=field(); f=Flow(wid,F,L)
    try:
        st=f.rows[0]; pid=f.id(path_name); had=set(f.nodes)
        if any(r['name']==words['count'] for r in f.rows): raise Stop('it is there already')
        tpl=detail('6ab10707886e6e7c8b386eb3','Services that make a project'); tpl={k:v for k,v in tpl.items() if k not in('name','filters','appId')}
        n=f.add(pid,FORMULA,words['count'],action='107',ws=w.id)
        f.set(n,{**tpl,'appId':w.id,'filters':cnt_filters(w,pt,(st['id'],st['name']),n,words['count'],sign)})
        _fn.add_node(s,wid,BRANCH,n,name=words['ask'],extra={'gatewayType':2,'moveType':1}); f._read(); new=[i for i in f.nodes if i not in had and i!=n]; f.added|=set(new)
        gate=[i for i in new if f.nodes[i]['type']==BRANCH][0]; g=[x for x in f.raw['data']['flowNodeMap'].values() if x['id']==gate][0] if 'data' in f.raw else [x for x in f.raw['flowNodeMap'].values() if x['id']==gate][0]
        p1,p2=g['flowIds'][:2]; mp=f.raw['data']['flowNodeMap'] if 'data' in f.raw else f.raw['flowNodeMap']; say('  first path goes on with',mp.get(mp[p1].get('nextId'),{}).get('name'),'| second with',mp[p2].get('nextId'))
        gt=detail('6adb01a466b2b75000f6e8bc','Goods come back')['conditions']; c=copy.deepcopy(gt[0][0]); c.update(nodeId=n,nodeName=words['count'],nodeType=9,actionId='107')
        f.set(p1,{'conditions':[[c]],'name':words['yes']}); f.set(p2,{'name':words['no']})
        na=f.d(na_name); f.add(p2,ACTION,words['na'],{k:v for k,v in na.items() if k!='name'},action='2',ws=na['appId'])
        f._read(); f.show() if '--show' in sys.argv else None
        got=f.d(n); say('  count:',got.get('actionId'),[[(c['filedValue'],c['filedTypeId'],c['conditionId'],[v.get('value') if not v.get('controlId') else v.get('controlName') for v in c['conditionValues']]) for c in g] for q in got['filters'] for g in q['conditions']])
        x=f.d(f.id(words['na'])); say('  writes:',[(q.get('alias'),q['fieldValue']) for q in x['fields'] if q.get('fieldValue')],'on',x.get('selectNodeName') or x.get('selectNodeId'))
        mine=[words[k] for k in('count','ask','yes','no','na')]
        if '--publish' in sys.argv: f.publish(mine+order_only(f,mine),words['what'])
        else: say('  differs:',{k:len(v) for k,v in f.diff(quiet=True).items()}); f.drop()
    except Exception: f.drop(); raise
if __name__=='__main__':
    if 'sale' in sys.argv: shortcut('6adb01a466b2b75000f6e8bc','Paid sale, not yet delivered',dict(count='Lines that are not a service',ask='Is anything of it goods?',yes='Goods: a delivery is made',no='Only services: no delivery',na='Order: Not Applicable, only services',what='A till sale of only services makes no delivery, so no number is used and nothing fails'),'*','Order: Not Applicable')
    if 'refund' in sys.argv: shortcut('6ae994531dea6a7784dd16ca','Paid refund, no return yet',dict(count='Lines that are not a service',ask='Is anything of it goods?',yes='Goods: a return is made',no='Only services: no return',na='Refund: Not Applicable, only services',what='A till refund of only services makes no return, so no number is used and nothing fails'),'*','Refund: Not Applicable')
