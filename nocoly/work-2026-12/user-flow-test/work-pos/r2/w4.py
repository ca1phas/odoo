import sys; sys.path.insert(0,'.')
from fixlib import *
f=Flow('6b175d42406cffbe8af46290','POS-B11','pos2')
try:
    a="  var made = {g: groups, p: pays}, rounded = R(num(input.round));\n"
    def ch(d):
        assert d['code'].count(a)==1
        d['code']=d['code'].replace(a,"  groups = groups.filter(function (g) { return g[4] !== 0 || g[5] !== 0; });            // goods swapped for goods of the same price: nothing to book\n"+a)
    f.set('What the order posts',ch); open('work-pos/r2/posts2.js','w').write(f.code('What the order posts'))
    r=subprocess.run(['node','-e',"""
const fs=require('fs');const run=(src,input)=>new Function('input','var output;'+src+';return output')(input);
const o=fs.readFileSync('work-pos/r2/posts.js','utf8'),n=fs.readFileSync('work-pos/r2/posts2.js','utf8');
const st=JSON.stringify(['acc','Sales','t1',10,0]);
const c={even:{lstamp:[st,st],lsub:['-50','50'],ltax:['-5','5'],lqty:['-1','1'],pstamp:[JSON.stringify(['m','Cash','Cash'])],pamount:['0'],total:'0'},
 swap:{lstamp:[st,st],lsub:['-50','60'],ltax:['-5','6'],lqty:['-1','1'],pstamp:[JSON.stringify(['m','Cash','Cash'])],pamount:['11'],total:'11'},
 ret:{lstamp:[st],lsub:['-4.2'],ltax:['-0.42'],lqty:['-1'],pstamp:[JSON.stringify(['m','Cash','Cash'])],pamount:['-4.62'],total:'-4.62'},
 sale:{lstamp:[st],lsub:['50'],ltax:['5'],lqty:['1'],pstamp:[JSON.stringify(['m','Cash','Cash'])],pamount:['60'],change:'5',total:'55'}};
for(const k in c){const i={mode:'order',refund:'',customer:'',...c[k]};console.log(k,'old',JSON.stringify(run(o,i)),'new',JSON.stringify(run(n,i)));}
for(const k of ['ret','swap']){const x=run(n,{mode:'order',refund:'',customer:'',...c[k]});console.log(k,'batch',JSON.stringify(run(n,{mode:'batch',figs:[x.figures],ids:['o'],kind:x.kind,session:'S',sid:'s',tinv:'INV',tcrn:'CRN',date:'-',closed:'2026-12-25'})));}
"""],capture_output=True,text=True); print(r.stdout[:3500],r.stderr[:600])
    if '--pub' in sys.argv: f.publish(['What the order posts'],'an even exchange has nothing to post, like goods given away')
    else: f.drop()
except Exception as e: print('ERR',repr(e)[:700]); f.drop()
