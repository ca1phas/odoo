##### May it be merged? 6b2b1fecfde3866cd8b2c5b7
// Contacts: which contacts may be the same, and what merging two does (contactmerge.py). Offline cases: node nocoly/build/contactmerge_check.js
//
// Odoo 20: base/models/res_partner.py _compute_same_vat_partner_id; base/wizard/base_partner_merge.py _merge, _merge_values, _merge_bank_accounts.
//
// mode "find"   tax, registry (its two numbers), company (the one it belongs to), merged (when it was merged)
//               -> find1, find2: what the others are compared by (the formulas of contactmerge.py), never empty: a person of a company has the company's
//               numbers, and a merged contact is no duplicate any more
// mode "named"  ids1, ids2 (the contacts found by each number), had1, had2 (the ones it names) -> t1, t2 (ids, comma-separated), any (they differ)
// mode "press"  chosen (how many contacts were selected) -> press (a text no other press has), go, say (when too many were selected)
// mode "ask"    may one contact be merged into another, and what is said about it
//               from, to (their ids); fname, tname; ftax, ttax, ftin, ttin; fmail, tmail; fco, tco (the companies they belong to), fcoco, tcoco (those companies' own);
//               tactive, tmerged; anyway (the tick box); allowed (what "press" said); posted, goods (its posted documents, its goods in stock),
//               c1 .. c12 (how many records each large worksheet has for the contact, in WORDS' order and then the others)
//               -> go; say (what is told in the end); note (what stands on the contact until then); passes (a list: one item for every thousand records of the largest)
// mode "take"   what the contact that is kept takes over where it has nothing itself: f_<field>, t_<field> for every field of PLAIN and ADDRESS, f_/t_ state, idno, co
//               -> t_<field> (what it holds afterwards), any (one of them changes), address (it takes the whole address), number (it takes the ID number), joins (it takes
//               the company), tins (a tax number changes)
// mode "union"  mine, theirs (two lists of ids) -> ids (comma-separated), any (something is added)
// mode "swap"   ids (a list), from, to -> ids (comma-separated)
// mode "say"    works (what each contact selected says), told (what "press" had to say) -> say
var THOUSAND = 1000, MOST = 50, AT_ONCE = 3;
var WORDS = [['quotation or order', 'quotations and orders'], ['invoice, bill or journal entry', 'invoices, bills and journal entries'], ['payment', 'payments'], ['opportunity', 'opportunities'],
             ['purchase order', 'purchase orders'], ['transfer', 'transfers'], ['sale at the till', 'sales at the till'], ['activity', 'activities']];
var PLAIN = ['email', 'phone', 'job', 'web', 'tax', 'reg', 'sst', 'ttx', 'duns', 'tin', 'ref', 'pick'], ADDRESS = ['street', 'street2', 'city', 'zip'];
function text(v) {
  if (v === undefined || v === null) return '';
  if (Object.prototype.toString.call(v) === '[object Array]') return v.length ? text(v[0]) : '';
  if (typeof v === 'object') return text(v.value || v.name || v.sid);
  return String(v).trim();
}
function list(v) {
  var s = v;
  if (typeof s === 'string') { s = s.trim(); if (s.charAt(0) === '[') { try { s = JSON.parse(s); } catch (e) { s = []; } } else s = s ? s.split(',') : []; }
  if (Object.prototype.toString.call(s) !== '[object Array]') s = s ? [s] : [];
  var out = [];
  for (var i = 0; i < s.length; i++) { var one = text(s[i]); if (one && out.indexOf(one) < 0) out.push(one); }
  return out;
}
function plainKey(v) { return text(v).toUpperCase().replace(/[^A-Z0-9]/g, ''); }
function compared(v) { var k = text(v).toUpperCase().replace(/[\s-]/g, ''); return k === '/' || k === 'NA' || k === 'N/A' ? '' : k; }
function sorted(a) { return a.slice().sort().join(','); }
function ticked(v) { return parseFloat(text(v)) === 1; }
function count(v) { return parseInt(parseFloat(text(v)), 10) || 0; }
function many(n, words) { return n + ' ' + (n === 1 ? words[0] : words[1]); }
function joined(parts) { return parts.length < 2 ? parts.join('') : parts.slice(0, -1).join(', ') + ' and ' + parts[parts.length - 1]; }
function both(a, b) { return a !== '' && b !== '' && a !== b; }

function ask() {
  var from = text(input.from), to = text(input.to), f = text(input.fname) || 'This contact', t = text(input.tname) || 'the contact to keep', i, n, most = 1, moved = [], passes = [];
  function no(say) { return {go: '0', say: say, note: say, passes: [{from: from || 'none', to: 'none', no: '0'}]}; }
  if (text(input.allowed) === '0') return no('');
  if (!to) return no('Choose the contact to keep.');
  if (from === to) return no('');
  if (!ticked(input.tactive) || text(input.tmerged)) return no(t + ' is archived. Choose an active contact to keep.');
  if (text(input.tco) === from || text(input.tcoco) === from) return no(t + ' belongs to ' + f + '. A contact cannot be merged with the company it belongs to.');
  if (text(input.fco) === to || text(input.fcoco) === to) return no(f + ' belongs to ' + t + '. A contact cannot be merged with the company it belongs to.');
  n = count(input.goods);
  if (n) return no(f + ' was not merged: it owns goods in stock (' + many(n, ['stock line', 'stock lines']) + '). Take them out, or give them another owner, first.');
  var again = ' If they are the same company or person all the same, merge them again with Merge Anyway ticked.', posted = count(input.posted);
  if (!ticked(input.anyway)) {
    if (posted && (both(plainKey(input.ftax), plainKey(input.ttax)) || both(plainKey(input.ftin), plainKey(input.ttin)))) {
      return no(f + ' was not merged: it has another Tax ID than ' + t + ', and ' + many(posted, ['posted document', 'posted documents']) + ' of ' + f + ' would then show the Tax ID of ' + t + '.' + again);
    }
    if (both(text(input.fmail).toLowerCase(), text(input.tmail).toLowerCase())) {
      return no(f + ' was not merged: it has another email (' + text(input.fmail) + ') than ' + t + ' (' + text(input.tmail) + ').' + again);
    }
  }
  for (i = 1; i <= 12; i++) {
    n = count(input['c' + i]);
    if (n > most) most = n;
    if (n && i <= WORDS.length) moved.push(many(n, WORDS[i - 1]));
  }
  for (i = 0; i < Math.min(MOST, Math.ceil(most / THOUSAND)); i++) passes.push({from: from, to: to, no: String(i + 1)});
  return {go: '1', note: 'The merge of ' + f + ' into ' + t + ' was not finished. Merge them again to complete it.', say: f + ' was merged into ' + t + ' and archived. ' + (moved.length ? 'Now with ' + t + ': ' + joined(moved) + '.' : 'It had no documents.'), passes: passes};
}

function take() {
  var out = {}, any = false, i, k, theirs, own, had = false, has = false;
  function put(key, v, was) { out['t_' + key] = v; if (v !== was) any = true; }
  for (i = 0; i < PLAIN.length; i++) {
    k = PLAIN[i]; own = text(input['t_' + k]); theirs = text(input['f_' + k]);
    put(k, own || theirs, own);
  }
  for (i = 0; i < ADDRESS.length; i++) { had = had || !!text(input['t_' + ADDRESS[i]]); has = has || !!text(input['f_' + ADDRESS[i]]); }
  had = had || !!text(input.t_state); has = has || !!text(input.f_state);
  var all = has && !had;
  for (i = 0; i < ADDRESS.length; i++) { k = ADDRESS[i]; own = text(input['t_' + k]); put(k, all ? text(input['f_' + k]) : own, own); }
  var ids = !text(input.t_idno) && !!text(input.f_idno);            // with its type, which is filled in on a new contact and says nothing by itself
  out.any = any ? '1' : '0';
  out.number = ids ? '1' : '0';
  out.address = all ? '1' : '0';
  out.joins = text(input.f_co) && !text(input.t_co) ? '1' : '0';
  out.tins = ids || out.t_tax !== text(input.t_tax) || out.t_tin !== text(input.t_tin) ? '1' : '0';
  return out;
}

function run() {
  var mode = text(input.mode), a, b, i, extra;
  if (mode === 'find') {
    extra = text(input.merged) || text(input.company);
    return {find1: (!extra && compared(input.tax)) || 'none', find2: (!extra && compared(input.registry)) || 'none'};
  }
  if (mode === 'named') {
    a = list(input.ids1); b = list(input.ids2);
    return {t1: a.join(','), t2: b.join(','), any: sorted(a) !== sorted(list(input.had1)) || sorted(b) !== sorted(list(input.had2)) ? '1' : '0'};
  }
  if (mode === 'press') {
    i = count(input.chosen);
    return {press: new Date().toISOString() + ' ' + Math.random().toString(36).slice(2, 10), go: i > AT_ONCE ? '0' : '1',
            say: i > AT_ONCE ? 'Nothing was merged: for safety, at most ' + AT_ONCE + ' contacts are merged at a time. Select fewer and press Merge Contacts again.' : ''};
  }
  if (mode === 'ask') return ask();
  if (mode === 'take') return take();
  if (mode === 'union') {
    a = list(input.mine); b = list(input.theirs); extra = 0;
    for (i = 0; i < b.length; i++) if (a.indexOf(b[i]) < 0) { a.push(b[i]); extra++; }
    return {ids: a.join(','), any: extra ? '1' : '0'};
  }
  if (mode === 'swap') {
    a = list(input.ids); b = [];
    for (i = 0; i < a.length; i++) { extra = a[i] === text(input.from) ? text(input.to) : a[i]; if (extra && b.indexOf(extra) < 0) b.push(extra); }
    return {ids: b.join(',')};
  }
  if (mode === 'say') {
    a = list(input.works);
    if (text(input.told)) return {say: text(input.told)};
    return {say: a.join('\n') || 'Nothing was merged: the contact to keep was the only one selected. Select the other one, or both.'};
  }
  return {};
}
output = run();

