// A step can read 100 records of a set (one more and the run stops), so the first 100 and the last 100 are read; here they become one list. cut = there are more than 200.
var cut=false;
(function(groups){
 function A(v){if(v===undefined||v===null||v==='')return [];if(Array.isArray(v))return v;try{var j=JSON.parse(v);return Array.isArray(j)?j:[j];}catch(e){return [v];}}
 Object.keys(groups).forEach(function(k){
  var a=A(input[k]),b=A(input[k+'__2']),seen={},add=[],i;for(i=0;i<a.length;i++)seen[a[i]]=1;
  for(i=b.length-1;i>=0;i--)if(!seen[b[i]])add.push(i);
  if(k==='m_id')add.reverse(); // both lists of operations run from the oldest to the newest
  if(a.length>=100&&add.length>=100)cut=true;
  groups[k].concat([k]).forEach(function(n){var p=A(input[n]),q=A(input[n+'__2']);if(add.length)input[n]=JSON.stringify(p.concat(add.map(function(i){return q[i]===undefined?'':q[i];})));});
 });
})({"id_5883d": ["a_key", "a_path", "a_qty", "a_bf"], "m_id": ["m_key", "m_path", "m_dem", "m_qty", "m_f", "m_to", "m_pri", "m_due", "m_made", "m_for", "m_touch"]});
// ---- the code of the step ----
// Goods arrived inside: which transfers can use them? Odoo 19 stock.move._trigger_assign: operations of the same product that still miss goods,
// whose source location is where the goods lie or a location above it; urgent first, then by scheduled date, then the oldest.
// Operations assigned to this receipt come first; an operation assigned to another receipt keeps waiting for that one.
function list(v){if(v==null||v==='')return [];if(typeof v==='string'){try{v=JSON.parse(v);}catch(e){return [v];}}return Array.isArray(v)?v:[v];}
function num(v){var n=Number(String(v==null?'':v).replace(/,/g,''));return isFinite(n)?n:0;}
function str(v){return String(v==null?'':v).trim();}
function sid(v){v=str(v);if(/^[\[{]/.test(v)){try{v=JSON.parse(v);if(Array.isArray(v))v=v[0]||{};return str(v.sid||v.rowid||v.id);}catch(e){}}return v;}
var ak=list(input.a_key),ap=list(input.a_path),aq=list(input.a_qty),af=list(input.a_bf),me=sid(input.me),pool=[],bf={};
ak.forEach(function(k,i){k=str(k);var q=num(aq[i]);if(!k||!(q>0)||!str(ap[i]))return;if(num(af[i])>0)bf[k]=num(af[i]);
 var same=pool.filter(function(p){return p.k===k&&p.p===str(ap[i]);})[0];if(same)same.q+=q;else pool.push({k:k,p:str(ap[i]),q:q});});
var mk=list(input.m_key),mp=list(input.m_path),md=list(input.m_dem),mq=list(input.m_qty),mf=list(input.m_f),mt=list(input.m_to),mu=list(input.m_pri),mw=list(input.m_due),mc=list(input.m_made),mr=list(input.m_for),mx=list(input.m_touch);
// 24 Dec 2026: Replenish on Order: an operation waits for what the rule ordered for it; the goods are here when this step ends at its final location
var ordered=str(input.rule)&&str(input.rule)!=='[]'?'order:'+str(input.rule):'',fin=str(input.final),des=str(input.dest),here=ordered&&(fin?des===fin||des.indexOf(fin+'/')===0:/internal|0dd190ef/i.test(str(input.usage)));
var M=mk.map(function(k,i){var r=str(mr[i]);if(r==='-')r='';if(here&&r===ordered)r=me;k=str(k);var f=num(mf[i])>0&&bf[k]>0?num(mf[i])/bf[k]:1;
 return {k:k,p:str(mp[i]),miss:Math.round((num(md[i])-num(mq[i]))*f*1e6)/1e6,t:str(mt[i]),u:/urgent|4de30017/i.test(str(mu[i]))?1:0,d:str(mw[i])||'9999',c:str(mc[i]),r:r,x:str(mx[i]),i:i};})
 .filter(function(m){return m.k&&m.t&&m.p&&m.miss>1e-6&&(m.r===''||m.r===me);});
function cmp(a,b){return b.u-a.u||(a.d<b.d?-1:a.d>b.d?1:0)||(a.c<b.c?-1:a.c>b.c?1:0)||a.i-b.i;}
M.sort(cmp);
var dated=me?byDate():null;
function byDate(){var left=pool.map(function(p){return {k:p.k,p:p.p,q:p.q};}),order=[],out=[],right=true;M.slice().sort(function(a,b){return b.u-a.u||(a.d<b.d?-1:a.d>b.d?1:0)||(a.c<b.c?-1:a.c>b.c?1:0)||(a.r===me?1:0)-(b.r===me?1:0)||a.i-b.i;}).forEach(function(m){if(order.indexOf(m.t)<0)order.push(m.t);});
 order.forEach(function(t){var its=M.filter(function(m){return m.t===t;}),some=0;its.filter(function(m){return m.r===me;}).concat(its.filter(function(m){return m.r!==me;})).forEach(function(m){
  var got=0;left.forEach(function(p){if(p.k!==m.k||(p.p!==m.p&&p.p.indexOf(m.p+'/')!==0))return;var x=Math.min(p.q,m.miss-got);p.q-=x;got+=x;});some+=got;if(m.r===me&&got<m.miss-1e-6)right=false;});
  if(some>1e-6&&out.length<100)out.push(t);});return right?out:null;}
function pick(ms,max){var out=[];ms.forEach(function(m){var got=0;pool.forEach(function(p){if(p.k!==m.k||!(p.q>1e-6)||m.miss-got<1e-6)return;if(p.p!==m.p&&p.p.indexOf(m.p+'/')!==0)return;var x=Math.min(p.q,m.miss-got);p.q-=x;got+=x;});
 if(got>1e-6&&out.indexOf(m.t)<0&&out.length<max)out.push(m.t);});return out;}
var first=me?pick(M.filter(function(m){return m.r===me;}),100):[],rest=pick(M.filter(function(m){return m.r==='';}),100).filter(function(t){return first.indexOf(t)<0;});
// a transfer that is being reserved at this very moment (its operation changed in the last 8 seconds): let that finish first
// 25 Dec 2026: the times come without seconds, so a transfer made in this minute or the last one counts as new: its own reservation is still at work (a step is cut off after 10 seconds)
function age(v){return Date.now()-Date.parse(v.replace(' ','T').slice(0,19)+'+08:00');}
var busy=first.concat(rest).some(function(t){return M.some(function(m){if(m.t!==t)return false;var a=age(m.x),b=age(m.c);return (a<8000&&a>-60000)||(b<68000&&b>-60000);});});
if(busy)await new Promise(function(r){setTimeout(r,7000);});
// 23 Dec 2026: one list, in the order in which the transfers look for stock
function named(a){return a.length?a.map(function(t){return {name:t};}):[{name:'none'}];}
var mine=named(first),items=named(rest),some=first.length+rest.length;
if(first.length&&dated){mine=named([]);items=named(dated);}
output={mto:here?ordered:'none',left:first.length?me:'none',mine:mine,items:items,go:some?'1':'0',info:first.join(',')+'|'+rest.join(',')+(busy?'|waited':'')};
