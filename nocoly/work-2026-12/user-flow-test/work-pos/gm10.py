from fixlib import *
import sys
S=Sheet('Sessions'); st=S.c('Status'); live=[o['key'] for o in st['options'] if o['value']!='Closed & Posted']
MSG0='it is part of a combo or set as a special product in a Point of Sale.'
def run(wid,word):
    f=Flow(wid,'MASTER-B10','pos')
    try:
        shops=f.id('Shops that use it'); trig=f.info['start'] if f.info.get('start') in f.nodes else f.rows[0]['id']; trig=f.rows[0]['id']; aft=shops
        tpl=f.d('Shops that use it')['filters'][0]['conditions'][0][0]
        cfg={'appId':S.id,'appType':1,'actionId':'107','execute':True,'filters':[{'spliceType':1,'conditions':[[{**{k:tpl[k] for k in tpl},'nodeId':'','nodeName':'Till sessions that are open','filedId':st['controlId'],'filedValue':'Status','filedTypeId':11,'enumDefault':0,'advancedSetting':None,'conditionId':'1','conditionValues':[{'nodeId':'','nodeName':'','controlId':'','value':{'key':k,'value':[o['value'] for o in st['options'] if o['key']==k][0]}} for k in live]}]]}]}
        n=f.add(shops,FORMULA,'Till sessions that are open',None,action='107',ws=S.id)
        def ch(d):
            for k,v in cfg.items(): d[k]=v
            d['filters'][0]['conditions'][0][0]['nodeId']=n
        f.set(n,ch)
        P=Sheet('Products'); aip=P.c('Available in POS')['controlId']
        if word=='variant':
            g=f.d('Get the product'); src=f.add(n,SEARCH,'Its product',None,action=g['actionId'],ws=P.id)
            def c2(d):
                for k,v in g.items():
                    if k not in('name','desc','id'): d[k]=json.loads(json.dumps(v).replace(f.id('Get the product'),src))
            f.set(src,c2); sname,styp='Its product',7
        else: src,sname,styp=trig,f.nodes[trig]['name'],0
        def br(d):
            base=d['conditions'][0]; a=copy.deepcopy(base); b=copy.deepcopy(base)
            x=copy.deepcopy(base[0]); x.update({'nodeId':n,'nodeName':'Till sessions that are open'}); a.append(x)
            y=copy.deepcopy(base[0]); y.update({'nodeId':src,'nodeName':sname,'nodeType':styp,'appType':1,'actionId':f.nodes[src].get('action') or '','filedId':aip,'filedValue':'Available in POS','filedTypeId':36,'conditionId':'30','conditionValues':[]}); b.append(y)
            d['conditions']=[a,b]; d['operateCondition']=[a,b]
        f.set('No: it can be archived',br)
        def nt(d):
            k='sendContent'; t=d[k]; assert MSG0 in t
            t=t.replace(MSG0,'it is part of a combo, set as a special product in a Point of Sale, or sold at the till while a till session is open.')
            i=t.index('\n\nPlease change the combo or the shop first'); t=t[:i]+f'\n- Open till sessions: ${n}-number_fx_id$ (they count only when the product is Available in POS)\n\nPlease change the combo or the shop, or close all till sessions (Sessions, view Active Sessions), then press Archive again.'
            d[k]=t
        f.set('Cannot archive this product',nt)
        print(json.dumps([[ (c['filedValue'],c['conditionId'],[v.get('value') for v in c['conditionValues']]) for c in g] for g in f.d('No: it can be archived')['conditions']],ensure_ascii=False)); print(json.dumps([(c['filedValue'],c['conditionId'],[v.get('value') for v in c['conditionValues']]) for c in f.d(n)['filters'][0]['conditions'][0]],ensure_ascii=False)); print(f.d('Cannot archive this product')['sendContent'])
        if '--go' in sys.argv: f.publish(['Till sessions that are open','Its product','No: it can be archived','Cannot archive this product'],'a product sold at the till is not archived while a till session is open')
        else: f.drop()
    except BaseException: 
        f.drop(); raise
for w,k in (('6aa8eb452fe3e8d6b31a6da2','product'),('6aa90fc08475f61d4ccd0f8b','variant')):
    run(w,k)
