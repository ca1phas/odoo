from fixlib import *
r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':'6ac324096f62fbbb4fe6e66e','viewId':'6ac324096f62fbbb4fe6e66e','pageSize':1000,'pageIndex':1,'status':1,'filterControls':[],'searchType':1,'getType':1})['data']
opt={o['key']:o['value'] for o in Sheet('Stock Rules').c('Action')['options']}
def nm(v):
    try: return json.loads(v)[0]['name']
    except Exception: return ''
bad=0;n=0
for x in r:
    if x.get('6ac3240991143e1169ecc11d')=='1' and 'Push To' in str(opt.get((json.loads(x.get('6ac3240991143e1169ecc11e') or '[""]') or [''])[0])):
        n+=1; a=x.get('6b2876ad60452c88e554814e') or ''; b=nm(x.get('6ac327670e590eb436fe2fe4'))
        if a!=b: bad+=1; print('path differs',a,'|',b)
print(n,'active push rules',bad,'with another path')
f=Flow('6b250ee9e4b29d3f7d947e3e','WMSB-B9','wms')
ST='6b250ee9e4b29d3f7d947e40'; SM='6ac3228d6f62fbbb4fe6e613'
try:
    od=f.d('Operation type of the rule'); x=copy.deepcopy(od['fields'][0]); x['fieldId']='6ac327555e337edf2bf1bf54'
    g=f.add('Its product template',ACTION,'The move it returns',action='20',ws=SM)
    f.set(g,lambda d:d.update(appId=SM,appType=1,actionId='20',selectNodeId=ST,executeType=2,fields=[x]))
    def ch(d):
        def inp(n,v): return {'name':n,'value':v,'type':None,'nodeId':''}
        d['inputDatas']+=[inp('back',f'${g}-6b250db43c113f17705ce7e8$'),inp('rdest','$6b250eeaffa867db91a6093b-6b2876ad60452c88e554814e$'),inp('rdest__2','$6b2b34e9ffa867db91e89b5c-6b2876ad60452c88e554814e$')]
        c=d['code']; a='"rids": ["rroutes", "rrseq", "rseq", "rdom"]'; assert c.count(a)==1; c=c.replace(a,'"rids": ["rroutes", "rrseq", "rseq", "rdom", "rdest"]')
        a="cands.sort(function(a,b){return a.tier-b.tier||a.rs-b.rs||a.s-b.s||a.i-b.i;});\n"; assert c.count(a)==1
        c=c.replace(a,a+"// Goods that come back are not pushed to the place they were just returned from (Odoo: do not return the return).\nvar back=txt(input.back),goal=cands.length?txt(arr(input.rdest)[cands[0].i]):'',again=!!back&&back===goal;if(again)cands=[];\n")
        a=":('no rule applies ('"; assert c.count(a)==1; c=c.replace(a,":again?'the rule leads back to where these goods were returned from':('no rule applies ('")
        d['code']=c
    f.set('Which push rule',ch)
    print(f.code('Which push rule')[-900:]); open('wmslib/b9_code.js','w').write(f.code('Which push rule'))
except BaseException as e: print('ERR',repr(e)[:900]); f.drop(); raise SystemExit
json.dump(sorted(f.added),open('wmslib/b9.added','w'))
