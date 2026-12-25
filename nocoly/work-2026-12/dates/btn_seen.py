# which buttons a person sees on real records: for each worksheet up to N records, spread over the values of its status field
import sys,json,collections,concurrent.futures as cf; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
part,parts=int(sys.argv[1]),int(sys.argv[2]); B=json.load(open('/tmp/claude-0/s/904649822862/scratchpad/dates/buttons_all.json')); g=collections.OrderedDict()
for b in B: g.setdefault((b['ws'],b['wsId']),[]).append(b)
W=sorted(g,key=lambda k:-len(g[k]))[part::parts]; out={}
def one(a):
    ws,i=a
    try: r=s.api_call('Worksheet','GetWorksheetBtns',{'worksheetId':ws,'appId':APP,'rowId':i}); r=r.get('data',r) if isinstance(r,dict) else r; return i,[(x['name'],x['btnId']) for x in r or [] if not x.get('disabled')]
    except Exception as e: return i,str(e)[:80]
for ws,wid in W:
    d=json.load(open(f'/tmp/claude-0/s/904649822862/scratchpad/deck/plugin/snap/ws/{wid}.json')); C=d['info']['template']['controls']; st=next((c for c in C if c['controlName'] in('Status','State','Stage','Payment Status') and c['type'] in(9,11,29,30)),None)
    q=s.api_call('Worksheet','GetFilterRows',{'worksheetId':wid,'appId':APP,'viewId':wid,'pageIndex':1,'pageSize':200,'searchType':1,'status':1,'getType':7,'sortControls':[],'filterControls':[],'keyWords':''}); x=q.get('data',q); R=(x.get('data') if isinstance(x,dict) else x) or []
    by=collections.defaultdict(list)
    for r in R: by[str(r.get(st['controlId']))[:60] if st else ''].append(r['rowid'])
    n=max(3,24//max(1,len(by))); pick=[i for l in by.values() for i in l[:n]][:30]
    with cf.ThreadPoolExecutor(4) as ex: got=list(ex.map(one,[(wid,i) for i in pick]))
    ok=[(i,l) for i,l in got if isinstance(l,list)]; mx=max(ok,key=lambda t:len(t[1]),default=('',[])); out[ws]={'records':len(ok),'max':len(mx[1]),'at':mx[0],'maxNames':[a for a,_ in mx[1]],'avg':round(sum(len(l) for _,l in ok)/max(1,len(ok)),1),'never':sorted({b['name'] for b in g[(ws,wid)]}-{a for _,l in ok for a,_ in l}),'bad':[l for _,l in got if isinstance(l,str)][:2]}
    json.dump(out,open(f'/tmp/claude-0/s/904649822862/scratchpad/dates/btn_seen_{part}.json','w'),ensure_ascii=False)
print('done',part,len(out))
