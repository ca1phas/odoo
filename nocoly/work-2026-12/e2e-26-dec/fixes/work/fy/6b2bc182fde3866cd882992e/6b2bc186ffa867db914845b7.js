// Where the goods of one stock line go. Odoo 19: a package that is chosen as a whole keeps its package, a part of one is taken out; a package chosen by hand takes everything.
function id(v) {
  if (v === undefined || v === null) return '';
  if (typeof v === 'object') { if (Object.prototype.toString.call(v) === '[object Array]') return v.length ? id(v[0]) : ''; return id(v.sid || v.rowid || v.id || ''); }
  var s = String(v).trim(); if (!s || s === '[]' || s === 'null') return '';
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s)) return s.toLowerCase();
  try { return id(JSON.parse(s)); } catch (e) { return ''; }
}
var o = { ok: '0', say: '', amount: 0, product: '', from: '', to: '', lot: '', pack_from: 'none', pack_to: '', pack_to_look: 'none', owner: '', dest_key: 'none', line_key: 'none', now: '', ref: '', away: '0' };
var p = []; try { p = JSON.parse(String(input.key || '')); } catch (e) { p = []; }
o.now = new Date(Date.now() + 8 * 3600 * 1000).toISOString().slice(0, 19).replace('T', ' ');
o.ref = String(input.reason || '').trim() || 'Quantity Relocated';
var qty = Number(input.qty || 0), to = id(input.to), pk = id(input.pk), pkLoc = id(input.pk_loc), stays = id(input.sib);
if (p.length < 5) o.say = 'This stock line has no product or location.';
else {
  o.product = p[0]; o.from = p[1]; o.lot = p[2] || ''; o.pack_from = p[3] || 'none'; o.owner = p[4] || ''; o.amount = Math.round(qty * 1e6) / 1e6;
  o.to = to || o.from; o.pack_to = pk || (stays ? '' : (p[3] || '')); o.pack_to_look = o.pack_to || 'none'; o.away = o.to !== o.from ? '1' : '0';
  // 24 Dec 2026: the button Unpack of a package with reserved goods: they leave the package and stay where they are
  var un = /^UNPACK:/.test(String(input.run || ''));
  if (un) { o.to = o.from; o.pack_to = ''; o.pack_to_look = 'none'; o.away = '0'; }
  o.dest_key = JSON.stringify([p[0], o.to, o.lot, o.pack_to, o.owner]);
  o.line_key = 'RELOCATE:' + String(input.line || '') + ':' + String(input.run || '');
  if (un) { if (!p[3]) o.say = 'This stock line is in no package.'; else if (!(qty > 0)) o.say = 'There is nothing on hand on this line.'; else o.ok = '1'; }
  else if (!to && !pk) o.say = 'Choose a location or a package to relocate to.';
  else if (!(qty > 0)) o.say = 'There is nothing on hand on this line.';
  else if (pk && pkLoc && pkLoc !== o.to) o.say = 'The package chosen is in another location. Choose a package that is in the new location, or an empty one.';
  else if (o.dest_key === JSON.stringify([p[0], p[1], o.lot, p[3] || '', o.owner])) o.say = 'These goods are there already.';
  else o.ok = '1';
}
output = o;
