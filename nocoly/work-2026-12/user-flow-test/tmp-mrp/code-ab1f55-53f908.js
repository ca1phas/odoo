// Which date for it?
// The date asked for: a request for quotation made just now gets it; one that was there before keeps an earlier date (Odoo: the earliest date of its lines)
function t(v) { return String(v === undefined || v === null ? '' : v).trim(); }
function d(v) { var m = t(v).match(/^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2}))?/); return m ? m[1] + '-' + m[2] + '-' + m[3] + ' ' + (m[4] || '00') + ':' + (m[5] || '00') + ':00' : ''; }
var want = d(input.want), has = d(input.has), made = d(input.made), now = d(input.now) || new Date(Date.now() + 8 * 3600000).toISOString().replace('T', ' ').slice(0, 19);
var start = new Date(new Date(now.replace(' ', 'T') + 'Z').getTime() - 90000).toISOString().replace('T', ' ').slice(0, 16) + ':00';
output = { date: !want ? has : (!has || made >= start || want < has) ? want : has, move: want };

// INPUTS [{"name": "want", "value": "$6b2bcd9cfde3866cd8900aa7-6b2bcd92bb0a1fd6d9c47d60$", "type": null, "nodeId": ""}, {"name": "has", "value": "$6b2bcda0becccd95cf888d44-6b1fa881a62994a5e39a2c26$", "type": null, "nodeId": ""}, {"name": "made", "value": "$6b2bcda0becccd95cf888d44-ctime$", "type": null, "nodeId": ""}, {"name": "now", "value": "", "type": null, "nodeId": ""}]