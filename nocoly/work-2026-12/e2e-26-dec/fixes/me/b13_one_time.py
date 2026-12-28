"""E2E-WMS-B17 (found by the repeats, 28 Dec 2026): the small table with the time on Inventory at Date and Forecast showed old times beside the newest one,
because two of the eight operation types of a newly opened warehouse keep the look-up value of the minute they were made.
It reads one operation type only now: the receipts of the first warehouse (Sequence Prefix WH/IN/). A chart keeps its conditions in filter.items; filter.filterControls is ignored."""
import sys,glob; sys.argv=['x']; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work')
from salesr_page import *
from hap_cli.core import chart as C
OT='6ac3228791143e1169ecc0aa'; F='6b30f6364c38d63d3e84c91b'; PG={'date':'6afc10386e43cc3f393393a0','forecast':'6afc10396e43cc3f393393a4'}; K=json.load(open(f'{FIX}/work/extraz_chart.json')); un=lambda z: z.get('data',z) if isinstance(z,dict) else z
w=Sheet('Operation Types','CHECK',lane='servicex'); PX=w.c('Sequence Prefix')['controlId']
def shows(k):
    try: x=s.report_call('report/getData',{'reportId':K[k],'pageId':PG[k],'reload':True,'version':'6.5'},method='POST')
    except Exception as e: return 'ERROR '+str(e)[:60]
    d=x.get('data') if isinstance(x.get('data'),dict) else x; return json.dumps((d.get('x') or [{}])[0].get(F),ensure_ascii=False)
def save(k,fc):
    q=json.load(open(sorted(glob.glob(f'{FIX}/backup/chart.{K[k]}.2814*.json'))[0])); e={x:copy.deepcopy(q[x]) for x in ('filter','displaySetup','style','summary','country','auth','config') if x in q}
    l=copy.deepcopy(q['pivotTable']['lines'][0]); l.update(controlId=F,c_Id=F); piv=copy.deepcopy(q['pivotTable']); piv['lines']=[l]; e.update(pivotTable=piv,yaxisList=[],sorts=[],views=[],sourceType=1)
    e['filter'].pop('filterControls',None); e['filter']['items']=fc; C.save_chart(s,report_id=K[k],app_id=OT,name='When the stock figures were made',report_type=8,extra=e,worksheet_id=OT,owner_app_id=APP,page_id=PG[k])
E0={'controlId':F,'dataType':2,'spliceType':1,'filterType':8,'values':[],'isGroup':False}; P={'controlId':PX,'dataType':2,'spliceType':1,'filterType':2,'values':['WH/IN/'],'isGroup':False}
good=None
for n,fc in (('both conditions',[E0,P]),('prefix alone',[P])):
    save('forecast',fc); r=shows('forecast'); print(n,r[:200])
    if r.count('Figures made')==1: good=fc; break
if good is None: good=[E0]; save('forecast',good); print('back to the filter of before:',shows('forecast')[:200])
save('date',good)
for k in K: print(k,'now shows',shows(k)[:260])
