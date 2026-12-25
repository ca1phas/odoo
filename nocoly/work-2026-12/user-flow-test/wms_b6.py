from wms_codetest import *
OLD="var request=r6(processed>0?Math.min(processed,remaining):remaining);"
NEW="""// 25 Dec 2026: somebody set the line to 0 (it was planned with more, or was added by hand and holds goods): it asks for nothing and gives its goods back
var zero=!(processed>0)&&(Number(txt(input.planned)||0)>0||on(input.hand)&&own>0);
var request=zero?0:r6(processed>0?Math.min(processed,remaining):remaining);"""
import sys
for wid in ('6ac5afc3acc2cad9b0351903','6ac62914f43c1c6efbfc49bc'):
    f = Flow(wid,'WMS-B6','wms')
    try:
        names=[(i,r['name']) for i,r in f.nodes.items() if r['type']==CODE and OLD in f.code(i)]; print(names)
        for i,_ in names: 
            before=f.det[i].get('inputDatas')
            f.set(i, lambda d: d.update(code=d['code'].replace(OLD,NEW)))
            assert f.det[i].get('inputDatas')==before and NEW in f.code(i)
        f.publish([n for _,n in names],'A line that somebody sets to 0 gives its reserved goods back')
    except BaseException:
        f.drop(); raise
