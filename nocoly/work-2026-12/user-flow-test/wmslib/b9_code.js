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
})({"rids": ["rroutes", "rrseq", "rseq", "rdom", "rdest"], "id_481ff": ["ptnames", "ptroutes"], "id_480cd": ["ptypes"]});
// ---- the code of the step ----
// Push rule of one done move, as Odoo 19 (stock.move._push_apply, stock.rule._get_push_rule and _search_rule): among the
// active push rules from the move's destination, first those in the move's own routes or the routes of the package types it
// is packed in, then those in the product's or its category's routes, then the rest (the warehouse's routes), each by route
// sequence then rule sequence. A rule whose Push Applicability (an Odoo domain on the move) does not match is skipped.
function txt(v){return v==null?'':String(v).trim();}
function arr(v){v=txt(v);if(!v||v==='[]')return [];
 try{var a=JSON.parse(v);if(Array.isArray(a))return a;}catch(e){}
 try{var b=JSON.parse('['+v+']');if(Array.isArray(b))return b;}catch(e){}
 return v.split(',');}
function ids(v){var out=[];if(v==null)return out;
 if(typeof v==='string'){var s=v.trim();if(!s||s==='[]'||s==='null')return out;try{v=JSON.parse(s);}catch(e){return s.split(',').map(function(x){return x.trim();}).filter(Boolean);}}
 (Array.isArray(v)?v:[v]).forEach(function(x){if(x==null)return;if(typeof x==='object'){var k=x.sid||x.rowid||x.id;if(k)out.push(String(k));}
  else if(typeof x==='string'&&x.trim().charAt(0)==='['){out=out.concat(ids(x));}else if(String(x).trim())out.push(String(x).trim());});
 return out;}
function names(v){var out=[];if(v==null)return out;
 if(typeof v==='string'){var s=v.trim();if(!s||s==='[]')return out;try{v=JSON.parse(s);}catch(e){return [s];}}
 (Array.isArray(v)?v:[v]).forEach(function(x){if(x==null)return;if(typeof x==='object'){if(x.name)out.push(String(x.name));}else if(String(x).trim())out.push(String(x).trim());});
 return out;}
function parseDomain(s){s=txt(s);if(!s||s==='[]')return null;
 var j=s.replace(/\(/g,'[').replace(/\)/g,']').replace(/'/g,'"').replace(/\bTrue\b/g,'true').replace(/\bFalse\b/g,'false').replace(/\bNone\b/g,'null');
 try{return JSON.parse(j);}catch(e){return 'bad';}}
var CODE={'receipt':'incoming','delivery':'outgoing','internal transfer':'internal','dropship':'dropship','manufacturing':'mrp_operation','repair':'repair_operation'};
var rec={'product_id':[txt(input.pcode),txt(input.pname)],'product_id.default_code':[txt(input.pcode)],'product_id.name':[txt(input.pname)],
 'product_id.display_name':[txt(input.pname)],'product_id.categ_id':[txt(input.cname)],'product_id.categ_id.name':[txt(input.cname)],
 'product_id.categ_id.complete_name':[txt(input.cname)],'product_category_name':[txt(input.cname)],
 'location_id':[txt(input.src)],'location_id.complete_name':[txt(input.src)],'location_dest_id':[txt(input.dst)],'location_dest_id.complete_name':[txt(input.dst)],
 'picking_type_id':[txt(input.ptn)],'picking_type_id.name':[txt(input.ptn)],
 'picking_code':[CODE[txt(input.pcd).toLowerCase()]||txt(input.pcd).toLowerCase()],'picking_type_id.code':[CODE[txt(input.pcd).toLowerCase()]||txt(input.pcd).toLowerCase()],
 'product_uom_qty':[Number(txt(input.qty))||0],'product_qty':[Number(txt(input.qty))||0],'quantity':[Number(txt(input.qty))||0],'origin':[txt(input.origin)]};
function like(c,v,ci){c=String(c);v=String(v);return ci?c.toLowerCase().indexOf(v.toLowerCase())>=0:c.indexOf(v)>=0;}
function eqlike(c,v,ci){var re=new RegExp('^'+String(v).replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/%/g,'.*').replace(/_/g,'.')+'$',ci?'i':'');return re.test(String(c));}
function leaf(t){if(!Array.isArray(t)||t.length<3)return false;var f=String(t[0]),op=String(t[1]).toLowerCase(),v=t[2];
 if(!(f in rec))return false;var cs=rec[f].filter(function(x){return x!==''&&x!=null;});
 function any(fn){return cs.some(fn);}
 switch(op){
  case '=':case '==':return any(function(c){return String(c)===String(v);});
  case '!=':case '<>':return !any(function(c){return String(c)===String(v);});
  case 'in':return (Array.isArray(v)?v:[v]).some(function(x){return any(function(c){return String(c)===String(x);});});
  case 'not in':return !(Array.isArray(v)?v:[v]).some(function(x){return any(function(c){return String(c)===String(x);});});
  case 'like':return any(function(c){return like(c,v,false);});
  case 'ilike':return any(function(c){return like(c,v,true);});
  case 'not like':return !any(function(c){return like(c,v,false);});
  case 'not ilike':return !any(function(c){return like(c,v,true);});
  case '=like':return any(function(c){return eqlike(c,v,false);});
  case '=ilike':return any(function(c){return eqlike(c,v,true);});
  case '>':return any(function(c){return Number(c)>Number(v);});
  case '>=':return any(function(c){return Number(c)>=Number(v);});
  case '<':return any(function(c){return Number(c)<Number(v);});
  case '<=':return any(function(c){return Number(c)<=Number(v);});
  case 'child_of':return (Array.isArray(v)?v:[v]).some(function(x){x=String(x);return any(function(c){c=String(c);return c===x||c.indexOf(x+' / ')===0||c.indexOf(x+'/')===0;});});
  default:return false;}}
function matches(d){if(d===null)return true;if(d==='bad'||!Array.isArray(d))return false;var st=[];
 for(var i=d.length-1;i>=0;i--){var t=d[i];
  if(t==='&'||t==='|'){var a=st.pop(),b=st.pop();st.push(t==='&'?(a&&b):(a||b));}
  else if(t==='!'){st.push(!st.pop());}
  else st.push(leaf(t));}
 return st.every(Boolean);}
// Routes are compared by name: in a workflow a many-relation reaches code only as a count, so the routes arrive as the
// names of related records (sets) or as text kept on package types and categories ("A|B").
function list(v){var out=[];arr(v).forEach(function(x){if(x==null)return;if(typeof x==='object'){names(x).forEach(function(n){out.push(n);});return;}
 String(x).split('|').forEach(function(y){y=y.trim();if(y)out.push(y);});});return out;}
function one(v){if(v==null)return '';if(typeof v==='object')return names(v)[0]||'';var s=String(v).trim();
 if(s.charAt(0)==='['||s.charAt(0)==='{'){try{return names(JSON.parse(s))[0]||'';}catch(e){}}return s;}
var rids=arr(input.rids), rroutes=arr(input.rroutes), rrseq=arr(input.rrseq), rseq=arr(input.rseq), rdom=arr(input.rdom);
var tier1=list(input.mroutes), ptn=arr(input.ptnames), ptr=arr(input.ptroutes), used=[];
arr(input.ptypes).forEach(function(p){names(p).forEach(function(n){used.push(n);});});
for(var k=0;k<ptn.length;k++){if(used.indexOf(String(ptn[k]))>=0)tier1=tier1.concat(list(ptr[k]));}
var tier2=list(input.proutes).concat(list(input.croutes));
var cands=[], skipped=[];
for(var i=0;i<rids.length;i++){var r=one(rroutes[i]);var d=parseDomain(rdom[i]);
 if(!matches(d)){skipped.push(String(rids[i]));continue;}
 var tier=(r&&tier1.indexOf(r)>=0)?1:((r&&tier2.indexOf(r)>=0)?2:3);
 if(tier===3&&/transit|c9ff054a/i.test(txt(input.dusage)))continue; // in transit between warehouses: no warehouse's own route applies
 cands.push({id:String(rids[i]),tier:tier,rs:Number(rrseq[i])||0,s:txt(rseq[i])===''?20:Number(rseq[i])||0,i:i});}
cands.sort(function(a,b){return a.tier-b.tier||a.rs-b.rs||a.s-b.s||a.i-b.i;});
// Goods that come back are not pushed to the place they were just returned from (Odoo: do not return the return).
var back=txt(input.back),goal=cands.length?txt(arr(input.rdest)[cands[0].i]):'',again=!!back&&back===goal;if(again)cands=[];
output={rule:cands.length?cands[0].id:'none',note:cands.length?('tier '+cands[0].tier+' of '+rids.length+' rule(s), '+skipped.length+' skipped by Push Applicability'):again?'the rule leads back to where these goods were returned from':('no rule applies ('+skipped.length+' skipped by Push Applicability)')};
