from fixlib import *
from fixlib import _ws
M=ws_id('Manufacturing Orders'); m=Sheet('Manufacturing Orders','MRP-B16','mrp2'); b=m.button('Update BoM')
if b['filters'][1]['filterType']!=51 if len(b['filters'])>1 else False:
    old=m.buttons(); d={k:v for k,v in b.items() if k not in('updateTime','updateAccountId','worksheetId','iconUrl')}
    d['filters'][1]['filterType']=51; _ws.save_button(s,M,d,app_id=APP); o={x['btnId']:x for x in old}
    print('others changed',[x['name'] for x in m.buttons() if o.get(x['btnId'])!=x and x['name']!='Update BoM']); b=m.button('Update BoM'); print([f['filterType'] for f in b['filters']])
r=subprocess.run(['hap','--profile','nocoly','--json','workflow','list','-a',APP],capture_output=True,text=True).stdout; J=json.loads(r)
def walk(x):
    if isinstance(x,dict):
        if x.get('id') and x.get('name')=='Update BoM': yield x
        for v in x.values(): yield from walk(v)
    elif isinstance(x,list):
        for v in x: yield from walk(v)
c=list(walk(J)); print([(x['id'],x.get('createdDate')) for x in c]); 
if len(c)==1: open('m3_b16.id','w').write(c[0]['id'])
