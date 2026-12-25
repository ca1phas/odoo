from fixlib import *
f=Flow('6afbeb761a2680294a38518f','WMS-B8','wms')
def ch(d):
    c=d['code']
    a="else if(receipt||on(input.create_lots))action='create';"
    assert a in c
    c=c.replace(a,"// 25 Dec 2026: where only existing lots may be used (Create New off, Use Existing on) a receipt makes no lot either; Validate then asks for one.\nelse if(on(input.create_lots)||(receipt&&!on(input.use_existing)))action='create';")
    c=c.replace("// otherwise create one on receipts or where Create New Lots is on.","// otherwise create one where Create New Lots is on, and on receipts unless only existing lots may be used.")
    d['code']=c
    i=copy.deepcopy([x for x in d['inputDatas'] if x['name']=='create_lots'][0]); i['name']='use_existing'; i['value']=i['value'].replace('6ac326446f62fbbb4fe6e700','6ac326446f62fbbb4fe6e701'); assert i['value']!=[x for x in d['inputDatas'] if x['name']=='create_lots'][0]['value']
    d['inputDatas'].append(i)
try:
    f.set('Lot from name - decide',ch); f.diff(); c=f.code('Lot from name - decide')
    open('tmp_b8_code.js','w').write(c)
    js="const c=require('fs').readFileSync('tmp_b8_code.js','utf8');const F=new Function('input',c.replace(/^\\s*output=/m,'var output=')+';return output.action');for(const [t,a,b,x,cur] of [['Receipt','0','1',''],['Receipt','0','0',''],['Receipt','1.0','0',''],['Receipt','1','1',''],['Receipt','0','1','id'],['Delivery','0','1',''],['Delivery','1','1','']])console.log(t,a,b,x,F({op_type:t,create_lots:a,use_existing:b,found:x,lot_name:'N',current_name:cur}))"
    r=subprocess.run(['node','-e',js],capture_output=True,text=True); print(r.stdout,r.stderr[:500])
    got=[l.split()[-1] for l in r.stdout.strip().split('\n')]
    assert got=='none create create create link none create'.split(),got
    f.publish(['Lot from name - decide'],'On a receipt whose operation type only allows existing lots, a typed name that does not exist no longer makes a lot (Travis allowed it by name on 25 Dec, 16:50)')
except BaseException as e:
    print('ERR',repr(e)[:500]); f.drop()
