// node form.test.js : the shared form logic against the live definitions of the worksheets (ws/*.json), no server
const fs = require('fs'), SRC = __dirname + '/../src/lib/';
const strip = (t) => t.replace(/^import [\s\S]*?;\n/gm, '').replace(/^export /gm, '');
const code = strip(fs.readFileSync(SRC + 'fields.js', 'utf8')) + strip(fs.readFileSync(SRC + 'form.js', 'utf8'));
const lib = (callWs, now) => new Function('callWs', 'Date', code + '; return { T, newValues, valueNow, offered, rulesNow, FN, isVisible, validate, toWrite };')(callWs, now || Date);
const load = (n) => { const d = JSON.parse(fs.readFileSync(__dirname + '/ws/' + n + '.json', 'utf8')), controls = d.template.controls.slice().sort((a, b) => a.row - b.row || a.col - b.col); return { id: d.worksheetId, controls, byId: Object.fromEntries(controls.map((c) => [c.controlId, c])), rules: (d.rules || []).filter((r) => !r.disabled), id_: (x) => controls.find((c) => c.controlName === x).controlId, key: (f, v) => controls.find((c) => c.controlName === f).options.find((o) => o.value === v).key }; };
let good = 0, bad = 0; const is = (what, a, b) => { if (JSON.stringify(a) === JSON.stringify(b)) good++; else { bad++; console.log('WRONG', what, JSON.stringify(a), 'should be', JSON.stringify(b)); } };
const fixed = (s) => class extends Date { constructor(...a) { if (a.length) super(...a); else super(s); } };
(async () => {
  const q = (n) => async (a) => (a === 'GetQueryBySheetId' ? JSON.parse(fs.readFileSync(__dirname + '/q_' + n + '.json', 'utf8')) : { data: [{ rowid: 'co', '6ad980d7021d1ae0606cc6d9': 'NOCOLY' }] });
  // first and last day of the month, on hard days
  const cfg = load('POS Configs');
  for (const [now, from, to] of [['2026-12-25T10:00:00', '2026-12-01', '2026-12-31'], ['2027-01-31T23:59:00', '2027-01-01', '2027-01-31'], ['2028-02-29T00:00:00', '2028-02-01', '2028-02-29'], ['2027-02-01T08:00:00', '2027-02-01', '2027-02-28'], ['2027-04-30T08:00:00', '2027-04-01', '2027-04-30']]) {
    const { values: v, missed } = await lib(q('POS Configs'), fixed(now)).newValues(cfg);
    is('from ' + now, v[cfg.id_('Consolidate From')], from); is('to ' + now, v[cfg.id_('Consolidate To')], to); is('missed', missed, []); is('company', v[cfg.id_('Company')].map((x) => x.name), ['NOCOLY']); is('active', v[cfg.id_('Active')], true); is('discount', v[cfg.id_('Discount Value')], '10');
  }
  is('31 Jan + 1 month', lib().FN.DATEADD('2027-01-31', '+1M', 1), '2027-02-28');
  for (const n of fs.readdirSync(__dirname + '/ws').map((f) => f.slice(0, -5))) { // every worksheet: no rule or default is unknown
    const s = load(n), L = lib(q(n)), { values, missed } = await L.newValues(s), r = L.rulesNow(s, L.valueNow(s, values, {}));
    is(n + ' defaults', missed, []); is(n + ' rules', r.missed, []);
    console.log(n + ':', s.controls.filter((c) => L.isVisible(c) && (r.say[c.controlId] || {}).hide).map((c) => c.controlName).join(', ') || '-', '| must', s.controls.filter((c) => (r.say[c.controlId] || {}).must).map((c) => c.controlName).join(', ') || '-', '| locked', s.controls.filter((c) => (r.say[c.controlId] || {}).lock).map((c) => c.controlName).join(', ') || '-');
  }
  // payment method: journal asked for, the kinds must fit
  const pm = load('Payment Methods'), L = lib(), J = pm.id_('Journal'), look = pm.controls.find((c) => c.controlName === 'Journal Type (Service)');
  const say = (e) => L.rulesNow(pm, L.valueNow(pm, e, {})).say[J] || {};
  is('cash needs a journal', say({ [pm.id_('Payment Type')]: [pm.key('Payment Type', 'Cash')] }).must, true); is('account needs none', !!say({ [pm.id_('Payment Type')]: pm.controls.find((c) => c.controlName === 'Payment Type').options.filter((o) => !['Cash', 'Bank'].includes(o.value)).slice(0, 1).map((o) => o.key) }).must, false);
  const kinds = look.sourceControl.options, jr = (k) => [{ sid: 'j', name: 'j', row: { [look.sourceControlId]: JSON.stringify([kinds.find((o) => o.value === k).key]) } }];
  is('cash with a bank journal', !!say({ [pm.id_('Payment Type')]: [pm.key('Payment Type', 'Cash')], [J]: jr('Bank') }).error, true); is('cash with a cash journal', !!say({ [pm.id_('Payment Type')]: [pm.key('Payment Type', 'Cash')], [J]: jr('Cash') }).error, false);
  // presets: times in order, slots above 0
  const pr = load('Presets'), P = (e) => L.rulesNow(pr, L.valueNow(pr, { [pr.id_('Manage Orders by Time')]: true, ...e }, {})).say, wt = pr.id_('Work to'), wf = pr.id_('Work from'), sl = pr.id_('Slots per Interval');
  is('9 to 21', !!(P({ [wf]: '09:00', [wt]: '21:00' })[wt] || {}).error, false); is('21 to 9', !!P({ [wf]: '21:00', [wt]: '09:00' })[wt].error, true); is('from only', !!(P({ [wf]: '21:00', [wt]: '' })[wt] || {}).error, false); is('0 slots', !!P({ [sl]: '0' })[sl].error, true); is('5 slots', !!P({ [sl]: '5' })[sl].error, false);
  // pickers
  const dp = cfg.byId[cfg.id_('Default Pricelist')], ap = cfg.id_('Available Pricelists');
  is('default pricelist among two', L.offered(dp, L.valueNow(cfg, { [ap]: [{ sid: 'a' }, { sid: 'b' }] }, {}), () => '').pop().values, ['a', 'b']); is('none chosen: left to the server', L.offered(dp, L.valueNow(cfg, { [ap]: [] }, {}), () => '').pop().emptyRule, 3);
  const err = (e) => !!(L.rulesNow(cfg, L.valueNow(cfg, e, {})).say[dp.controlId] || {}).error; is('default outside the list', err({ [dp.controlId]: [{ sid: 'c' }], [ap]: [{ sid: 'a' }] }), true); is('default in the list', err({ [dp.controlId]: [{ sid: 'a' }], [ap]: [{ sid: 'a' }] }), false);
  is('parent category of a new one', L.offered(load('Product categories').byId[load('Product categories').id_('Parent Category')], () => '', () => '').length, 0);
  is('range', [['0', 'Not below 0.01'], ['0.01', '']].map(([v]) => L.validate(load('Coins & Bills').byId[load('Coins & Bills').id_('Denomination Value')], v)), ['Not below 0.01', '']);
  console.log(good, 'right,', bad, 'wrong');
})();
