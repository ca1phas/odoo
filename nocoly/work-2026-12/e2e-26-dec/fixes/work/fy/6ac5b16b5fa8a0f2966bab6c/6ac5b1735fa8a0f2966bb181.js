function ticked(v){v=v===null||v===undefined?'':String(v).trim();if(v==='')return false;if(!isNaN(Number(v)))return Number(v)>0;return !/^(false|null|\[\]|\["?0(\.0)?"?\])$/i.test(v);} // a checkbox arrives as "1.0" or "0.0"

var result={valid:0,keep:1e15,quantity:0,demand_line:0,error:'Unit or quantity is invalid.'};
var q=Number(input.quantity),d=Number(input.demand),f=Number(input.factor),m=Number(input.move_factor);
if (input.quantity!=='' && isFinite(q) && q>=0 && isFinite(d) && d>=0 && isFinite(f) && f>0 && isFinite(m) && m>0) {
 result.valid=1;result.quantity=q*f/m;
 // 24 Dec 2026: the same quantity in the product's own unit; without the product's factor nothing is given back
 var p=Number(input.product_factor);result.keep=p>0?Math.round(q*f/p*1e6)/1e6:1e15;
 result.demand_line=d*m/f;result.error='OK';
}
// 24 Dec 2026: a person's change (or a line added in the form that just got its operation) is reserved again at once, see "A line changed by hand"
function txt(v){return v==null?'':String(v).trim();}
function key(v){v=txt(v);try{var a=JSON.parse(v);if(Array.isArray(a))a=a.length?a[0]:'';if(a&&typeof a==='object')return String(a.key||a.value||a.sid||'');return String(a);}catch(e){}return v;}
var OPEN=['ff0416ef-1704-40e2-bb10-2986f3d4c109','04ccb09a-47a4-41c0-a1c4-7fb70cc49bc8','ff0efd4d-21aa-4916-b3db-1149ca11dbff','74350cd8-4063-49a5-a11b-5f091c3a9887','Waiting','Partially Available','Ready','Waiting Another Operation'];
var CLOSED=['74349f32-44c3-4958-918a-76e94e66c1de','050a2ba8-ad7f-4337-9914-d89e9d25c587','Done','Cancelled'];
// the platform gives the initiator's name here, not an id, so the gateway asks "Initiator is not Workflow" itself
var h=txt(input.hand),hand=ticked(h),none=!(Number(input.reserved||0)>0),open=result.valid&&OPEN.indexOf(key(input.op_state))>=0&&CLOSED.indexOf(key(input.line_state))<0;
result.go=open?'1':'0';result.join=open&&hand&&none&&q>0?'1':'0';
output=result;
