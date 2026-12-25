from fixlib import *
from fixlib import _ws
w=Sheet('Leads','CRM-G7','crm'); b=w.button('Merge'); ids=[v['viewId'] for v in w.views() if v['name'] in('All Opportunities','Lost')]
for x in w.buttons():
    print(x['name'],x['isAllView'],x.get('displayViews'),x['advancedSetting'].get('listviews'),x['advancedSetting'].get('detailviews'))
d={k:v for k,v in b.items() if k not in('updateTime','updateAccountId')}
d.update(isAllView=0,displayViews=[]); d['advancedSetting']={**b['advancedSetting'],'listviews':json.dumps(ids),'detailviews':'[]'}
print(_ws.save_button(s,w.id,d,btn_id=b['btnId'],app_id=APP)); n=w.button('Merge'); print({k:(b.get(k),n.get(k)) for k in n if n.get(k)!=b.get(k)})
