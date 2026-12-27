import sys, subprocess, collections; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work'); sys.argv=['x']
exec(open('/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work/extraz_chart.py').read().split("if 'make' in sys.argv:")[0])
import fixlib as F, extraz_log as G
os.chdir(F.UAT)
def quiet(f,*a,**k):
    try: return un(f(*a,**k)) or {}
    except Exception as e: return {}
x0=quiet(C.get_chart,s,'',app_id=CO,app_type=1,report_type=8,resolve_filter=False).get('auth')
pages=[v['id'] for v in F._menu.values() if v.get('type')==1]; ids=set()
with cf.ThreadPoolExecutor(5) as ex:
    for p in ex.map(lambda i: quiet(load,i),pages): ids|={c['value'] for c in p.get('components') or [] if c.get('type')==1 and c.get('value')}
    ids-=set(K.values()); D=list(ex.map(lambda i: quiet(C.get_chart,s,i,resolve_filter=False),sorted(ids)))
n=collections.Counter((str(d.get('auth')),str((d.get('createdBy') or {}).get('fullname') or (d.get('createdBy') or {}).get('fullName') or '?')[:14]) for d in D); c1=sum(v for k,v in n.items() if k[0]=='1'); c2=sum(v for k,v in n.items() if k[0]=='2')
print('new chart starts with',x0,'| charts with 1:',c1,'with 2:',c2,dict(n))
def put(a):
    for k,i in K.items():
        e=body([]); e['auth']=a; C.save_chart(s,report_id=i,app_id=CO,name='When the stock figures were made',report_type=8,extra=e,worksheet_id=CO,owner_app_id=APP,page_id=PG[k])
    return [quiet(C.get_chart,s,i,app_id=CO,page_id=PG[k]).get('auth') for k,i in K.items()]
def look():
    if os.path.exists('tmp/extraz/last.json'): os.remove('tmp/extraz/last.json')
    subprocess.run('timeout 75 ./t extraz --look -s 65 < fixes/work/extraz_look14.js',shell=True,capture_output=True); return json.load(open('tmp/extraz/last.json')) if os.path.exists('tmp/extraz/last.json') else {}
# the help text says a new chart counts only the records its reader may see: if new charts start with 1 and none has 2, then 1 is that setting and 2 is "all records"
now_=1
if str(x0)=='1' and c2==0 and c1>=10:
    print('set to 2:',put(2)); now_=2
seen=look()
if now_==2 and not all(seen.get(k) for k in PG): print('back to 1:',put(1)); now_=1; seen=look()
print('pages say',seen)
if now_==2: change_log(kind='chart',id=','.join(K.values()),name='When the stock figures were made',finding='E2E-WMS-B13',lane='extraz',what='permission set to 2')
role=f"the chart's permission setting (auth) is {now_}; a new chart starts with {x0}, of the other charts on the app's pages {c1} have 1 and {c2} have 2. Not seen with an inventory role: Inventory User and Inventory Administrator open these pages but may not read Companies, and the role preview would have switched the account all testers use. If the small table is empty for them: chart settings, count all records"
line=("- **E2E-WMS-B13** · Companies: new hidden text field *Stock Figures Made At (Service)* `6b30dbca3c113f17706509ac`, a function of *Stock Report Refreshed At (Service)* plus two minutes, because the refresh writes its time two minutes early (step *Forecast - the time now*); whoever changes that step changes this field too · a small table (pivot chart *When the stock figures were made*, on Companies, one row, a click opens nothing) at the top of *Inventory at Date* (`"+K['date']+"`) and *Forecast* (`"+K['forecast']+"`), both pages version 7 → 8, the text beside it 29 instead of 41 columns wide, in the phone layout it stands under Refresh · "+role+" · undo: the copies `fixes/backup/page.6afc10386e43cc3f393393a0.27180412.json` and `page.6afc10396e43cc3f393393a4.27180419.json` · scripts `fixes/work/extraz_field.py`, `extraz_chart.py`, `extraz_page.py`")
G.write(['b13'],{'b13':('E2E-WMS-B13','Inventory at Date and Forecast say at the top when their figures were made, for example "Figures made at 27/12/2026 06:07 PM".','Seen on both pages on the computer and in the phone layout. One press of Refresh on Forecast at 18:07 changed 05:58 PM to the time of that press. Not seen with an inventory role.',line)})
