from lib import *
from hap_cli.core import workflow as _wf, flow_node as _fn, workflow_node_dsl as D
from act import F as AF, W as AW
f=Flow('6ab10ee694093ab76bcccf21','CRM-B8','crm')
try:
    st=next(i for i,r in f.nodes.items() if r['type']==START); old=f.d(st); print({k:v for k,v in old.items() if v not in (None,'',[],{},False)})
    D.configure_date_trigger(s,f.wid,st,AW.id,AF['RT'],offset_type='on',offset_number=0,offset_unit='minute'); f._read()
    x=f.d(st); print({k:v for k,v in x.items() if v not in (None,'',[],{},False)})
    p=next(r['id'] for r in f.rows if r['type']==PATH and f.det[r['id']].get('conditions'))
    c=codestep(f,p,'The words of the reminder',{'about':f'${st}-{AF["Summary"]}$','start':f'${st}-{AF["Meeting Start"]}$','allday':f'${st}-{AF["All Day"]}$','kind':f'${st}-{AF["Type creates a calendar event"]}$','doc':f'${st}-{AF["Document"]}$','place':f'${st}-{AF["Location"]}$','link':f'${st}-{AF["Videocall URL"]}$'},open('laneA/b8.js').read(),{'about':'Visit','start':'2026-12-31 14:00:00','allday':'0','kind':'1','doc':'Lead A','place':'Bangsar','link':''})
    n=f.id('Activity due today'); f.set(n,lambda d:d.update(name='Reminder',sendContent=f'${c}-text$'))
    f.show(); f.diff()
except BaseException as e: import traceback; traceback.print_exc(); f.drop()
