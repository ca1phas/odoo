import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
LU='6b2df1d23c113f1770641247'
def once(c,a,b):
    assert c.count(a)==1,(c.count(a),a); return c.replace(a,b)
def go(wid,step,node,edits,what):
    f=Flow(wid,'SVC-B6','service')
    try:
        def ch(d):
            for a,b in edits: d['code']=once(d['code'],a,b)
            x=copy.deepcopy(d['inputDatas'][-1]); x.update(name='inuse',value=f'${node}-{LU}$'); d['inputDatas'].append(x)
        f.set(step,ch); f.diff(); f.publish([step],what)
    except BaseException as e:
        print('ERR',e); f.drop(); raise
go('6b2ab7a4becccd95cfa3d873','What it costs','6b2ab7a7fde3866cd86923a9',[
 ("var gone = status === 'Closed' || status === 'Cancelled',","var gone = status === 'Closed' || status === 'Cancelled' || text(input.inuse) === '0',      // a vehicle that is put away costs nothing more; what it has cost stays\n     "),
],'no new months while the vehicle of the contract is put away')
go('6b2ab5c0becccd95cf9e874a','Does it end soon?','6b2ab5c3becccd95cf9e91cf',[
 ("var soon = running && opens <= today,","var away = text(input.inuse) === '0';                                  // its vehicle is put away: nobody is told, it is looked at again the next night\nvar soon = running && !away && opens <= today,"),
 ("next: String(running && !soon ? opens : NEVER), told: soon && who ? mark : ''","next: String(running && !soon ? (away ? Math.max(opens, today + 1) : opens) : NEVER), told: soon && who ? mark : away ? kept : ''"),
],'nobody is told while the vehicle of the contract is put away')
