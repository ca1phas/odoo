// A payment changed while it was being booked (HAP starts no second run then): does its journal entry still say what the payment says?
// In: pay, entry (their Status), and the names and keys that mean canceled / draft / paid for the payment, cancelled / draft / posted for the entry. Out: go 'yes' when it is to be booked again.
var is=function(v,l){v=v===undefined||v===null?'':(typeof v==='object'?JSON.stringify(v):String(v));return !!v&&String(l||'').split('|').some(function(k){return k&&v.indexOf(k)>=0;});},p=input.pay,e=input.entry;
output={go:e&&(is(p,input.p_cancel)&&!is(e,input.e_cancel)||is(p,input.p_draft)&&is(e,input.e_post)||is(p,input.p_paid)&&!is(e,input.e_post))?'yes':'no'};
