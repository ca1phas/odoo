"""E2E-WMS-B7: the stock move of a done scrap stands on its page (read-only), and Stock Operation is offered only while the scrap is not closed yet.   python3 fixes/work/financer_wms_b7b.py go | back"""
import sys; sys.path[:0]=['/tmp/claude-0/s/540252497051/scratchpad/uft','/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work']
what=sys.argv[1]; sys.argv=['x']
from financer_wms_b7 import *
M=Sheet('Stock Moves'); c=w.c('Stock Move'); say('shows now',[M.c(i)['controlName'] for i in c.get('showControls') or [] if any(x['controlId']==i for x in M.controls)],{k:v for k,v in c['advancedSetting'].items() if k in ('showtype','coverid','allowlink','showquick','scanlink')})
if what=='go':
    show=list(c['showControls'])+['6b1792347b41a95eb7211641','6b1792347b41a95eb721163f']
    if c['fieldPermission']!='100': w.change({'Stock Move':{'fieldPermission':'100','showControls':show,'desc':'The stock move this scrap made. Click it to see its value.'}},'the stock move of a scrap stands on its page, read-only')
    r0=w.rule('show the message only when there is one'); st={'controlId':b['filters'][0]['controlId']}; done=b['filters'][0]['values'][0]; f0=copy.deepcopy(w.rule('completed scrap is read-only')['filters'])
    def leaf(o):
        for x in o:
            if x.get('groupFilters'): return leaf(x['groupFilters'])
            return x
    l=leaf(f0); l.update(controlId=st['controlId'],dataType=11,filterType=2,value='',values=[done]); say('filter',json.dumps(f0)[:300])
    w.save_rule(dict(name='Inventory: show the stock move of a done scrap',type=0,checkType=r0.get('checkType',0),hintType=r0.get('hintType',0),filters=f0,ruleItems=[{'type':1,'message':'','controls':[{'controlId':c['controlId'],'childControlIds':[]}]}]),'the stock move is shown on a done scrap only')
    cl=w.c('Closed'); f=copy.deepcopy(b['filters']); f.append({**copy.deepcopy(f[0]),'controlId':cl['controlId'],'dataType':36,'spliceType':1,'filterType':6,'value':'1','values':['1']}); save(dict(filters=f),'offered only while the scrap is not closed: the platform opens no window on a closed one')
if what=='back':
    w.change({'Stock Move':{'fieldPermission':'000'}},'taken back'); f=[x for x in b['filters'] if x['dataType']!=36]; save(dict(filters=f),'taken back'); r=w.rule('Inventory: show the stock move of a done scrap'); w.save_rule({**r,'disabled':True},'taken back')
