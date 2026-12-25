// What its deliveries lack, in kits
// What a confirmed sales order line for a kit still lacks in its deliveries, or has too much (kitchange.py; worksheets/16-orders.md 62).
// Odoo: sale_mrp sale_order_line._get_qty_procurement with mrp stock_move._compute_kit_quantities: for each component what its deliveries cover, divided by its quantity per kit; the lowest ratio, rounded down.
// 24 Dec 2026: counted from the first operation of every delivery (done ones by their quantity, open ones by their demand, less what comes back), so that nothing is ordered twice while a delivery is posted or between two steps of it;
// join = every component has an open operation, which takes the difference. ES5 only.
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
function str(v){while(v&&typeof v==='object')v=Array.isArray(v)?v[0]:(v.value||v.name||v.sid||'');return txt(v);}
var ids=list(input.ids).map(str),kq=list(input.kq),per=num(input.kbq)||1,qty=num(input.qty),all=null,out=null,join=true,parts=0,known=txt(input.qty)!=='',opened=list(input.o_kit).map(txt);
for(var i=0;i<ids.length;i++){var need=num(kq[i])/per;if(!ids[i]||need<=0)continue;parts++;var c=cover(ids[i]),g=c.gone-c.back-c.coming,h=Math.floor((c.open+g)/need+0.00005),o=Math.floor(g/need+0.00005);
 if(all===null||h<all)all=h;if(out===null||o<out)out=o;if(opened.indexOf(ids[i])<0)join=false;}
if(all===null){all=qty;out=0;}                                                  // a kit without components has nothing to deliver
var missing=r4(qty-all),more=known&&missing>0.00005,less=known&&missing<-0.00005,rest=less?r4(Math.max(0,out-qty)):0;
output={more:more?'1':'',join:more&&join&&parts>0?'1':'0',less:less?'1':'',missing:missing>0?String(missing):'0',factor:missing>0?String(Math.round(missing/per*1000000)/1000000):'0',
 text:less?'Sales order '+txt(input.number)+': the quantity of '+(txt(input.product)||'a product')+' was lowered to '+r4(qty)+'. '+(rest>0?(all>out?'The components on its open deliveries were lowered, but the ':'The ')+'components of '+rest+' more were picked or shipped already: bring back what is too much.':'The components on its open deliveries were lowered with it.'):'',
 said:'ordered '+qty+', kits covered '+all+', gone '+out};
// INPUTS [{"name": "qty", "value": "$6b2aa8efffa867db917acd42-6ab0c864e43d174ab37535fb$", "type": null, "nodeId": ""}, {"name": "kbq", "value": "$6b2aa8f1becccd95cf8ed7b3-6b200b777b41a95eb722be22$", "type": null, "nodeId": ""}, {"name": "ids", "value": "$6b2aa8f1ffa867db917acd9a-rowid$", "type": null, "nodeId": ""}, {"name": "kq", "value": "$6b2aa8f1ffa867db917acd9a-6b200b8a050e3b2a11d0d37a$", "type": null, "nodeId": ""}, {"name": "number", "value": "$6b2aa8effde3866cd85df5cf-6ab0a141805aef703286cf7f$", "type": null, "nodeId": ""}, {"name": "product", "value": "$6b2aa8efffa867db917acd42-6ab953a2e54d2a34fa4ee1e0$", "type": null, "nodeId": ""}, {"name": "o_kit", "value": "$6b2aa8f1becccd95cf8ed7e5-6b29267a60452c88e554ad78$", "type": null, "nodeId": ""}, {"name": "o_dem", "value": "$6b2aa8f1becccd95cf8ed7e5-6ac322a60e590eb436fe2d92$", "type": null, "nodeId": ""}, {"name": "o_back", "value": "$6b2aa8f1becccd95cf8ed7e5-6ac5bb6091143e1169ecfe95$", "type": null, "nodeId": ""}, {"name": "o_rem", "value": "$6b2aa8f1becccd95cf8ed7e5-6ac5bb6091143e1169ecfe94$", "type": null, "nodeId": ""}, {"name": "d_kit", "value": "$6b2aa8f2ffa867db917acddf-6b29267a60452c88e554ad78$", "type": null, "nodeId": ""}, {"name": "d_qty", "value": "$6b2aa8f2ffa867db917acddf-6ac322a60e590eb436fe2d93$", "type": null, "nodeId": ""}, {"name": "b_kit", "value": "$6b2aa8f3ffa867db917ace11-6b29267a60452c88e554ad78$", "type": null, "nodeId": ""}, {"name": "b_qty", "value": "$6b2aa8f3ffa867db917ace11-6ac322a60e590eb436fe2d93$", "type": null, "nodeId": ""}, {"name": "b_dem", "value": "$6b2aa8f3ffa867db917ace11-6ac322a60e590eb436fe2d92$", "type": null, "nodeId": ""}, {"name": "b_state", "value": "$6b2aa8f3ffa867db917ace11-6ac322a60e590eb436fe2d95$", "type": null, "nodeId": ""}]