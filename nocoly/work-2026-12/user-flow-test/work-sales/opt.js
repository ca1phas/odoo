// What an optional section asks for (Odoo 19: Set Optional / Unset Optional): the lines below it go to quantity 0, or back to 1.
// A tick reaches this step as "1.0".
// Line order on the form: Sequence, then the place the line was made in. The lines below end at the next heading of the same rank. ES5.
function txt(v){return v===undefined||v===null?'':(typeof v==='object'?JSON.stringify(v):String(v)).trim();}
function num(v){var n=parseFloat(txt(v).replace(/[^0-9.eE\-]/g,''));return isNaN(n)?0:n;}
function on(v){return num(v)>0||/^\W*(true|on)\W*$/i.test(txt(v));}
function list(v){if(Array.isArray(v))return v;v=txt(v);if(!v)return [];if(v.charAt(0)==='['){try{var j=JSON.parse(v);if(Array.isArray(j))return j;}catch(e){}}return v.split(',');}
function kind(v){v=txt(v);return /95b10f68|^\W*(Section|章节)\W*$/.test(v)?1:/83f20d55|^\W*(Subsection|子章节)\W*$/.test(v)?2:/a9150ecb|^\W*(Note|备注)\W*$/.test(v)?3:0;}
var k=kind(input.type),s=num(input.seq),p=num(input.pos),what='',i,h=[],FAR=1000000000;
var hs=list(input.h_seq),hp=list(input.h_pos),ht=list(input.h_type);
for(i=0;i<hs.length;i++)h.push({s:num(hs[i]),p:num(hp[i]),k:kind(ht[i])});
h.sort(function(a,b){return a.s-b.s||a.p-b.p;});
var end={s:FAR,p:0};
if(k===1||k===2){
 what=on(input.opt)?(on(input.seen)?'':'off'):(on(input.seen)?'on':'');
 for(i=0;i<h.length;i++)if((h[i].s>s||(h[i].s===s&&h[i].p>p))&&(h[i].k===1||(k===2&&h[i].k===2))){end=h[i];break;}
}
var same=end.s===s;
output={what:what,qty:what==='on'?'1':'0',seen:what==='off'?'1':'0',least:what==='on'?'0':String(-FAR),most:what==='on'?'0':String(FAR),same_seq:String(s),own_after:String(p),own_before:String(same?end.p:FAR*1000),mid_after:String(same?FAR*2:s),mid_before:String(same?FAR*2:end.s),last_seq:String(same||end.s===FAR?-FAR*2:end.s),last_before:String(end.p)};
