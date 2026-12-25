import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
from fixlib import _fn,_wf
P='wmslib/k.json'; F=json.load(open(P)) if os.path.exists(P) else {}
sv=lambda: json.dump(F,open(P,'w'))
BM=ws_id('Bills of Materials'); BL=ws_id('BoM Lines'); PV=ws_id('Product Variants')
bP='6b200b777b41a95eb722be1b'; bV='6b200b777b41a95eb722be1d'; bT='6b200b777b41a95eb722be21'; bA='6b200b777b41a95eb722be26'; bQ='6b200b777b41a95eb722be22'; bU='6b200b777b41a95eb722be23'; bS='6b200b777b41a95eb722be25'; bF='6b2b5e9a4c38d63d3e808983'
lC='6b200b8a050e3b2a11d0d377'; lQ='6b200b8a050e3b2a11d0d37a'; lU='6b200b8a050e3b2a11d0d37b'; lB='6b200b8a050e3b2a11d0d37e'; lCK='6b2b5e9dbb0a1fd6d9c3636a'; lF='6b2b5e9e60452c88e556ed68'; lT='6b2e32b8bb0a1fd6d9c6ebc0'
vP='6aa90c7d4a22ad87b728e9f0'; vH='6b10cb0be65be97d24808ef4'; vFc='6b10cb0be65be97d24808ef5'; vX='6b2df52fee32e0febcf4f611'; vS='6b10c350050e3b2a11cdfb9e'; vF='6b2a24cd60452c88e554f910'
KIT=[{'value':{'key':'57baace2-1a32-43a3-8894-38f1bf39afd4','value':'Kit'}}]
def mk(wid,name): f=Flow.__new__(Flow); f.wid,f.finding,f.lane,f.added,f.replaced=wid,'MRP-B13','wms',set(),set(); f.info=dict(name=name); f._read(); return f
def cond(n,name,nt,act,fid,label,ft,cid,vals=(),en=0,**k): return {'nodeId':n,'nodeName':name,'nodeType':nt,'appType':1,'actionId':act,'filedId':fid,'filedValue':label,'filedTypeId':ft,'enumDefault':en,'conditionId':cid,'conditionValues':list(vals),**k}
def ref(n,name,nt,act,cid,label): return {'nodeId':n,'nodeName':name,'nodeType':nt,'appType':1,'actionId':act,'controlId':cid,'controlName':label,'sureNodeId':n}
CODE_S='''// How many whole sets the parts are enough for: the smallest number any part allows, rounded down. Parts that keep no stock do not count.
// In: q (sets one bill makes), key qty fac (per line: the part, how many, the factor of its unit), id hand fc own keeps (per part: record, On Hand,
// Forecasted, the factor of its own unit, Track Inventory). Out: hand, fc (the sets on hand and forecasted), extra (takes the sets out of the stock value: the parts carry it)
function str(v) { return v === undefined || v === null ? '' : String(v).trim(); }
function num(v) { var n = parseFloat(str(v).replace(/,/g, '')); return isFinite(n) ? n : 0; }
function list(v) {
  if (Object.prototype.toString.call(v) === '[object Array]') return v;
  var s = str(v); if (!s) return [];
  if (s.charAt(0) === '[') { try { var j = JSON.parse(s); if (Object.prototype.toString.call(j) === '[object Array]') return j; } catch (e) {} }
  return [s];
}
var key = list(input.key), qty = list(input.qty), fac = list(input.fac), id = list(input.id), H = list(input.hand), C = list(input.fc), own = list(input.own), keeps = list(input.keeps);
var need = {}, i;
for (i = 0; i < key.length; i++) if (str(key[i])) need[str(key[i])] = (need[str(key[i])] || 0) + num(qty[i]) * (num(fac[i]) || 1);
var a = null, b = null;
for (i = 0; i < id.length; i++) {
  var n = (need[str(id[i])] || 0) / (num(own[i]) || 1);
  if (!(n > 0) || ['1', '1.0', 'true'].indexOf(str(keeps[i]).toLowerCase()) < 0) continue;
  var x = Math.floor(num(H[i]) / n + 1e-6), y = Math.floor(num(C[i]) / n + 1e-6);
  a = a === null ? x : Math.min(a, x); b = b === null ? y : Math.min(b, y);
}
var k = num(input.q) || 1;
a = Math.floor((a || 0) * k + 1e-6); b = Math.floor((b || 0) * k + 1e-6);
output = {hand: String(a), fc: String(b), extra: String(a ? -a : 0)};
'''
def go(w,n,**k):  # writes the three figures of the variants found by step n
    pass
def build_sub(sid,SN):
    g=mk(sid,SN); st=next(i for i,r in g.nodes.items() if r['type']==0); sn=g.nodes[st]['name']
    if len(g.nodes)>1: g.show(); return g
    d=g.add(st,DELAY,'Its other parts are counted first',action='301'); g.set(d,lambda x:x['secondFieldValue'].update(fieldValue='5'))
    A='The bill the set goes by'; n=g.add(d,SEARCH,A,action='406',ws=BM)
    g.set(n,{'appId':BM,'appType':1,'actionId':'406','executeType':2,'sorts':[{'controlId':bS,'controlType':6,'isAsc':True}],'filters':[{'spliceType':1,'conditions':[[cond(n,A,7,'406',bP,'Product',29,'33',[ref(st,sn,0,'',bP,'Product')],1),cond(n,A,7,'406',bT,'BoM Type',11,'9',KIT),cond(n,A,7,'406',bA,'Active',36,'29')]]}]})
    had=set(g.nodes); g.add(n,BRANCH,'Is it a set?',extra={'gatewayType':2}); ps=[r['id'] for r in g.rows if r['type']==PATH and r['id'] not in had]
    c=[[cond(n,A,7,'406','rowid','Record ID',2,'7')]]; e=[[cond(n,A,7,'406','rowid','Record ID',2,'8')]]
    g.set(ps[0],lambda x:x.update(name='Yes',operateCondition=c,conditions=c)); g.set(ps[1],lambda x:x.update(name='No longer',operateCondition=e,conditions=e))
    L='Its parts'; l=g.add(ps[0],MANY,L,action='400',ws=BL)
    g.set(l,{'appId':BL,'appType':1,'actionId':'400','executeType':2,'filters':[{'spliceType':1,'conditions':[[cond(l,L,13,'400',lB,'Bill of Materials',29,'33',[ref(n,A,7,'406','rowid','Record ID')],1)]]}]})
    G='What there is of the parts'; v=g.add(l,MANY,G,action='400',ws=PV)
    g.set(v,{'appId':PV,'appType':1,'actionId':'400','executeType':2,'filters':[{'spliceType':1,'conditions':[[cond(v,G,13,'400','rowid','Record ID',2,'9',[ref(l,L,13,'400',lC,'Component')],ignoreEmpty=1)]]}]})
    K='How many whole sets'; k=g.add(v,CODE,K,action='102')
    inp=[('q',n,bQ),('key',l,lCK),('qty',l,lQ),('fac',l,lF),('id',v,'rowid'),('hand',v,vH),('fc',v,vFc),('own',v,vF),('keeps',v,vS)]
    g.set(k,lambda x:x.update(code=CODE_S,inputDatas=[{'name':a,'value':f'${b}-{c}$'} for a,b,c in inp])); g.results(k)
    def variants(after,name,only):
        m=g.add(after,MANY,name,action='400',ws=PV); cs=[cond(m,name,13,'400',vP,'Product',29,'33',[ref(st,sn,0,'',bP,'Product')],1)]
        if only: cs.append(cond(m,name,13,'400','rowid','Record ID',2,'9',[ref(n,A,7,'406',bV,'Product Variant')],ignoreEmpty=1))
        g.set(m,{'appId':PV,'appType':1,'actionId':'400','executeType':2,'filters':[{'spliceType':1,'conditions':[cs]}]}); return m
    def write(after,name,m,vals):
        u=g.add(after,ACTION,name,action='2',ws=PV); g.set(u,{'appId':PV,'appType':1,'actionId':'2','selectNodeId':m,'executeType':0,'fields':vals}); return u
    fx=lambda fid,r:{'fieldId':fid,'type':6,'nodeAppType':12,'nodeAppId':f'{g.wid}_{k}','nodeId':k,'sureNodeId':k,'nodeName':K,'nodeTypeId':14,'nodeActionId':'102','fieldValueId':r,'fieldValueName':r}
    m=variants(k,'The set in stock',True); write(m,'Its quantities',m,[fx(vH,'hand'),fx(vFc,'fc'),fx(vX,'extra')])
    m2=variants(ps[1],'The product that was a set',False); write(m2,'It has none of its own',m2,[{'fieldId':i,'type':6,'fieldValue':'0'} for i in (vH,vFc,vX)])
    g.show(); return g
if __name__=='__main__':
    N='Manufacturing - A set is counted again when its bill changes'; SN='Manufacturing Sub - How many sets the parts are enough for'
    if 'w2' not in F:
        r=subprocess.run(['hap','--profile','nocoly','--json','workflow','create','-a',APP,'--type','worksheet','-n',N,'-d','When the type, quantity, product or state of a bill of materials changes, On Hand and Forecasted of the set it describes are worked out again from its parts.'],capture_output=True,text=True)
        d=json.loads(r.stdout); d=d.get('data',d); F['w2']=d.get('id') if isinstance(d,dict) else d; sv()
    f=mk(F['w2'],N); st=next(i for i,r in f.nodes.items() if r['type']==0)
    if len(f.nodes)==1:
        S0='A bill of materials is changed'
        _fn.save_node(s,f.wid,st,0,{'appId':BM,'appType':1,'triggerId':'4','assignFieldIds':[bT,bA,bQ,bP,bV],'returns':[],'operateCondition':[[cond(st,S0,0,'',bP,'Product',29,'31',en=1)]]},name=S0); f._read()
        x=f.add(st,SUB,'The set is counted again',ws=BM); f.set(x,{'appId':BM,'appType':1,'selectNodeId':st,'executeType':1,'subProcessId':'','subProcessName':SN,'nextExecute':False,'fields':[],'executeAllCount':50000}); f._read(); F['sub']=f.det[x]['subProcessId']; sv()
    f.show(); g=build_sub(F['sub'],SN); print(F, wf_info(F['sub'])['name'])
    for w in (F['sub'],F['w2']):
        r=subprocess.run(['hap','--profile','nocoly','workflow','validate',w,'-a',APP],capture_output=True,text=True); print(r.stdout[-260:],r.stderr[-300:])
