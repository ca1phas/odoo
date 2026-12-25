from wms_codetest import *
from fixlib import _clean
f = Flow('6ac5aa4facc2cad9b0341471','WMS-B11','wms')
try:
    K='6ac66bd9c95312eaa17a5c26'; print(f.d('Source').get('appId'), f.id('Source'), f.id('Dest'))
    src, dst = '6ac5aa58c95312eaa167be64','6ac5aa59c95312eaa167bea7'
    assert f.id('Source')==src and f.id('Dest')==dst
    def ch(d):
        d['inputDatas'] += [{'name':'source','value':f'${src}-rowid$'},{'name':'dest','value':f'${dst}-rowid$'}]
        a="registry_name:name||line}"; assert a in d['code']
        d['code']=d['code'].replace(a,"registry_name:name||line,source_lookup:g.test(String(input.source||'').trim())?String(input.source).trim():line,dest_lookup:g.test(String(input.dest||'').trim())?String(input.dest).trim():line}")
    f.set(K, ch)
    g='00000000-0000-4000-8000-00000000000'
    codetest(f, K, {'line':g+'4','product':g+'3','lot_lookup':g+'5','lot_name':'X','source':g+'1','dest':g+'2'})
    st='6ac323b20e590eb436fe2e1c'
    def total(name, after, out):
        nid = f.add(after, FORMULA, name, action='107', ws=st)
        def rel(fid, o): return {"nodeId":nid,"nodeType":18,"appType":1,"actionId":"107","filedId":fid,"sourceType":0,"filedTypeId":29,"enumDefault":1,"conditionId":"9","conditionValues":[{"nodeId":K,"nodeType":14,"appType":12,"actionId":"102","controlId":o}]}
        f.set(nid, {"appId":st,"appType":1,"actionId":"107","execute":True,"filters":[{"spliceType":1,"conditions":[[rel('6ac3276091143e1169ecc22d','product_lookup'),rel('6ac3276091143e1169ecc227','lot_lookup'),rel('6ac3276091143e1169ecc225',out)]]}],"reportControlId":"6ac323b70e590eb436fe2e28","reportType":3})
        return nid
    a = total('Serial number: on hand where it leaves','Tracking Occupied Serial','source_lookup')
    b = total('Serial number: on hand where it goes','Serial number: on hand where it leaves','dest_lookup')
    def nz(d):
        U='6ac322a50e590eb436fe2d70'
        d['inputDatas'] += [{'name':'serial_source','value':f'${a}-number_fx_id$'},{'name':'serial_dest','value':f'${b}-number_fx_id$'},{'name':'source_usage','value':f'${src}-{U}$'},{'name':'dest_usage','value':f'${dst}-{U}$'}]
        c=d['code']; old="    trackingResult.valid=0;trackingResult.error='lot_relation: serial already has positive stock; new receipt refused';\n  }\n"; assert c.count(old)==1
        new=old+"""  // 25 Dec 2026: one serial number is one unit. It cannot arrive where it already is (a second time at a customer) nor leave a place it has left already.
  else if (trackScalar(input.source)!==trackScalar(input.dest)) {
    const lossPlace=v=>/7bfd6e40-04f4-447b-8a97-f7ad2bfffcc9|inventory loss/i.test(typeof v==='object'?JSON.stringify(v):String(v||''));
    if (!lossPlace(input.dest_usage) && Number(input.serial_dest)>1e-9 || !lossPlace(input.source_usage) && Number(input.serial_source)<-1e-9) {
      trackingResult.valid=0;trackingResult.error='lot_relation: serial has already been assigned';
    }
  }
"""
        c=c.replace(old,new)
        m="    [/belongs to (a )?different product|lot_product/"; assert c.count(m)==1
        c=c.replace(m,"    [/serial has already been assigned/,'This serial number has already been moved: it is not in the place it should leave, or it is already where it should go. Choose another serial number.'],\n"+m)
        d['code']=c
    f.set('Normalize', nz)
    import pickle; pickle.dump({'info':f.info,'before':f.before,'backup':f.backup,'added':f.added}, open('wmslib/b11.pkl','wb'))
    open('wmslib/b11_norm.js','w').write(f.code('Normalize'))
    ok,t=f.check(); print(ok,t[:600])
except BaseException:
    f.drop(); raise
