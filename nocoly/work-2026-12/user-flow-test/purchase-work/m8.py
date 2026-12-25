from fixlib import *
go=sys.argv[1:]==['go']
D=Sheet('Purchase Order Lines').c('Down payment')['controlId']
SUBW='6b2bb3b2e4b29d3f7d8a8735'; MAIN='6b2bb219fde3866cd85dd610'
IL,POL=ws_id('Invoice Lines'),ws_id('Purchase Order Lines')
def one(c,a,b): assert c.count(a)==1,(c.count(a),a[:60]); return c.replace(a,b)
def fval(d,fid,**k):
    h=[x for x in d['fields'] if x['fieldId']==fid]; assert len(h)==1,(fid,len(h))
    h[0].update(dict(nodeId='',sureNodeId='',fieldValueId='',fieldValue='',nodeAppId='',isClear=False)); h[0].update(k); h[0]['notEmptyActionField']=False
def subcode(c):
    c=one(c,"  output = {seq: seq, key: variant","  // a line without a product is a vendor's deposit: it goes on the order as a Down Payment line (Odoo bill_to_po_wizard.py action_add_downpayment): quantity 0, billed as it is on the bill\n  var label = text(input.label), number = text(input.number), ref = [number === 'Draft' ? '' : number, label.split('\\n')[0]].filter(Boolean).join(' ');\n  output = {name: variant ? label : 'Down Payment' + (ref ? ' (ref: ' + ref + ')' : ''), qty: variant ? text(input.qty) : '0', deposit: variant ? '0' : '1', seq: seq, key: variant")
    return c
def do_sub():
    f=Flow(SUBW,'PURCHASE-B10','purchase')
    try:
        ST=f.id('Subprocess'); C=f.id('What goes along with it'); N='The new line of the order'
        def ch(d):
            d['code']=subcode(d['code']); b=d['inputDatas'][0]
            for n,v in (('label','6aaa2b50e54d2a34fa4e0222'),('number','6aaa2c18e43d174ab3749df2'),('qty','6aaa2b81e54d2a34fa4e022f')): d['inputDatas'].append({**b,'name':n,'value':f'${ST}-{v}$'})
        f.set('What goes along with it',ch); print(str(f.results('What goes along with it',{'mode':'line','places':'','fpid':'','id':'x','own':'10','key':'','variant':'','label':'deposit','number':'Draft','qty':'1'}))[:300])
        def nl(d):
            fval(d,'6b1fa8ae6833155b66a62619',fieldValue=f'${C}-name$')
            fval(d,'6b1fa8ae6833155b66a6261e',fieldValue=f'${C}-qty$')
            k=dict(nodeId=C,sureNodeId=C,nodeAppType=12,nodeAppId=f'{SUBW}_{C}',fieldValueId='deposit',fieldValueName='deposit',nodeName='What goes along with it',nodeTypeId=14,nodeActionId='102',sourceType=0)
            if any(x['fieldId']==D for x in d['fields']): fval(d,D,**k)
            else: d['fields'].append(dict(fieldId=D,type=36,**k))
        f.set(N,nl); f.diff()
        if go: f.publish(['What goes along with it',N],'a bill line without a product becomes a Down Payment line of the order')
        else: f.drop()
    except BaseException as e: print('ERR',repr(e)); f.drop(); raise
def maincode(c):
    c=one(c,"  var why = !order ?","""  // lines without a product: only on a bill that has no product line at all are they a deposit (Odoo asks: Add Products or Add Down Payment)
  var free = list(input.free), deposit = !n && !list(input.goods).length && free.length > 0, headed = list(input.head).length > 0, at = headed ? parseFloat(str(input.headseq)) || last : last + 10;
  if (deposit) { bill = free; n = free.length; }
  var why = !order ?""")
    c=one(c,"places: bill.map(function (id, i) { return id + ':' + (last + (i + 1) * 10); }).join('|') || '-',","places: bill.map(function (id, i) { return id + ':' + (deposit ? at + i + 1 : last + (i + 1) * 10); }).join('|') || '-',\n            deposit: deposit ? '1' : '0', heading: deposit && !headed ? '1' : '0', headat: String(at),")
    c=one(c,"text: why || (n === 1 ?","text: why || (deposit ? (n === 1 ? 'This deposit is' : 'These deposits are') + ' now under Down Payments on ' + order + '. The next bill made from the order takes ' + (n === 1 ? 'it' : 'them') + ' off.' : n === 1 ?")
    c=one(c,"text: why || (deposit","text: why || (deposit")
    return c
def do_main():
    f=Flow(MAIN,'PURCHASE-B10','purchase')
    try:
        ST=f.id('Button Trigger'); A="The bill's product lines without an order line"; O=f.id('The order chosen, if confirmed')
        base=f.d(A); fl=copy.deepcopy(base['filters'])
        def flt(nid,name,typ,act,keep):
            x=copy.deepcopy(fl); cs=[c for c in x[0]['conditions'][0] if keep(c)]
            for c in cs: c.update(nodeId=nid,nodeName=name,nodeType=typ,actionId=act)
            x[0]['conditions']=[cs]; return x
        PR='6aaa2b81e54d2a34fa4e022d'; PL='6b2a052f60452c88e554e971'
        # H, P, B are added after A in turn
        nH='The heading Down Payments of the order'; nP='A product line of the bill'; nB='Its lines without a product'
        B=f.add(A,MANY,nB,action='400',ws=IL)
        def cb(d):
            d.update(appId=IL,appType=1,sorts=base['sorts'],numberFieldValue=base['numberFieldValue'],execute=True); x=flt(B,nB,13,'400',lambda c:True)
            for c in x[0]['conditions'][0]:
                if c['filedId']==PR: c['conditionId']='32'
            d['filters']=x
        f.set(B,cb)
        P=f.add(B,SEARCH,nP,action='406',ws=IL)
        f.set(P,lambda d:d.update(appId=IL,appType=1,executeType=2,filters=flt(P,nP,7,'406',lambda c:c['filedId']!=PL)))
        H=f.add(P,SEARCH,nH,action='406',ws=POL); last=f.d("The order's last line")
        def chh(d):
            x=copy.deepcopy(last['filters']); cs=x[0]['conditions'][0]; t=copy.deepcopy(cs[0])
            for c in cs: c.update(nodeId=H,nodeName=nH)
            t.update(nodeId=H,nodeName=nH,filedId=D,filedValue='Down payment',filedTypeId=36,conditionId='29',conditionValues=[],sourceType=0,advancedSetting=None)
            u=copy.deepcopy(t); u.update(filedId='6b1fa8ae6833155b66a6261b',filedValue='Display Type',filedTypeId=11,conditionId='9',conditionValues=[{'value':{'key':SEC,'value':'Section'}}])
            cs+= [t,u]; d.update(appId=POL,appType=1,executeType=2,filters=x,sorts=last['sorts'])
        f.set(H,chh)
        CN='Can they be added?'; C=f.id(CN)
        def cc(d):
            d['code']=maincode(d['code']); b=d['inputDatas'][0]
            for n,v in (('free',f'${B}-rowid$'),('goods',f'${P}-rowid$'),('head',f'${H}-rowid$'),('headseq',f'${H}-6b1fa8ae6833155b66a6261a$')): d['inputDatas'].append({**b,'name':n,'value':v})
        f.set(CN,cc); print(str(f.results(CN,{'mode':'before','bill':'','order':'P1','ocur':'','bcur':'','last':'10','free':'["x"]','goods':'','head':'','headseq':''}))[:300])
        yes=[i for i,n in f.nodes.items() if n['name']=='Yes' and n['type']==PATH][0]
        def cond(res,val): return {"nodeId":C,"nodeName":CN,"nodeType":14,"appType":12,"actionId":"102","filedId":res,"filedValue":res,"filedTypeId":2,"conditionId":"1","conditionValues":[{"value":val}]}
        had=set(f.added); BR=f.add(yes,BRANCH,'Is it a deposit?'); y,n=[i for i in f.added-had if f.nodes[i]['type']==PATH]
        f.set(y,{'name':'A deposit','operateCondition':[[cond('deposit','1')]]}); f.set(n,{'name':'Products'})
        had=set(f.added); BR2=f.add(y,BRANCH,'Is there a heading for it?'); y2,n2=[i for i in f.added-had if f.nodes[i]['type']==PATH]
        f.set(y2,{'name':'Not yet','operateCondition':[[cond('heading','1')]]}); f.set(n2,{'name':'There is one'})
        cr=f.add(y2,ACTION,'The heading Down Payments',action='1',ws=POL)
        def ch(d):
            ids={x['fieldId'] for x in d['fields']}
            def put(fid,typ,**k):
                if fid in ids: fval(d,fid,**k)
                else: d['fields'].append(dict(fieldId=fid,type=typ,**k))
            put('6b1fa8ae6833155b66a62619',2,fieldValue='Down Payments'); put('6b1fa8ae6833155b66a6261a',6,fieldValue=f'${C}-headat$')
            put('6b1fa8ae6833155b66a6261b',11,fieldValue=SEC); put(D,36,fieldValue='1')
            for q in ('6b1fa8ae6833155b66a62625','6b1fa8ae6833155b66a62626','6b1fa8ae6833155b66a62627'): put(q,6,fieldValue='0')
            put('6b1fa8d9a62994a5e39a2c82',29,nodeId=O,sureNodeId=O,nodeAppType=1,nodeAppId=ws_id('Purchase Orders'),nodeName='The order chosen, if confirmed',nodeTypeId=7,nodeActionId='406')
        f.set(cr,ch)
        sp=f.add(BR2,SUB,'Each deposit goes on the order',ws=IL); old=f.d('Each line goes on the order')
        f.set(sp,{k:old[k] for k in ('appId','appType','executeType','subProcessId','subProcessName','nextExecute','subProcessVariables','fields')}|{'selectNodeId':B})
        f.show(); f.diff()
        if go: f.publish([CN]+[f.nodes[i]['name'] for i in f.added if f.nodes[i].get('name')],'a bill with only lines without a product goes on the order as Down Payment')
        else: f.drop()
    except BaseException as e: print('ERR',repr(e)); f.drop(); raise
SEC=[o['key'] for o in Sheet('Purchase Order Lines').c('Display Type')['options'] if o['value']=='Section'][0]
if __name__=='__main__': do_sub(); do_main()
