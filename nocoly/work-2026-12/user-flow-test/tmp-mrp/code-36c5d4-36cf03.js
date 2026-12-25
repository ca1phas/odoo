// Inventory Reordering - compute_replenishment
// A step can read 100 records of a set (one more and the run stops), so the first 100 and the last 100 are read; here they become one list. cut = there are more than 200.
var cut=false;
(function(groups){
 function A(v){if(v===undefined||v===null||v==='')return [];if(Array.isArray(v))return v;try{var j=JSON.parse(v);return Array.isArray(j)?j:[j];}catch(e){return [v];}}
 Object.keys(groups).forEach(function(k){
  var a=A(input[k]),b=A(input[k+'__2']),seen={},add=[],i;for(i=0;i<a.length;i++)seen[a[i]]=1;
  for(i=b.length-1;i>=0;i--)if(!seen[b[i]])add.push(i);
  if(a.length>=100&&add.length>=100)cut=true;
  groups[k].concat([k]).forEach(function(n){var p=A(input[n]),q=A(input[n+'__2']);if(add.length)input[n]=JSON.stringify(p.concat(add.map(function(i){return q[i]===undefined?'':q[i];})));});
 });
})({"id_960e5": ["mdem", "mfac", "msrc", "mdst", "mdate", "mfin"], "id_9623a": ["rqty", "rfac", "rpath", "rrule"]});
// ---- the code of the step ----
function txt(v){if(v&&typeof v==='object'&&!Array.isArray(v))v=v.name||v.value||v.sid||v.rowid||'';return v==null?'':String(v).trim();}
function arr(v){if(v==null||v==='')return[];if(Array.isArray(v))return v;try{var j=JSON.parse(v);return Array.isArray(j)?j:[j];}catch(e){return[v];}}
function num(v){var n=Number(txt(v).replace(/,/g,''));return isFinite(n)?n:0;}
function day(v){var s=txt(v).slice(0,10);return /^\d{4}-\d{2}-\d{2}$/.test(s)?s:'';}
function plus(d,n){var t=new Date(d+'T00:00:00Z');t.setUTCDate(t.getUTCDate()+Math.round(n));return t.toISOString().slice(0,10);}
function r4(x){return Math.round(x*10000)/10000;}
var today=new Date(Date.now()+8*3600000).toISOString().slice(0,10); // Malaysia
// The vendor price Odoo 19 takes (product._select_seller): valid today, for this variant, enough quantity; the first vendor by Sequence,
// then the highest minimum quantity and the lowest price; of that vendor the lowest price per product unit after discount.
function vendorPrices(variant,vendor){
 var c={};['vid','vven','vvar','vmin','vprice','vdisc','vstart','vend','vseq','vfac','vunit','vdelay','vcode','vname'].forEach(function(k){c[k]=arr(input[k]);});
 return c.vid.map(function(id,i){return {id:txt(id),ven:txt(c.vven[i]),variant:txt(c.vvar[i]),min:num(c.vmin[i]),price:num(c.vprice[i]),disc:num(c.vdisc[i]),start:day(c.vstart[i]),end:day(c.vend[i]),
  seq:txt(c.vseq[i])===''?1:num(c.vseq[i]),fac:num(c.vfac[i]),unit:txt(c.vunit[i]),delay:num(c.vdelay[i]),code:txt(c.vcode[i]),name:txt(c.vname[i]),at:i};})
 .filter(function(s){return s.id&&(!s.variant||s.variant===variant)&&(!vendor||s.ven===vendor);})
 .sort(function(a,b){return a.seq-b.seq||b.min-a.min||a.price-b.price||a.at-b.at;});
}
function each(s,base){return s.price/(s.fac||base)*base*(1-s.disc/100);}
function select(list,qty,date,base){
 var ok=list.filter(function(s){return !(s.start&&s.start>date)&&!(s.end&&s.end<date)&&(qty===null||qty*base/(s.fac||base)>=s.min-0.00005);});
 if(!ok.length)return null;
 return ok.filter(function(s){return s.ven===ok[0].ven;}).sort(function(a,b){return each(a,base)-each(b,base)||a.seq-b.seq||a.at-b.at;})[0];
}
// A reordering rule's numbers, as Odoo 19 (stock.warehouse.orderpoint): stock and planned moves of the location up to the horizon, every
// unit converted to the product's unit, open requests for quotation counted, To Order rounded up to the Multiple (or the vendor's unit).
function isOption(v,id,label){var s=txt(v);if(/^[\[{]/.test(s)){try{var j=JSON.parse(s);if(Array.isArray(j))j=j[0];s=j&&typeof j==='object'?String(j.key||j.value||''):String(j);}catch(e){}}return s===id||s===label;}
var r={valid:0,error:'Refresh rejected.',onhand:0,forecast:0,computed:0,toOrder:0,deadline:'',arrive:today+' 12:00:00',lead:0,afterForecast:0,afterOrder:0};
var base=num(input.baseFactor)||1,path=txt(input.path),q=num(input.onhand),mn=num(input.min),mx=num(input.max);
function under(p){p=txt(p);return p===path||p.indexOf(path+'/')===0;}
var list=vendorPrices(txt(input.product),txt(input.vendor)),buys=num(input.buys)>0;
var first=buys?(select(list,null,today,base)||list[0]||null):null;
r.lead=first?first.delay:0;r.arrive=plus(today,r.lead)+' 12:00:00';
if(!txt(input.product)||!isOption(input.productType,'10ef80e0-9f19-4bca-b61d-6bdaee85f238','Goods'))r.error='Refresh requires one Goods product.';
else if(!txt(input.baseUnit))r.error='Product base Unit is missing.';
else if(!path||!isOption(input.usage,'0dd190ef-13b5-416f-8ef0-cb9345fcdb6c','Internal'))r.error='Refresh supports Internal Locations only.';
else if(mn>mx)r.error='Min must be less than or equal to Max.';
else{
 var horizon=txt(input.horizon)===''?365:num(input.horizon),last=plus(today,r.lead+horizon);
 var dem=arr(input.mdem),fac=arr(input.mfac),src=arr(input.msrc),dst=arr(input.mdst),dat=arr(input.mdate),fin=arr(input.mfin),plan=[],inc=0,out=0,rfq=0;
 for(var i=0;i<dem.length;i++){
  var a=under(src[i]),b=under(txt(fin[i])||dst[i]),d=day(dat[i])||today;if(a===b||d>last)continue;
  var u=num(dem[i])*(num(fac[i])||base)/base;if(b){inc+=u;plan.push([d,u]);}else{out+=u;plan.push([d,-u]);}
 }
 var rq=arr(input.rqty),rf=arr(input.rfac),rp=arr(input.rpath),rr=arr(input.rrule),me=txt(input.rule);var same=arr(input.rsame).map(txt); // the rules of this product at this place, also those made once by Replenish
 for(i=0;i<rq.length;i++){var t=txt(rr[i]);if(t?t!==me&&same.indexOf(t)<0:txt(rp[i])!==path)continue;rfq+=num(rq[i])*(num(rf[i])||base)/base;}
 r.onhand=r4(q);r.forecast=r4(q+inc-out+rfq);
 // what is missing up to Max when the forecast is under Min (Order To Max: also when it is not), in whole Multiples (or whole units of the vendor)
 function missing(fc,toMax){
  if(!toMax&&!(fc<mn-0.00005))return 0;
  var need=(toMax?mx:Math.max(mn,mx))-fc,m=num(input.multipleFactor);if(!(need>0.00005))return 0;
  if(!m&&buys){var s=select(list,need,today,base)||first;if(s&&s.fac)m=s.fac;}
  if(m)need=Math.ceil(r4(need*base/m)-0.00005)*m/base;
  return Math.max(0,r4(need));
 }
 r.computed=missing(r.forecast);
 if(q<mn-0.00005)r.deadline=today;
 else{plan.sort(function(x,y){return x[0]<y[0]?-1:x[0]>y[0]?1:y[1]-x[1];});var run=q;
  for(i=0;i<plan.length;i++){run+=plan[i][1];if(run<mn-0.00005){r.deadline=plus(plan[i][0],-r.lead);break;}}}
 var manual=num(input.manual);r.toOrder=num(input.toMax)?missing(r.forecast,1):manual?manual:r.computed;r.valid=1;
 r.afterForecast=r4(r.forecast+r.toOrder);r.afterOrder=missing(r.afterForecast); // the numbers once this quantity is ordered
 r.error=r.toOrder>0?'Refreshed: '+r.toOrder+' to order.':'Refreshed: nothing to order, the forecast is at or above Min.';
}
if(cut)r.error+=' More than 200 planned moves or requests: the ones in between are not counted.';
output=r;
// INPUTS [{"name": "min", "value": "$6ac5be31acc2cad9b036c967-6ac32516896787ba36304a81$", "type": null, "nodeId": ""}, {"name": "max", "value": "$6ac5be31acc2cad9b036c967-6ac32516896787ba36304a82$", "type": null, "nodeId": ""}, {"name": "manual", "value": "$6ac5be31acc2cad9b036c967-6ac32516896787ba36304a86$", "type": null, "nodeId": ""}, {"name": "product", "value": "$6ac5be34acc2cad9b036c9b9-rowid$", "type": null, "nodeId": ""}, {"name": "productType", "value": "$6ac5be37acc2cad9b036c9fa-6aa8ea161204328eb1af1017$", "type": null, "nodeId": ""}, {"name": "baseUnit", "value": "$6ac5be3ac95312eaa172306f-rowid$", "type": null, "nodeId": ""}, {"name": "baseFactor", "value": "$6ac5be3ac95312eaa172306f-6aa8d19a4a22ad87b728cb79$", "type": null, "nodeId": ""}, {"name": "multipleFactor", "value": "$6ac5be31acc2cad9b036c967-6b2a1f4e3c113f17705ee13a$", "type": null, "nodeId": ""}, {"name": "usage", "value": "$6ac5be3cc95312eaa17230b3-6ac322a50e590eb436fe2d70$", "type": null, "nodeId": ""}, {"name": "onhand", "value": "$6ac5be3ec95312eaa17230f7-number_fx_id$", "type": null, "nodeId": ""}, {"name": "path", "value": "$6ac5be3cc95312eaa17230b3-6ac322a50e590eb436fe2d77$", "type": null, "nodeId": ""}, {"name": "horizon", "value": "$6b2a22efbecccd95cf2966d3-6b2a1f554c38d63d3e7e8c20$", "type": null, "nodeId": ""}, {"name": "vendor", "value": "$6ac5be31acc2cad9b036c967-6b2a1f4fee32e0febcefbdab$", "type": null, "nodeId": ""}, {"name": "buys", "value": "$6ac5be31acc2cad9b036c967-6b2a1ff360452c88e554f671$", "type": null, "nodeId": ""}, {"name": "rule", "value": "$6ac5be31acc2cad9b036c967-6ac32516896787ba36304a80$", "type": null, "nodeId": ""}, {"name": "toMax", "value": "$6ac5be31acc2cad9b036c967-6b2a26e1ee32e0febcefc1cc$", "type": null, "nodeId": ""}, {"name": "vid", "value": "$6b2a22efbecccd95cf29642f-rowid$", "type": null, "nodeId": ""}, {"name": "vven", "value": "$6b2a22efbecccd95cf29642f-6b2a1f4d60452c88e554f624$", "type": null, "nodeId": ""}, {"name": "vvar", "value": "$6b2a22efbecccd95cf29642f-6b2a1f4cbb0a1fd6d9c16d08$", "type": null, "nodeId": ""}, {"name": "vmin", "value": "$6b2a22efbecccd95cf29642f-6b2530a14c38d63d3e7c92c1$", "type": null, "nodeId": ""}, {"name": "vprice", "value": "$6b2a22efbecccd95cf29642f-6b2530a260452c88e5530d30$", "type": null, "nodeId": ""}, {"name": "vdisc", "value": "$6b2a22efbecccd95cf29642f-6b2a1f4a3c113f17705ee131$", "type": null, "nodeId": ""}, {"name": "vstart", "value": "$6b2a22efbecccd95cf29642f-6b2a1f4aee32e0febcefbd9c$", "type": null, "nodeId": ""}, {"name": "vend", "value": "$6b2a22efbecccd95cf29642f-6b2a1f4b60452c88e554f617$", "type": null, "nodeId": ""}, {"name": "vseq", "value": "$6b2a22efbecccd95cf29642f-6b2530a560452c88e5530d4d$", "type": null, "nodeId": ""}, {"name": "vfac", "value": "$6b2a22efbecccd95cf29642f-6b2a1f4c4c38d63d3e7e8c0b$", "type": null, "nodeId": ""}, {"name": "vunit", "value": "$6b2a22efbecccd95cf29642f-6b2a1f493c113f17705ee129$", "type": null, "nodeId": ""}, {"name": "vdelay", "value": "$6b2a22efbecccd95cf29642f-6b2530a460452c88e5530d33$", "type": null, "nodeId": ""}, {"name": "vcode", "value": "$6b2a22efbecccd95cf29642f-6b25309fbb0a1fd6d9bf7887$", "type": null, "nodeId": ""}, {"name": "vname", "value": "$6b2a22efbecccd95cf29642f-6b2530923c113f17705cf19c$", "type": null, "nodeId": ""}, {"name": "mdem", "value": "$6b2a22eebecccd95cf2960e5-6ac322a60e590eb436fe2d92$", "type": null, "nodeId": ""}, {"name": "mdem__2", "value": "$6b2b34bae4b29d3f7d1526cf-6ac322a60e590eb436fe2d92$", "type": null, "nodeId": ""}, {"name": "mfac", "value": "$6b2a22eebecccd95cf2960e5-6b2a0c393c113f17705ed6fe$", "type": null, "nodeId": ""}, {"name": "mfac__2", "value": "$6b2b34bae4b29d3f7d1526cf-6b2a0c393c113f17705ed6fe$", "type": null, "nodeId": ""}, {"name": "msrc", "value": "$6b2a22eebecccd95cf2960e5-6b250db160452c88e5530177$", "type": null, "nodeId": ""}, {"name": "msrc__2", "value": "$6b2b34bae4b29d3f7d1526cf-6b250db160452c88e5530177$", "type": null, "nodeId": ""}, {"name": "mdst", "value": "$6b2a22eebecccd95cf2960e5-6b250db43c113f17705ce7e8$", "type": null, "nodeId": ""}, {"name": "mdst__2", "value": "$6b2b34bae4b29d3f7d1526cf-6b250db43c113f17705ce7e8$", "type": null, "nodeId": ""}, {"name": "mdate", "value": "$6b2a22eebecccd95cf2960e5-6ac322a60e590eb436fe2d96$", "type": null, "nodeId": ""}, {"name": "mdate__2", "value": "$6b2b34bae4b29d3f7d1526cf-6ac322a60e590eb436fe2d96$", "type": null, "nodeId": ""}, {"name": "id_960e5", "value": "$6b2a22eebecccd95cf2960e5-rowid$", "type": null, "nodeId": ""}, {"name": "id_960e5__2", "value": "$6b2b34bae4b29d3f7d1526cf-rowid$", "type": null, "nodeId": ""}, {"name": "rqty", "value": "$6b2a22efbecccd95cf29623a-6b1fa8ae6833155b66a6261e$", "type": null, "nodeId": ""}, {"name": "rqty__2", "value": "$6b2b34bce4b29d3f7d152c7d-6b1fa8ae6833155b66a6261e$", "type": null, "nodeId": ""}, {"name": "rfac", "value": "$6b2a22efbecccd95cf29623a-6b2a1f53bb0a1fd6d9c16d25$", "type": null, "nodeId": ""}, {"name": "rfac__2", "value": "$6b2b34bce4b29d3f7d152c7d-6b2a1f53bb0a1fd6d9c16d25$", "type": null, "nodeId": ""}, {"name": "rpath", "value": "$6b2a22efbecccd95cf29623a-6b2a1f5260452c88e554f626$", "type": null, "nodeId": ""}, {"name": "rpath__2", "value": "$6b2b34bce4b29d3f7d152c7d-6b2a1f5260452c88e554f626$", "type": null, "nodeId": ""}, {"name": "rrule", "value": "$6b2a22efbecccd95cf29623a-6b221f01050e3b2a11d20ffb$", "type": null, "nodeId": ""}, {"name": "rrule__2", "value": "$6b2b34bce4b29d3f7d152c7d-6b221f01050e3b2a11d20ffb$", "type": null, "nodeId": ""}, {"name": "id_9623a", "value": "$6b2a22efbecccd95cf29623a-rowid$", "type": null, "nodeId": ""}, {"name": "id_9623a__2", "value": "$6b2b34bce4b29d3f7d152c7d-rowid$", "type": null, "nodeId": ""}, {"name": "mfin", "value": "$6b2a22eebecccd95cf2960e5-6b2bda2dee32e0febcf2de2a$", "type": null, "nodeId": ""}, {"name": "mfin__2", "value": "$6b2b34bae4b29d3f7d1526cf-6b2bda2dee32e0febcf2de2a$", "type": null, "nodeId": ""}, {"name": "rsame", "value": "$6b2c5a99f628c04aa3fbb0ac-6ac32516896787ba36304a80$", "type": null, "nodeId": ""}]