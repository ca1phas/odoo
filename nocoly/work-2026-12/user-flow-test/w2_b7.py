from fixlib import *
from fixlib import _fn, _wf
f=Flow('6b2b35e7e4b29d3f7d1587d0','WMSB-B7','wms2')
try:
    n='Who can use the goods?'; c=f.code(n)
    a="""var now=Date.now(),busy=first.concat(rest).some(function(t){return M.some(function(m){if(m.t!==t||!m.x)return false;var a=now-Date.parse(m.x.replace(' ','T').slice(0,19)+'+08:00');return a<8000&&a>-60000;});});
if(busy)await new Promise(function(r){setTimeout(r,4000);});"""
    b="""// 25 Dec 2026: the times come without seconds, so a transfer made in this minute or the last one counts as new: its own reservation is still at work (a step may wait 10 seconds at most)
function age(v){return Date.now()-Date.parse(v.replace(' ','T').slice(0,19)+'+08:00');}
var busy=first.concat(rest).some(function(t){return M.some(function(m){if(m.t!==t)return false;var a=age(m.x),b=age(m.c);return (a<8000&&a>-60000)||(b<68000&&b>-60000);});});
if(busy)await new Promise(function(r){setTimeout(r,8000);});"""
    assert c.count(a)==1
    f.set(n,lambda d:d.__setitem__('code',c.replace(a,b)))
    import datetime as D
    nd=f.d(n); ins=[{'name':x['name'],'value':'','type':x.get('type')} for x in nd['inputDatas']]
    def tst(made):
        v={'a_key':'["K"]','a_path':'["X/Stock"]','a_qty':'["5"]','a_bf':'["1"]','id_5883d':'["r"]','m_id':'["m"]','m_key':'["K"]','m_path':'["X/Stock"]','m_dem':'["5"]','m_qty':'["0"]','m_f':'["1"]','m_to':'["T1"]','m_pri':'["Normal"]','m_due':'["2026-12-25"]','m_made':json.dumps([made]),'m_for':'["-"]','m_touch':json.dumps(['2026-12-25 05:00'])}
        t=time.time(); r=_fn.test_code(s,f.wid,f.id(n),f.code(n),[{'name':x['name'],'value':v.get(x['name'],''),'type':x.get('type') or 2} for x in nd['inputDatas']]); print(made,round(time.time()-t,1),[(x['controlName'],x['value']) for x in (r.get('data') or {}).get('controls',[])] or r)
    here=now().replace(tzinfo=None); tst(here.strftime('%Y-%m-%d %H:%M')); tst('2026-12-25 05:00')
    f.publish([n],'the wait for the own reservation of a new transfer works at every second of a minute and lasts 8 seconds')
except BaseException as e: print('ERR',repr(e)[:900]); f.drop()
