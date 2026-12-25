// When it has to go out
// Odoo: the promised Delivery Date, else the order's date plus the shortest Lead Time of its lines, or the longest when everything goes at once.
// One line of an order that goes at once leaves with its delivery (input.whole); without a delivery, when the whole order is ready (input.longest, its longest wait)
function p2(n){return (n<10?'0':'')+n;}
function parse(s){var m=String(s||'').match(/(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2}))?/);return m?Date.UTC(+m[1],m[2]-1,+m[3],+(m[4]||0),+(m[5]||0)):NaN;}
function list(s){s=String(s==null?'':s);try{var a=JSON.parse(s);return Array.isArray(a)?a:[a];}catch(e){return s===''?[]:s.split(',');}}
var policy=String(input.policy==null?'':input.policy),once=/all products/i.test(policy)||(!!input.once&&policy.indexOf(input.once)>=0),
    lead=list(input.lead).map(Number).filter(function(x){return isFinite(x)&&x>=0;}),promise=parse(input.promise),now=parse(input.now),whole=parse(input.whole),
    longest=parseFloat(input.longest)||0,days=lead.length?Math[once?'max':'min'].apply(null,lead):0,
    t=isFinite(promise)?promise:once&&isFinite(whole)?whole:now+days*86400000,d;
if(once&&!isFinite(promise)&&!isFinite(whole)&&longest>days)t=now+longest*86400000;
d=new Date(t);
output={when:d.getUTCFullYear()+'-'+p2(d.getUTCMonth()+1)+'-'+p2(d.getUTCDate())+' '+p2(d.getUTCHours())+':'+p2(d.getUTCMinutes())};

// INPUTS [{"name": "promise", "value": "$6b2aa8effde3866cd85df5cf-6ab0a9dabd43f55762c78047$", "type": null, "nodeId": ""}, {"name": "lead", "value": "$6b2aa8efffa867db917acd42-6ab0d4bbe43d174ab3753781$", "type": null, "nodeId": ""}, {"name": "now", "value": "$5d39140d381d42d20db0c4da-nowTime$", "type": null, "nodeId": ""}, {"name": "policy", "value": "$6b2aa8effde3866cd85df5cf-6b2ab8b63c113f17705f9d80$", "type": null, "nodeId": ""}, {"name": "once", "value": "7424a642-0769-4192-aee2-2e2dfacd5bcc", "type": null, "nodeId": ""}, {"name": "longest", "value": "$6b2aa8effde3866cd85df5cf-6b2ab8c43c113f17705f9d84$", "type": null, "nodeId": ""}]