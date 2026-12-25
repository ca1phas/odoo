// What a confirmed sales order line still lacks in its deliveries, or has too much (Odoo 19: sale_order_line._get_qty_procurement).
// 24 Dec 2026: the operations themselves are counted, not only "Delivered" (it is written some seconds after the goods are posted, and never for the steps before the last one):
// the first operation of every delivery, done ones by their quantity and open ones by their demand, less what comes back. ES5.
function num(v){var n=parseFloat(String(v===undefined||v===null?'':v).replace(/[^0-9.eE\-]/g,''));return isNaN(n)?0:n;}
function txt(v){return v===undefined||v===null?'':String(v).trim();}
function list(v){if(Array.isArray(v))return v;v=txt(v);if(!v)return [];if(v.charAt(0)==='['){try{var j=JSON.parse(v);if(Array.isArray(j))return j;}catch(e){}}return v.split(',');}
function has(v){v=v&&typeof v==='object'?JSON.stringify(v):txt(v);return v!==''&&v!=='[]'&&v!=='{}'&&v!=='null'&&v!=='0';}
function isDone(v){return /970f8058|(^|["\[])Done(["\]]|$)/.test(v&&typeof v==='object'?JSON.stringify(v):txt(v));}
function r4(x){return Math.round(x*10000)/10000;}
// An operation whose rest was just moved to a backorder (Generated Backorder Move) counts without that rest: for a moment both are open.
function cover(k){var o=0,g=0,b=0,c=0,i,a=list(input.o_dem),w=list(input.o_back),r=list(input.o_rem),ok=list(input.o_kit),d=list(input.d_qty),dk=list(input.d_kit),q=list(input.b_qty),m=list(input.b_dem),s=list(input.b_state),bk=list(input.b_kit);
 var same=function(l,i){return k===null||txt(l[i])===k;};
 for(i=0;i<a.length;i++)if(same(ok,i))o+=num(a[i])-(has(w[i])?Math.min(num(r[i]),num(a[i])):0);
 for(i=0;i<d.length;i++)if(same(dk,i))g+=num(d[i]);
 for(i=0;i<m.length;i++)if(same(bk,i)){if(isDone(s[i]))b+=num(q[i]);else c+=num(m[i]);}
 return {open:o,gone:g,back:b,coming:c};}
var c=cover(null),qty=num(input.qty),held=Math.max(c.open+c.gone-c.back-c.coming,num(input.delivered)-c.coming),missing=r4(qty-held),known=txt(input.qty)!=='';
var less=known&&missing<-0.00005,rest=less?r4(Math.max(0,-missing-c.open)):0;
var join=known&&missing>0.00005&&list(input.o_dem).length>0;
output={more:known&&missing>0.00005?'1':'',join:join?'1':'0',less:less?'1':'',missing:missing>0?String(missing):'0',
 text:less?'Sales order '+txt(input.number)+': the quantity of '+(txt(input.product)||'a product')+' was lowered to '+r4(qty)+'. '+(rest>0?(c.open>0?'Its open deliveries were lowered, but ':'')+rest+' more than that were picked or shipped already: bring back what is too much.':'Its open deliveries were lowered with it.'):'',
 said:'ordered '+qty+', open '+c.open+', gone '+c.gone+', back '+r4(c.back+c.coming)+', delivered '+num(input.delivered)};