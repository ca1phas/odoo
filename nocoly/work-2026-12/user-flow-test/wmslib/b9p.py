from fixlib import *
import fixlib
f=Flow.__new__(Flow); f.wid='6b250ee9e4b29d3f7d947e3e'; f.finding,f.lane='WMSB-B9','wms'; f.replaced=set(); f.added=set(json.load(open('wmslib/b9.added')))
import glob
b=sorted(glob.glob('fixes/backup/6b250ee9e4b29d3f7d947e3e.*.json'))[-1]; z=json.load(open(b)); f.info=z['info']; f.before=z['details']; f.backup=b; f._read(); f.order=list(z['details'])
try: f.publish(['The move it returns','Which push rule'],'Goods that come back are not pushed to the place they were just returned from')
except BaseException as e: print('ERR',repr(e)[:900]); f.drop(); raise SystemExit
g=Flow('6b0d116bd8ba16a402db14e8','WMSB-B9','wms')
try:
    st=g.rows[0]['id']
    def ch(d):
        a=d['operateCondition'][0]; assert len(a)==2 and a[1]['filedValue']=='Return Of'; a.pop(1); d['conditions']=d['operateCondition']
    g.set(st,ch); print(json.dumps(g.det[st].get('operateCondition'),ensure_ascii=False)[:400], g.det[st].get('triggerId'), g.det[st].get('assignFieldIds'))
    g.publish([g.nodes[st]['name']],'Goods that come back also get their next transfer in a warehouse with two or three steps in')
except BaseException as e: print('ERR',repr(e)[:900]); g.drop()
