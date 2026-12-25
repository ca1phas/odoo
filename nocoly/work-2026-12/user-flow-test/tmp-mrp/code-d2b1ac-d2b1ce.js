// The category to look in
function rid(v){
 if(v===null||v===undefined||v===''||v==='[]'||v==='null')return '';
 if(typeof v==='object'){if(Array.isArray(v))return v.length?rid(v[0]):'';return rid(v.sid||v.rowid||v.rowId||v.id||'');}
 var s=String(v).trim();
 if(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s))return s.toLowerCase();
 try{return rid(JSON.parse(s));}catch(e){return '';}
}
// A product with no category still needs a value to search with: an id no record has.
output={categ:rid(input.categ)||'00000000-0000-0000-0000-000000000000'};
// INPUTS [{"name": "categ", "value": "$6b283e12e4b29d3f7dc2bfba-rowid$", "type": null, "nodeId": ""}]