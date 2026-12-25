// Goods are taken for the day the operation is planned for: a lot that has to be taken out of stock before that day is left out.
// Without a planned day: now (Singapore time, as the app shows it).
function day(v) { v = String(v === undefined || v === null ? '' : v).trim().replace('T', ' '); return /^\d{4}-\d{2}-\d{2}/.test(v) ? v : ''; }
var t = day(input.transfer) || day(input.planned);   // the transfer's planned day, else the operation's own
if (!t) t = new Date(Date.now() + 8 * 3600000).toISOString().slice(0, 19).replace('T', ' ');
if (t.length === 10) t += ' 00:00:00';
if (t.length === 16) t += ':00';
output = {day: t.slice(0, 19)};
