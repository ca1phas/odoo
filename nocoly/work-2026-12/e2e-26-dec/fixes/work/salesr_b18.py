"""E2E-NEW-B18: a vendor price without a product, made without the form (an import), is refused by a rule that the server checks.   field | rule | look"""
import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work')
from salesr_lib import *
w=Sheet('Vendor Pricelists','E2E-NEW-B18','salesr'); N='Made on the Form (Service)'; PR='6b2530a74c38d63d3e7c9448'; RN='A vendor price names its product'
have=[c for c in w.controls if c['controlName']==N]
if 'field' in sys.argv and not have:
    src=Sheet('Taxes').c(N); f={k:copy.deepcopy(src[k]) for k in ('type','strDefault','fieldPermission','advancedSetting','size','enumDefault') if k in src}; f.update(controlName=N,alias='x_vendor_price__made_on_form',row=9999,col=0,hint='',desc=''); print(f['type'],f['fieldPermission'],(f['advancedSetting'] or {}).get('defsource')); print(w.add([f],'Hidden box: ticked by the form itself, empty on a record that came without the form'))
if 'rule' in sys.argv:
    b=next(c for c in Sheet('Vendor Pricelists').controls if c['controlName']==N)['controlId']; old=[r for r in w.rules() if r['name']==RN]
    if old: print('there already')
    else:
        base=lambda cid,dt,ft,**k:{'controlId':cid,'dataType':dt,'spliceType':1,'filterType':ft,'dateRange':0,'dateRangeType':0,'value':'','values':[],'minValue':'','maxValue':'','isAsc':False,'dynamicSource':[],'advancedSetting':{},'isGroup':False,'groupFilters':[],'emptyRule':0,**k}
        g=dict(base('',1,0),spliceType=2,isGroup=True,groupFilters=[base(PR,29,7),base(b,36,2,value='0',values=['0'])])
        w.save_rule({'name':RN,'type':1,'checkType':1,'hintType':0,'filters':[g],'ruleItems':[{'type':6,'isAll':False,'controls':[{'controlId':PR,'childControlIds':[],'permission':[],'isCustom':False}],'message':'There is no such product. Check its name.'}]},'A price that comes without the form (an import) and without a product is refused')
r=[r for r in w.rules() if r['name']==RN]
if r: print({k:r[0].get(k) for k in('ruleId','type','checkType','disabled')},[(c['controlId'][-4:],c['filterType'],c['value'],c['values']) for c in r[0]['filters'][0]['groupFilters']],r[0]['ruleItems'][0]['message'])
