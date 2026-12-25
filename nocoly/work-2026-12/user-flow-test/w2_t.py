from fixlib import *
from fixlib import _fn
w='6b2b35e7e4b29d3f7d1587d0'; n='6b2b35e8e4b29d3f7d1588ba'
d=_fn.get_node_detail(s,w,n,14); d=d.get('data',d); code=d['code']; print(code[:60])
def tst(made,touch='2026-12-25 05:00',c=code):
    v={'a_key':'["K"]','a_path':'["X/Stock"]','a_qty':'["5"]','a_bf':'["1"]','id_5883d':'["r"]','m_id':'["m"]','m_key':'["K"]','m_path':'["X/Stock"]','m_dem':'["5"]','m_qty':'["0"]','m_f':'["1"]','m_to':'["T1"]','m_pri':'["Normal"]','m_due':'["2026-12-25"]','m_made':json.dumps([made]),'m_for':'["-"]','m_touch':json.dumps([touch])}
    t=time.time(); r=_fn.test_code(s,w,n,c,[{'name':x['name'],'value':v.get(x['name'],''),'type':x.get('type') or 2} for x in d['inputDatas']]); print(made,touch,round(time.time()-t,1),[(x['controlName'],x['value']) for x in (r.get('data') or {}).get('controls',[]) if x['controlName'] in('items','info','go')] or r)
h=now().replace(tzinfo=None); m=h.strftime('%Y-%m-%d %H:%M')
tst('2026-12-25 05:00'); tst(m); tst('2026-12-25 05:00'); tst('2026-12-25 05:00:31'); tst(m)
print('---')
for c in ["output={items:JSON.stringify(input),info:typeof input.a_key,go:'x'};", code.replace("output={mto","output={dbg:'',info:JSON.stringify([pool,M,first,rest]),items:'',go:''};var zz={mto")]:
    tst(m,c=c)
