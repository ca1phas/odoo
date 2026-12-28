// The same button pressed twice on the same record, by a double click or in two windows, runs twice at the same time. The second run ends here, whoever pressed.
// In: mine, before (when this press and the press before it on the same record were made, thousandths of a second). Out: go 'on' or 'stop'.
var one=function(v){if(typeof v==='string'&&v.charAt(0)==='['){try{v=JSON.parse(v);}catch(e){return v;}}if(Array.isArray(v))v=v[0];return String(v===undefined||v===null?'':v);},
    at=function(v){return /^\d{12,}$/.test(one(v))?+one(v):NaN;},gap=at(input.mine)-at(input.before);
output={go:Math.abs(gap)<=5000?'stop':'on'};
