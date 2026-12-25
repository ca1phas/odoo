// The lots or serial numbers that went through a movement and come back now: one entry per detailed operation of it, in their order,
// until the demand is reached (Odoo 19 mrp.unbuild.action_unbuild). In: lot (names), qty (lists, one value per detailed operation),
// moved (the quantity of the movement, in its own unit), demand (what comes back, in that unit). Out: units [{lot, qty}], n.
// A detailed operation without a lot gives no entry; Inventory plans that part itself.
function A(v){if(v===undefined||v===null||v==='')return [];if(Array.isArray(v))return v;try{var j=JSON.parse(v);return Array.isArray(j)?j:[j];}catch(e){return String(v).split(',');}}
function nm(v){if(v===undefined||v===null)return '';if(typeof v==='object'){if(Array.isArray(v))return v.length?nm(v[0]):'';return String(v.name||'').trim();}var t=String(v).trim();return t==='[]'||t==='null'?'':t;}
function num(v){var n=parseFloat(String(v===undefined||v===null?'':v).replace(/,/g,''));return isNaN(n)?0:n;}
function r4(x){return Math.round(x*10000)/10000;}
var L=A(input.lot),Q=A(input.qty),all=0,units=[];
Q.forEach(function(q){all+=num(q);});
var f=all>0?num(input.moved)/all:0,left=num(input.demand);
Q.forEach(function(q,i){var t=r4(Math.min(left,num(q)*f)),lot=nm(L[i]);if(t>0){left=r4(left-t);if(lot)units.push({lot:lot,qty:t});}});
output={n:units.length,units:units};
