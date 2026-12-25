// Buy - quantity and price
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
// The line on the vendor's request for quotation, as Odoo 19 (purchase_stock): the quantity in the vendor's unit at the vendor's price for
// that quantity; more of a product already on it adds up, and the price follows the new total. No valid price: the product's cost.
var base=num(input.baseFactor)||1,list=vendorPrices(txt(input.product),txt(input.vendor)),has=txt(input.lineId)!=='';
var lf=num(input.lineFactor)||base,had=has?num(input.lineQty)*lf/base:0,all=r4(had+num(input.toOrder));
var s=select(list,all,today,base),u=s||(!has&&list[0])||null,f=u&&u.fac?u.fac:(has?lf:base);
var o={qty:Math.round(all*base/f*100+0.0001)/100,unit:u&&u.fac&&u.unit?u.unit:(has&&txt(input.lineUnit)?txt(input.lineUnit):txt(input.baseUnitName)),
 price:s?s.price:(has?num(input.linePrice):Math.round((num(input.variantCost)||num(input.cost))*f/base*100)/100),disc:s?s.disc:(has?num(input.lineDisc):0),desc:txt(input.display)};
if(s&&(s.code||s.name))o.desc=(s.code?'['+s.code+'] ':'')+(s.name||txt(input.display).replace(/^\[[^\]]*\]\s*/,''));
o.what=has?'line':'new';
output=o;

// INPUTS [{"name": "baseFactor", "value": "$6ac5be3ac95312eaa172306f-6aa8d19a4a22ad87b728cb79$", "type": null, "nodeId": ""}, {"name": "baseUnitName", "value": "$6ac5be3ac95312eaa172306f-6aa8d14d4a73a3142152d3f7$", "type": null, "nodeId": ""}, {"name": "product", "value": "$6ac5be34acc2cad9b036c9b9-rowid$", "type": null, "nodeId": ""}, {"name": "vendor", "value": "$6ac5be31acc2cad9b036c967-6b2a1f4fee32e0febcefbdab$", "type": null, "nodeId": ""}, {"name": "toOrder", "value": "$6ac5be4aacc2cad9b036cf03-toOrder$", "type": null, "nodeId": ""}, {"name": "cost", "value": "$6ac5be37acc2cad9b036c9fa-6aa8ea161204328eb1af1019$", "type": null, "nodeId": ""}, {"name": "display", "value": "$6ac5be34acc2cad9b036c9b9-6aa90cd04720c515252bf923$", "type": null, "nodeId": ""}, {"name": "lineId", "value": "$6b2a2343ffa867db912cb4c2-rowid$", "type": null, "nodeId": ""}, {"name": "lineQty", "value": "$6b2a2343ffa867db912cb4c2-6b1fa8ae6833155b66a6261e$", "type": null, "nodeId": ""}, {"name": "lineFactor", "value": "$6b2a2343ffa867db912cb4c2-6b2a1f53bb0a1fd6d9c16d25$", "type": null, "nodeId": ""}, {"name": "lineUnit", "value": "$6b2a2343ffa867db912cb4c2-6b1fa8ae6833155b66a6261f$", "type": null, "nodeId": ""}, {"name": "linePrice", "value": "$6b2a2343ffa867db912cb4c2-6b1fa8ae6833155b66a62621$", "type": null, "nodeId": ""}, {"name": "lineDisc", "value": "$6b2a2343ffa867db912cb4c2-6b1fa8ae6833155b66a62622$", "type": null, "nodeId": ""}, {"name": "vid", "value": "$6b2a22efbecccd95cf29642f-rowid$", "type": null, "nodeId": ""}, {"name": "vven", "value": "$6b2a22efbecccd95cf29642f-6b2a1f4d60452c88e554f624$", "type": null, "nodeId": ""}, {"name": "vvar", "value": "$6b2a22efbecccd95cf29642f-6b2a1f4cbb0a1fd6d9c16d08$", "type": null, "nodeId": ""}, {"name": "vmin", "value": "$6b2a22efbecccd95cf29642f-6b2530a14c38d63d3e7c92c1$", "type": null, "nodeId": ""}, {"name": "vprice", "value": "$6b2a22efbecccd95cf29642f-6b2530a260452c88e5530d30$", "type": null, "nodeId": ""}, {"name": "vdisc", "value": "$6b2a22efbecccd95cf29642f-6b2a1f4a3c113f17705ee131$", "type": null, "nodeId": ""}, {"name": "vstart", "value": "$6b2a22efbecccd95cf29642f-6b2a1f4aee32e0febcefbd9c$", "type": null, "nodeId": ""}, {"name": "vend", "value": "$6b2a22efbecccd95cf29642f-6b2a1f4b60452c88e554f617$", "type": null, "nodeId": ""}, {"name": "vseq", "value": "$6b2a22efbecccd95cf29642f-6b2530a560452c88e5530d4d$", "type": null, "nodeId": ""}, {"name": "vfac", "value": "$6b2a22efbecccd95cf29642f-6b2a1f4c4c38d63d3e7e8c0b$", "type": null, "nodeId": ""}, {"name": "vunit", "value": "$6b2a22efbecccd95cf29642f-6b2a1f493c113f17705ee129$", "type": null, "nodeId": ""}, {"name": "vdelay", "value": "$6b2a22efbecccd95cf29642f-6b2530a460452c88e5530d33$", "type": null, "nodeId": ""}, {"name": "vcode", "value": "$6b2a22efbecccd95cf29642f-6b25309fbb0a1fd6d9bf7887$", "type": null, "nodeId": ""}, {"name": "vname", "value": "$6b2a22efbecccd95cf29642f-6b2530923c113f17705cf19c$", "type": null, "nodeId": ""}, {"name": "variantCost", "value": "$6ac5be34acc2cad9b036c9b9-6aa90c69f363582dd37a6229$", "type": null, "nodeId": ""}]