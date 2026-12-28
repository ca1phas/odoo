"""E2E-WMS-B10, the workflows: the to-dos about making something stand on the manufacturing order; the next activity after Mark Done keeps the maintenance request or manufacturing order"""
import sys; sys.path[:0]=['/tmp/claude-0/s/540252497051/scratchpad/uft']
from fixlib import *
F=json.load(open(f'{FIX}/work/projectr_wmsb10.json')); MO=ws_id('Manufacturing Orders'); go='set' in sys.argv
def run(wid,may,what,do):
    f=Flow(wid,'E2E-WMS-B10',lane='projectr')
    try:
        do(f)
        if go: f.publish(may,what)
        else: f.diff(); f.drop()
    except BaseException as e: say('STOPPED',(str(e) or repr(e))[:600]); f.drop(); raise SystemExit(1)
def cancelled(f):
    buyer=[x for x in f.d('A to-do for the buyer')['fields'] if x['alias']=='x_activities__purchase_order'][0]; src=buyer['nodeId']
    for n in('A to-do for the person who makes it','A to-do about making it for the salesperson'):
        sel=f.d(n)['selectNodeId']; assert sel in f.nodes and 'anufacturing' in f.nodes[sel]['name'],f.nodes.get(sel)
        def ch(d):
            for i,x in enumerate(d['fields']):
                if x['alias']=='x_activities__about': x['fieldValue']=F['key']
                if x['fieldId']==F['rel']:
                    y=json.loads(json.dumps(buyer).replace(src,sel)); y.update(fieldId=x['fieldId'],alias=x['alias'],desc=x['desc'],sourceControlType=x['sourceControlType'],nodeAppId=MO,nodeName=f.nodes[sel]['name']); d['fields'][i]=y
        f.set(n,ch)
def after(f):
    A=Sheet('Activities'); add={'x_activities__maintenance_request':A.c('Maintenance Request'),'x_activities__manufacturing_order':A.c('Manufacturing Order')}
    for n in('Plan the next activity','Plan the next activity for this person'):
        nid=[i for i,r in f.nodes.items() if r['name']==n]; assert len(nid)==1; d0=f.d(nid[0]); task=[x for x in d0['fields'] if x['alias']=='x_activities__task'][0]; assert task['fieldValueId']==task['fieldId'] and task['nodeId'],task
        def ch(d):
            for i,x in enumerate(d['fields']):
                if x['alias'] in add:
                    assert not x.get('nodeId'),x; c=add[x['alias']]; y=json.loads(json.dumps(task).replace(task['fieldId'],c['controlId'])); y.update(alias=x['alias'],desc=x['desc'],sourceControlType=x['sourceControlType'],fieldValueName=c['controlName']); d['fields'][i]=y
        f.set(nid[0],ch)
run('6b10ae657550ca82e6bcedd7',['A to-do for the person who makes it','A to-do about making it for the salesperson'],'The to-do about a manufacturing order stands on the manufacturing order too',cancelled)
run('6ab0d5be886e6e7c8b368e14',['Plan the next activity'],'The next activity keeps the maintenance request or manufacturing order it is about',after)
