import sys; sys.path[:0]=['/tmp/claude-0/s/540252497051/scratchpad/uft']
from fixlib import *
JS=r"""// Was this heading made by Recreate, together with its order, and not touched since? Then its lines keep the quantities they were copied with (as Duplicate does in Odoo). ES5.
function txt(v){return v===undefined||v===null?'':(typeof v==='object'?JSON.stringify(v):String(v)).trim();}
function at(v){var m=txt(v).match(/(\d{4})\D(\d{1,2})\D(\d{1,2})\D+(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?/);return m?Date.UTC(+m[1],m[2]-1,+m[3],+m[4],+m[5],+(m[6]||0))/1000:0;}
var o=at(input.order_made),l=at(input.line_made),c=at(input.line_changed)||l,from=txt(input.made_again_from);
output={copied:(txt(input.what)==='off'&&from&&o&&l&&Math.abs(l-o)<=20&&c-o<=30)?'yes':'no',seen:txt(input.order_made)+' / '+txt(input.line_made)+' / '+txt(input.line_changed)+' / '+(from||'-')};
"""
f=Flow('6b2e1d7ee4b29d3f7ddf1839','E2E-SALES-B1',lane='salesr')
try:
    T=f.id('Optional Line is ticked or unticked on a heading'); C=f.id('Did Recreate copy this heading?'); ins=f.d(C)['inputDatas']; assert len(ins)==4
    f.set(C,dict(code=JS,inputDatas=ins+[dict(name='line_changed',value=f'${T}-utime$',type=None,nodeId='')])); f.results(C,dict(what='off',made_again_from='S1',order_made='2026-12-26 10:00:00',line_made='2026-12-26 10:00:01',line_changed='2026-12-26 10:00:03'))
    f.publish(['Did Recreate copy this heading?'],'An optional section that Recreate copied keeps its quantities; ticking it by hand later puts them to 0 again')
except BaseException: f.drop(); raise
