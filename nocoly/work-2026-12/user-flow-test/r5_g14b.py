from fixlib import *
from hap_cli.core import page
import uuid
P='6b2bab9612653931378f72cc'; o=json.load(open('r5_g14.json')); 
def get(): d=page.get_page(s,P); return d.get('data',d)
d=get(); have={c.get('value') for c in d['components']}; assert d['version']==json.load(open(f'fixes/backup/page_{P}.json'))['version'] or have&set(o.values()), 'page changed'
tpl=d['components'][1]; y=47; pos=[('Forecast by month',0,48,14),('Pipeline by campaign',0,48,10),('Pipeline by source',0,48,10),('Pipeline by medium',0,48,10),('Pipeline by sales team',0,48,10)]; ops=[]; new={}
from hap_cli.core import chart
for n,x,wd,h in pos:
    if o[n] in have: continue
    c=copy.deepcopy(tpl); c.pop('id'); obj=uuid.uuid4().hex; new[n]=obj; ds=chart.get_chart(s,o[n],page_id=P); ds=ds.get('data',ds)['desc']
    c.update(value=o[n],valueExtend=o[n],config={'objectId':obj},name=n,reportDesc=ds); c['web']['layout']={**c['web']['layout'],'x':x,'y':y,'w':wd,'h':h}; y+=h; d['components'].append(c)
fc=d['components'][0]; f=fc['filtersGroup']['filters'][0]; t=f['objectControls'][0]
for n,obj in new.items(): f['objectControls'].append({**copy.deepcopy(t),'objectId':obj})
r=page.save_page(s,P,version=d['version'],components=d['components'],adjust_screen=d['adjustScreen'],url_params=d['urlParams'],config=d['config'],owner_app_id=APP); print(json.dumps(r,ensure_ascii=False)[:200])
g=get(); print(g['version'],[(c['type'],c.get('name'),c['web']['layout']['y'],c['web']['layout']['h']) for c in g['components']]); print(len(g['components'][0]['filtersGroup']['filters'][0]['objectControls']), g['components'][0]['value'], g['desc'])
b=json.load(open(f'fixes/backup/page_{P}.json')); print('old components kept:',all(any(c['id']==x.get('id') and c.get('value')==x.get('value') and c['web']==x['web'] for x in g['components']) for c in b['components'][1:]))
change_log(kind='page',id=P,name='Pipeline Analysis',finding='CRM-G14',lane='crm',what='five charts added at the bottom, also under the filter Created',backup=f'page_{P}.json')
