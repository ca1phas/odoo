"""E2E-FIN-B4: the example of payment terms writes DD/MM/YYYY.   python3 fixes/work/crmr_terms.py flow | records"""
import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
from hap_cli.core import record as _rec, flow_node as _fn
NEW="function told(d) { return ('0' + d.getUTCDate()).slice(-2) + '/' + ('0' + (d.getUTCMonth() + 1)).slice(-2) + '/' + d.getUTCFullYear(); }"
if sys.argv[1]=='flow':
    f=Flow('6b2b9827fde3866cd820f32e','E2E-FIN-B4',lane='crmr'); N='What an invoice of 1,000.00 comes to'
    try:
        c=f.code(N); a="var MONTHS = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');\n"; b=re.search(r"function told\(d\) \{[^\n]*\}",c)[0]; assert c.count(a)==1 and c.count(b)==1 and c.count('MONTHS')==2,(c.count('MONTHS'))
        f.set(N,dict(code=c.replace(a,'').replace(b,NEW))); t=f.d(N).get('testMap') or {}
        r=f.results(N,{**{k:v for k,v in t.items()},'today':'2026-12-26 10:00:00','value':'["Percent"]','amt':'["100"]','after':'["30"]','delay':'["Days after invoice date"]','next':'["0"]','early':'1','pct':'2','days':'10'}); print(json.dumps((r.get('data') or r).get('controls') or r,ensure_ascii=False)[:420])
        f.publish([N],'The example of payment terms writes every date as DD/MM/YYYY')
    except BaseException as e: say(repr(e)[:400]); f.drop(); raise
else:
    w=Sheet('Payment Terms'); X='6b2b981d60452c88e557ef59'; M='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(); P=re.compile(r'\b(\d{1,2}) ('+'|'.join(M)+r') (\d{4})')
    st=wf_info('6b2b9822becccd95cf352733'); raw=_fn.get_nodes(s,'6b2b9822becccd95cf352733'); r0=_fn.summarize_flow_nodes(raw,'6b2b9822becccd95cf352733')['nodes'][0]; d0=_fn.get_node_detail(s,'6b2b9822becccd95cf352733',r0['id'],0); d0=d0.get('data',d0); assert X not in (d0.get('assignFieldIds') or ['']) and d0.get('assignFieldIds'),d0.get('assignFieldIds')
    r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':w.id,'viewId':w.id,'appId':APP,'pageSize':200,'pageIndex':1,'status':1,'searchType':1,'filterControls':[]}); d=r.get('data',r); d=d.get('data',d) if isinstance(d,dict) else d
    old={x['rowid']:x.get(X) for x in d if P.search(str(x.get(X)))}; w._backup('records',old); n=0
    for i,t in old.items():
        new=P.sub(lambda m:f"{int(m[1]):02d}/{M.index(m[2])+1:02d}/{m[3]}",t); r=_rec.update_record(s,w.id,i,[{'controlId':X,'type':2,'value':new}],app_id=APP,check_rules=False); n+=(r.get('resultCode')==1)
    print('put right',n,'of',len(old)); x=_rec.get_record(s,w.id,list(old)[-1])['rowData']; x=json.loads(x) if isinstance(x,str) else x; print(x.get(X))
