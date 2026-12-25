function run(input){var output;// Is the component a set (a product with a bill of materials of type Kit)? Then the parts of the set are taken instead of it, how many times, and under which name.
// In: bill (record id of the set's bill, empty when it is no set), line (record id of this line), chain (the lines above it, each with a / behind it), qty (on the line),
//   factor (how many times the bill above is made), size and billSize (absolute quantity of the line's unit and of the set's bill's unit), billQty (the quantity the set's bill is for).
// Out: set '1' or '0'; factor for the parts; chain for the parts; key, the name of this line on the order. A set that is found inside itself is not taken apart again.
function one(v) { if (Array.isArray(v)) return one(v[0]); var s = v === undefined || v === null ? '' : String(v).trim();
  if (s.charAt(0) === '[' && s.charAt(s.length - 1) === ']') { try { var j = JSON.parse(s); if (Array.isArray(j)) return one(j[0]); } catch (e) {} } return s; }
function num(v) { var n = parseFloat(one(v).replace(/[^0-9.eE\-]/g, '')); return isNaN(n) ? 0 : n; }
var line = one(input.line), chain = one(input.chain), again = ('/' + chain).indexOf('/' + line + '/') >= 0;
var by = num(input.factor) * num(input.qty) * (num(input.size) || 1) / (num(input.billSize) || 1) / (num(input.billQty) || 1);
output = { set: one(input.bill) && !again ? '1' : '0', factor: String(Number(by.toPrecision(12))), chain: chain + line + '/', key: chain + line };
return output}
console.log(JSON.stringify([run({bill:'B',line:'L2',chain:'L1/L2/',qty:'1',factor:'1'}),run({bill:'B',line:'L3',chain:'L1/L2/',qty:'2',factor:'0.5',size:'12',billSize:'1',billQty:'6'}),run({bill:'',line:'L',chain:'',qty:'3',factor:'1'})]))