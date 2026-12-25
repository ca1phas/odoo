exec(open('wmslib/b1c.py').read().split("try:\n")[0].replace("f=Flow('6b22140b663670b2ce7f949e','WMSC-B1','wms')","f=Flow.__new__(Flow)"))
import glob
j=json.load(open('wmslib/b1c.json')); f.wid='6b22140b663670b2ce7f949e'; f.finding,f.lane='WMSC-B1','wms'; f.replaced=set(); f.added=set(j['added'])
b=sorted(glob.glob('fixes/backup/6b22140b663670b2ce7f949e.*.json'))[-1]; z=json.load(open(b)); f.info=z['info']; f.before=z['details']; f.backup=b; f._read(); f.order=list(z['details'])
try:
    a=j['a']; n=find(f.id(j['o']),'What that rule says now',RULES,lambda n:[cond(n,'rowid','Record ID',2,'1',[ref(a,6,'1','rowid','A rule for this one time')])])
    prev=n; g={}
    for k,nm in (('po','Its request for quotation'),('transfer','Its transfer'),('mo','Its manufacturing order')):
        o=src.d(nm); g[k]=f.add(prev,ACTION,nm,action='20',ws=o['appId']); prev=g[k]
        f.set(prev,lambda d:d.update(appId=o['appId'],appType=1,actionId='20',selectNodeId=n,executeType=2,fields=copy.deepcopy(o['fields'])))
    c=f.add(prev,CODE,'What became of the order?',action='102')
    code="""// What became of the scrapped quantity, in plain words, for the message on the scrap.
function t(v){return String(v===undefined||v===null?'':v).trim();}
var m=t(input.message),doc=t(input.po)||t(input.transfer)||t(input.mo),what=t(input.po)?'request for quotation':t(input.transfer)?'transfer':'manufacturing order';
output={say:doc?(Number(t(input.qty))||0)+' '+t(input.unit)+' of '+t(input.product)+' are on the '+what+' '+doc+'.':'nothing was ordered. '+(m&&!/^OK/.test(m)?m:'No route supplies the product here. Look at the routes of the product.')};
"""
    f.set(c,{'actionId':'102','code':code,'maxRetries':1,'inputDatas':[{'name':x,'value':v} for x,v in (('message',f'${n}-6ac5ba6e0e590eb436fe66f4$'),('po',f"${g['po']}-6b1fa881a62994a5e39a2c20$"),('transfer',f"${g['transfer']}-6ac313b75e337edf2bf1ba04$"),('mo',f"${g['mo']}-6b200bba6833155b66a63a38$"),('qty',f'${ST}-6ac5b6886f62fbbb4fe71c16$'),('product',f"${j['p']}-6aa90cd04720c515252bf923$"),('unit',f"${j['p']}-6aa90c9f4a22ad87b728e9fa$"))]})
    tst(c,{'po':'P1','qty':'4','unit':'Units','product':'X','message':'OK'})
    def ch(d):
        x=[x for x in d['fields'] if x['fieldId']=='6ac5b6886f62fbbb4fe71c14'][0]; x['fieldValue']=f'OK. Should Replenish: ${c}-say$'; d['name']='Say what became of the order'
    f.set('Say nothing was ordered',ch)
    f.publish([f.nodes[i]['name'] for i in f.added]+['Say what became of the order'],'Without a reordering rule at the place, the scrapped quantity is ordered through the route of the product')
except BaseException as e:
    import traceback; traceback.print_exc(); f.drop()
