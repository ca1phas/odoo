// How long it was blocked
// How many minutes a work center was blocked. In: start and now (dates and times as the same clock writes them,
// "YYYY-MM-DD HH:mm" with or without seconds). Out: minutes (a number as text), 0 when one is missing.
function at(v) {
  var m = String(v || '').match(/^(\d{4})[-\/](\d{1,2})[-\/](\d{1,2})[ T](\d{1,2}):(\d{2})(?::(\d{2}))?/);
  return m ? Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +(m[6] || 0)) : NaN;
}
var t = (at(input.now) - at(input.start)) / 60000;
output = { minutes: t > 0 ? String(Math.round(t * 100) / 100) : '0' };

// INPUTS [{"name": "start", "value": "$6b2a02c3ffa867db9117dfcc-6b29ff5760452c88e554e7db$", "type": null, "nodeId": ""}, {"name": "now", "value": "$5d39140d381d42d20db0c4da-nowTime$", "type": null, "nodeId": ""}]