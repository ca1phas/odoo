var KNOWN = {"bdbf57ea-0bb6-4bd2-aabc-8206c6144b2c": "days_after", "Days after invoice date": "days_after", "days_after": "days_after", "1fe2f58f-1f11-454f-aea4-7695970c619d": "days_after_end_of_month", "Days after end of month": "days_after_end_of_month", "days_after_end_of_month": "days_after_end_of_month", "33049fe8-863c-4ddb-b9de-df7ec7468a90": "days_after_end_of_next_month", "Days after end of next month": "days_after_end_of_next_month", "days_after_end_of_next_month": "days_after_end_of_next_month", "440c6586-b2a4-484c-b3e2-c7ad2c1ca2f1": "days_end_of_month_on_the", "Days end of month on the": "days_end_of_month_on_the", "days_end_of_month_on_the": "days_end_of_month_on_the"};
function list(v) {
  if (v === undefined || v === null) return [];
  if (Array.isArray(v)) return v;
  var s = String(v).trim();
  if (!s) return [];
  try { var j = JSON.parse(s); return Array.isArray(j) ? j : [j]; } catch (e) { return s.split(','); }
}
function scalar(v) {
  while (v && typeof v === 'object') v = Array.isArray(v) ? v[0] : (v.key || v.value || v.name || '');
  return v === undefined || v === null ? '' : String(v).trim();
}
function delayOf(v) {
  var s = scalar(v);
  if (KNOWN[s]) return KNOWN[s];
  var raw = typeof v === 'string' ? v : JSON.stringify(v);
  for (var k in KNOWN) { if (raw.indexOf(k) >= 0) return KNOWN[k]; }
  return 'days_after';
}
function int(v, dflt) { var n = parseInt(scalar(v), 10); return isNaN(n) ? dflt : n; }
function ymd(v) {
  var m = String(v || '').match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
  return m ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])) : null;
}
function iso(d) { return d ? d.toISOString().slice(0, 10) : ''; }
var ref = ymd(input.invoice_date) || ymd(input.accounting_date) || ymd(input.today);
if (!ref) { var now = new Date(); ref = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())); }
var delays = list(input.delay), after = list(input.after), next = list(input.next_month);
var due = null;
for (var i = 0; i < delays.length; i++) {
  var kind = delayOf(delays[i]), n = int(after[i], 0), d;
  var y = ref.getUTCFullYear(), m = ref.getUTCMonth(), day = ref.getUTCDate();
  if (kind === 'days_after_end_of_month') {
    d = new Date(Date.UTC(y, m + 1, n));
  } else if (kind === 'days_after_end_of_next_month') {
    d = new Date(Date.UTC(y, m + 2, n));
  } else if (kind === 'days_end_of_month_on_the') {
    var x = new Date(Date.UTC(y, m, day + n)), xy = x.getUTCFullYear(), xm = x.getUTCMonth(), on = int(next[i], 1);
    if (on <= 0) {
      d = new Date(Date.UTC(xy, xm + 1, 0));
    } else {
      var last = new Date(Date.UTC(xy, xm + 2, 0)).getUTCDate();
      d = new Date(Date.UTC(xy, xm + 1, Math.min(on, last)));
    }
  } else {
    d = new Date(Date.UTC(y, m, day + n));
  }
  if (!due || d.getTime() > due.getTime()) due = d;
}
output = {
  due_date: due ? iso(due) : String(input.current_due || '').slice(0, 10),
  lines: String(delays.length),
  reference: iso(ref),
  seen: JSON.stringify({delay: input.delay, after: input.after, next_month: input.next_month})
};
