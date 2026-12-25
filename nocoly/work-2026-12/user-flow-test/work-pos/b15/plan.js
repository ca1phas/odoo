// One open journal item matched with another on the same account, for the smaller of what is left on the two, as Odoo's
// account_move_line.py reconcile does for a debit and a credit. Only ringgit: another currency has exchange differences,
// which "Invoicing Sub - Match a document" works out for invoices and bills.
function str(v) { if (Array.isArray(v)) v = v[0]; if (v && typeof v === 'object') v = v.value || v.name || ''; v = v === undefined || v === null ? '' : String(v).trim(); return v === 'null' || v === '[]' ? '' : v; }
function num(v) { var n = parseFloat(str(v).replace(/,/g, '')); return isNaN(n) ? 0 : n; }
function R(x) { return Math.round((Math.abs(x) + 1e-9) * 100) / 100 * (x < 0 ? -1 : 1) || 0; }
function day(v) { var m = str(v).match(/\d{4}-\d{2}-\d{2}/); return m ? m[0] : ''; }
function origin(pay, type, journal) { return pay ? 'Payment' : type === 'Journal Entry' && /\b(Bank|Cash|Credit Card)\b/.test(journal) ? 'Bank Statement' : type; }
function group(v) { return str(v) || '-'; }
var mine = R(num(input.ires)), its = R(num(input.cres)), ringgit = function (c) { c = str(c).toUpperCase(); return !c || c === 'MYR'; };
var ok = str(input.iid) && str(input.cid) && str(input.iid) !== str(input.cid) && str(input.ientry) && str(input.centry) && str(input.istat) === 'Posted' && str(input.cstat) === 'Posted'
  && str(input.iacc) === str(input.cacc) && ringgit(input.icur) && ringgit(input.ccur) && mine * its < 0;
var a = {id: str(input.iid), entry: str(input.ientry), num: str(input.inum), date: day(input.idate), from: origin(str(input.ipay), str(input.itype), str(input.ijournal))};
var b = {id: str(input.cid), entry: str(input.centry), num: str(input.cnum), date: day(input.cdate), from: origin(str(input.cpay), str(input.ctype), str(input.cjournal))};
var d = mine > 0 ? a : b, c = mine > 0 ? b : a, amount = ok ? Math.min(Math.abs(mine), Math.abs(its)) : 0;
output = {ok: ok ? '1' : '0', amount: amount.toFixed(2), date: d.date > c.date ? d.date : c.date, debit: d.id, credit: c.id, ddate: d.date, cdate: c.date, dentry: d.entry, centry: c.entry,
          entries: d.entry + ',' + c.entry, ileft: R(Math.abs(mine) - amount).toFixed(2), cleft: R(Math.abs(its) - amount).toFixed(2), dorigin: d.from, corigin: c.from, name: d.num + ' – ' + c.num, n1: group(input.imatch), n2: group(input.cmatch),
          invoice: ok && str(input.ctype) !== 'Journal Entry' ? '1' : '0'};
