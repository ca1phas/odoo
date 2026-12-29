
// ==== the forecast of a product in one warehouse ====
// The pairs follow Odoo 19 (stock.forecasted_product_product): first what is reserved, then the free stock, then goods on their way inside the warehouse,
// then the receipts in the order of their dates; what is left over is not available. The line over time follows report.stock.quantity.
function sfDay(day, months) { const y = +day.slice(0, 4), m = +day.slice(5, 7) - 1 + months, end = new Date(Date.UTC(y, m + 1, 0)).getUTCDate(); return new Date(Date.UTC(y, m, Math.min(+day.slice(8, 10), end))).toISOString().slice(0, 10); }
function sfGap(a, b) { return Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 86400000); }
function sfNow() { const d = new Date(), two = (n) => String(n).padStart(2, '0'); return d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate()) + ' ' + two(d.getHours()) + ':' + two(d.getMinutes()) + ':' + two(d.getSeconds()); }
function sfFilled(controlId) { return { controlId, dataType: 29, spliceType: 1, filterType: 8, value: '', values: [] }; }
function sfAre(ids) { return { controlId: 'rowid', dataType: 2, spliceType: 1, filterType: 2, value: '', values: ids }; }
function sfOpenMove(m) { return ['waiting', 'confirmed', 'partial', 'ready'].includes(m.state); }
function sfOut(m, code) { return srIn(m.from, code) && (!srIn(m.to, code) || (!!m.final && !srIn(m.final, code))); }
function sfIn(m, code) { return !srIn(m.from, code) && srIn(m.to, code); }

// ---- reading for the forecast ----
async function sfMoves(filterControls) {      // every operation that fits, 200 at a time
  const all = [], by = [{ controlId: 'ctime', isAsc: true }, { controlId: 'rowid', isAsc: true }];
  for (let pageIndex = 1; pageIndex <= 10; pageIndex++) {
    const r = await srCall('Worksheet', 'GetFilterRows', { worksheetId: SR.sheet.move, viewId: SR.sheet.move, pageSize: 200, pageIndex, searchType: 1, status: 1, keyWords: '', filterControls, sortControls: by });
    if (!r || r.resultCode !== 1) throw srFail('You have no access to the stock operations. Ask an administrator.');
    all.push(...(r.data || [])); if ((r.data || []).length < 200) break;
  }
  return all;
}
async function sfBefore(rowId) {
  const r = await srCall('Worksheet', 'GetRowRelationRows', { worksheetId: SR.sheet.move, rowId, controlId: SR.f.mBefore, pageIndex: 1, pageSize: 100, getWorksheet: false });
  return (r && r.data) || [];
}
async function sfRead(data, ids, house) {
  const F = SR.f, S = SR.sheet, K = SR.key, none = { list: [], names: {} }, orNone = (p) => p.catch(() => none);
  const now = sfNow(), mine = srIs(F.mProduct, 29, ids), open = srIs(F.mState, 11, K.open);
  const since = { controlId: F.mDate, dataType: 16, spliceType: 1, filterType: 34, dateRange: 18, value: sfDay(now.slice(0, 10), -3), values: [] };
  const amount = (filterType) => ({ controlId: F.sOnHand, dataType: 31, spliceType: 1, filterType, value: '0', values: [] });
  const goods = data.products.filter((p) => ids.includes(p.id)), stockLines = (filterType) => srAsk(S.stock, [[F.sProduct, 29], [F.sPlace, 29], [F.sRemoval, 30]], [[F.sOnHand, 31], [F.sReserved, 31]], [srIs(F.sProduct, 29, ids), amount(filterType)]);
  const [rows, chained, plus, minus, past, urgent, units, expires, quotes, rfqs, makes, parts] = await Promise.all([
    sfMoves([mine, srIs(F.mState, 11, [...K.open, K.draft])]),
    srAsk(S.move, [[F.mFrom, 29]], [[F.mQty, 6, 5]], [mine, open, sfFilled(F.mBefore)]),
    stockLines(13), stockLines(15),
    srAsk(S.move, [[F.mProduct, 29], [F.mFrom, 29], [F.mTo, 29], [F.mDate, 16]], [[F.mDelivered, 53]], [mine, srIs(F.mState, 11, [K.done]), since]),
    srAsk(S.move, [[F.mTransfer, 29], [F.mUrgent, 30]], [[F.mQty, 6, 5]], [mine, open]),
    srAsk(S.move, [[F.mUnit, 29]], [[F.mFactor, 30, 2]], [mine]),
    orNone(srAsk(S.product, [[F.gExpires, 36]], [[F.gExpires, 36, 5]], [sfAre([...new Set(goods.map((g) => g.product))])])),
    orNone(srAsk(S.orderLine, [[F.oProduct, 29], [F.oOrder, 29]], [[F.oSold, 53]], [srIs(F.oProduct, 29, ids), srIs(F.oState, 11, K.quote)])),
    orNone(srAsk(S.buyLine, [[F.qProduct, 29], [F.qOrder, 29], [F.qUnit, 29]], [[F.qQty, 6], [F.qFactor, 30, 2], [F.qProductFactor, 30, 2]], [srIs(F.qProduct, 29, ids), srIs(F.qState, 11, K.rfq)])),
    orNone(srAsk(S.make, [[F.kProduct, 29], [F.kTo, 29], [F.kUnit, 29]], [[F.kQty, 6], [F.kFactor, 30, 2], [F.kProductFactor, 30, 2]], [srIs(F.kProduct, 29, ids), srIs(F.kState, 11, [K.makeDraft])])),
    orNone(srAsk(S.makePart, [[F.nProduct, 29], [F.nOrder, 29], [F.nUnit, 29]], [[F.nQty, 6], [F.nFactor, 30, 2], [F.nProductFactor, 30, 2]], [srIs(F.nProduct, 29, ids), srIs(F.nState, 11, [K.makeDraft])])),
  ]);
  const raw = { now, code: house.code, main: house.main, ids, moves: {}, after: {}, expires: expires.list.some((x) => String(x[F.gExpires]) === '1') };
  const factor = {}; units.list.forEach((u) => { factor[u[F.mUnit]] = srN(u[F.mFactor]) || 1; });
  const own = {}; goods.forEach((g) => { own[g.id] = g.factor; });
  const hot = new Set(urgent.list.filter((u) => srOneKey(u[F.mUrgent]) === K.urgent).map((u) => u[F.mTransfer]));
  const add = (r) => { if (!raw.moves[r.rowid]) raw.moves[r.rowid] = sfMove(r, factor, own, hot); return raw.moves[r.rowid]; };
  rows.forEach(add);
  // the operations before each outgoing one, step by step, and the finished ones that share them
  const outs = Object.values(raw.moves).filter((m) => sfOpenMove(m) && sfOut(m, house.code)), chainedHere = chained.list.some((c) => srIn((chained.names[F.mFrom] || {})[c[F.mFrom]] || '', house.code));
  let todo = chainedHere ? outs.map((m) => m.id) : [];
  for (let step = 0; todo.length && step < 12; step++) {
    const have = await sfMoves([sfAre(todo), sfFilled(F.mBefore)]), got = await Promise.all(have.map((r) => sfBefore(r.rowid))), next = new Set();
    have.forEach((r, i) => { add(r).before = got[i].map((x) => x.rowid); got[i].forEach((x) => { if (!add(x).seen) next.add(x.rowid); }); });
    todo.forEach((id) => { if (raw.moves[id]) raw.moves[id].seen = true; }); todo = [...next];
  }
  await Promise.all(Object.values(raw.moves).filter((m) => m.before.length && ['waiting', 'confirmed', 'partial'].includes(m.state)).map(async (m) => {
    raw.after[m.id] = (await sfMoves([srIs(F.mBefore, 29, m.before), srIs(F.mState, 11, [K.done])])).filter((r) => r.rowid !== m.id).map((r) => add(r).id);
  }));
  const names = (a, id) => (a.names[id] || {}), list = (a) => a.list.map((s) => ({ p: s[F.sProduct], at: names(a, F.sPlace)[s[F.sPlace]] || '', removal: String(s[F.sRemoval] || '').replace(/\//g, '-').slice(0, 10), onhand: srN(s[F.sOnHand]), reserved: srN(s[F.sReserved]) })).filter((s) => srIn(s.at, house.code));
  raw.stock = list(plus); raw.minus = list(minus);
  raw.past = past.list.map((x) => ({ p: x[F.mProduct], from: names(past, F.mFrom)[x[F.mFrom]] || '', to: names(past, F.mTo)[x[F.mTo]] || '', day: String(x[F.mDate] || '').replace(/\//g, '-').slice(0, 10), n: srN(x[F.mDelivered]) }));
  // the documents behind the operations, and which quotations and requests for quotation are for this warehouse
  const here = Object.values(raw.moves).filter((m) => sfOpenMove(m)), ids2 = (a, id) => [...new Set(a.list.map((x) => x[id]).filter(Boolean))], transfers = [...new Set(here.map((m) => m.transfer.id).filter(Boolean))], buys = [...new Set(here.map((m) => m.buy).filter(Boolean))];
  const some = (ids3, ask) => (ids3.length ? orNone(ask(ids3)) : Promise.resolve(none));
  const types = rfqs.list.length ? await srRead(S.type, [srIs(F.yHouse, 29, [house.id])]).catch(() => []) : [];
  const [sales, bought, quotesHere, rfqsHere, makesOf] = await Promise.all([
    some(transfers, (l) => srAsk(S.transfer, [[F.tName, 33], [F.tSale, 29]], [[F.tUrgent, 11, 5]], [sfAre(l), sfFilled(F.tSale)])),
    some(buys, (l) => srAsk(S.buyLine, [[F.qOrder, 29]], [[F.qQty, 6, 5]], [sfAre(l)])),
    some(ids2(quotes, F.oOrder), (l) => srAsk(S.order, [[F.aName, 33]], [[F.aHouse, 29, 5]], [sfAre(l), srIs(F.aHouse, 29, [house.id])])),
    types.length ? some(ids2(rfqs, F.qOrder), (l) => srAsk(S.buy, [[F.uName, 33]], [[F.uType, 29, 5]], [sfAre(l), srIs(F.uType, 29, types.map((t) => t.rowid))])) : none,
    some(ids2(parts, F.nOrder), (l) => srAsk(S.make, [[F.kName, 33], [F.kFrom, 29]], [[F.kQty, 6, 5]], [sfAre(l)])),
  ]);
  raw.docs = {};
  sales.list.forEach((x) => { const id = x[F.tSale]; if (id) raw.docs[x[F.tName]] = { kind: 'order', id, name: names(sales, F.tSale)[id] }; });
  bought.list.forEach((x) => { const id = x[F.qOrder], name = names(bought, F.qOrder)[id]; if (name) raw.docs['buy ' + name] = { kind: 'buy', id, name }; });
  const inHere = new Set(quotesHere.list.map((x) => x[F.aName])), buyHere = new Set(rfqsHere.list.map((x) => x[F.uName])), from = {}; makesOf.list.forEach((x) => { from[x[F.kName]] = names(makesOf, F.kFrom)[x[F.kFrom]] || ''; });
  const own2 = (x, qty, f, pf) => srN(x[qty]) * ((srN(x[f]) || 1) / (srN(x[pf]) || 1)), doc = (a, id, x, kind) => ({ kind, id: x[id], name: names(a, id)[x[id]] || '' });
  raw.drafts = [
    ...quotes.list.map((x) => ({ p: x[F.oProduct], what: 'quotes', n: -srN(x[F.oSold]), doc: doc(quotes, F.oOrder, x, 'order') })).filter((x) => inHere.has(x.doc.name)),
    ...rfqs.list.map((x) => ({ p: x[F.qProduct], what: 'rfqs', n: own2(x, F.qQty, F.qFactor, F.qProductFactor), doc: doc(rfqs, F.qOrder, x, 'buy') })).filter((x) => buyHere.has(x.doc.name)),
    ...makes.list.filter((x) => srIn(names(makes, F.kTo)[x[F.kTo]] || '', house.code)).map((x) => ({ p: x[F.kProduct], what: 'makes', n: own2(x, F.kQty, F.kFactor, F.kProductFactor) })),
    ...parts.list.map((x) => ({ p: x[F.nProduct], what: 'parts', n: -own2(x, F.nQty, F.nFactor, F.nProductFactor), doc: doc(parts, F.nOrder, x, 'make') })).filter((x) => srIn(from[x.doc.name] || '', house.code)),
  ];
  return raw;
}
function srOneKey(v) { return String(v || '').replace(/[\[\]"]/g, ''); }
function sfMove(r, factor, own, hot) {
  const F = SR.f, p = srOne(r[F.mProduct]).sid || '', k = (factor[srOne(r[F.mUnit]).sid] || 1) / (own[p] || 1), t = srOne(r[F.mTransfer]), path = (id) => srOne(r[id]).name || '', used = srOne(r[F.mRaw]), made = srOne(r[F.mMade]);
  return { id: r.rowid, p, state: SR.state[srKey(r[F.mState])] || '', from: path(F.mFrom), to: path(F.mTo), final: path(F.mFinal), qty: srN(r[F.mQty]) * k, has: srN(r[F.mHas]) * k, date: r[F.mDate] || '', reserve: String(r[F.mReserve] || '').slice(0, 10), born: r.ctime || '',
    urgent: hot.has(t.sid), before: [], transfer: { id: t.sid || '', name: t.name || '' }, origin: r[F.mOrigin] || '', partner: path(F.mPartner), buy: srOne(r[F.mBuy]).sid || '', make: used.sid ? { kind: 'make', id: used.sid, name: used.name } : made.sid ? { kind: 'make', id: made.sid, name: made.name } : null };
}

// ---- working out the forecast ----
function sfPairs(raw, p) {
  const { moves: M, code, main } = raw, today = raw.now.slice(0, 10), under = (at) => at !== main && srIn(at, main), text = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
  const open = Object.values(M).filter((m) => m.p === p && !srZero(m.qty) && sfOpenMove(m)), rank = (a, b) => (b.urgent ? 1 : 0) - (a.urgent ? 1 : 0) || text(a.date, b.date) || text(a.born, b.born) || text(a.id, b.id);
  const all = open.filter((m) => sfOut(m, code)), due = (m) => !!m.reserve && m.reserve <= today;
  const outs = [...all.filter(due).sort(rank), ...all.filter((m) => !due(m)).sort((a, b) => text(a.reserve || '9999', b.reserve || '9999') || rank(a, b))], ins = open.filter((m) => sfIn(m, code)).sort(rank), isIn = new Set(ins.map((m) => m.id));
  const linked = {}, insOf = {};
  outs.forEach((o) => {
    const got = []; let todo = [o.id];
    while (todo.length) { const step = todo.filter((id, i) => !got.includes(id) && !isIn.has(id) && todo.indexOf(id) === i); got.push(...step); todo = step.flatMap((id) => M[id].before.filter((b) => M[b])); }
    linked[o.id] = got.map((id) => M[id]);
    const up = new Set(); let more = [o.id];
    while (more.length) { more = more.flatMap((id) => M[id].before.filter((b) => M[b] && !up.has(b))); more.forEach((id) => up.add(id)); }
    insOf[o.id] = ins.filter((m) => up.has(m.id)).map((m) => m.id);
  });
  const here = raw.stock.filter((s) => s.p === p && s.onhand > 0), old = here.filter((s) => s.removal && s.removal <= today), fresh = raw.expires ? here.filter((s) => !old.includes(s)) : here;
  const cur = {}, put = (at, n) => { cur[at] = (cur[at] || 0) + n; if (under(at)) cur[main] = (cur[main] || 0) + n; };
  fresh.forEach((s) => put(s.at, s.onhand));
  const used = {}, plan = {};
  outs.forEach((o) => {
    const r = { reserved: 0, by: null, taken: 0 };
    for (const m of linked[o.id]) {
      if (m.state !== 'partial' && m.state !== 'ready') continue;
      const n = Math.min(m.has - (used[m.id] || 0), o.qty);
      if (n && !r.by) r.by = m;
      r.reserved += n; used[m.id] = (used[m.id] || 0) + n; put(m.from, -n);
      if (r.reserved >= o.qty - 0.005) break;
    }
    plan[o.id] = r;
  });
  outs.forEach((o) => {
    let need = o.qty - plan[o.id].reserved;
    linked[o.id].forEach((m) => {
      if (['draft', 'cancel', 'ready', 'done'].includes(m.state)) return;
      const want = Math.min(Math.max(m.qty - m.has, 0), need); if (srZero(want)) return;
      const done = (list) => list.reduce((t, id) => t + (M[id] && M[id].state === 'done' ? M[id].has : 0), 0);
      const free = m.before.length ? done(m.before) - done(raw.after[m.id] || []) - m.has : cur[m.from] || 0, n = Math.min(want, free, cur[m.from] || 0);
      if (n > 0) { put(m.from, -n); plan[o.id].taken += n; }
      need -= n;
    });
  });
  let free = cur[main] || 0, transit = Object.keys(cur).reduce((t, at) => t + (under(at) ? 0 : cur[at]), 0) - free;
  const left = {}; ins.forEach((m) => { left[m.id] = m.qty; }); let waiting = ins.map((m) => m.id);
  const lines = [], add = (q, more) => lines.push({ q: Math.round(q * 10000) / 10000, out: null, in: null, filled: true, reserved: null, transit: false, removal: '', ...more });
  const take = (o, from, need) => {
    for (const id of from.slice()) {
      if (srZero(left[id])) { waiting = waiting.filter((x) => x !== id); continue; }
      const n = Math.min(need, left[id]); need -= n; add(n, { out: o, in: M[id] }); left[id] -= n;
      if (left[id] <= 0) waiting = waiting.filter((x) => x !== id);
      if (srZero(need)) break;
    }
    return need;
  };
  const later = [];
  outs.forEach((o) => {
    const r = plan[o.id]; let need = o.qty;
    if (r.reserved > 0) { need = Math.max(need - r.reserved, 0); add(r.reserved, { out: o, reserved: r.by, transit: !!(r.by && r.by.before.length) }); }
    if (srZero(need)) return;
    if (r.taken > 0) { need = Math.max(need - r.taken, 0); add(r.taken, { out: o }); }
    if (srZero(need)) return;
    const n = Math.min(need, transit); if (n > 0) { need -= n; transit -= n; add(n, { out: o, transit: true }); }
    if (srZero(need)) return;
    need = take(o, insOf[o.id], need); if (!srZero(need)) later.push([need, o]);
  });
  later.forEach(([n, o]) => { const need = take(o, waiting, n); if (!srZero(need)) add(need, { out: o, filled: false }); });
  if (!srZero(transit)) add(transit, { transit: true });
  if (!srZero(free) || !lines.length) {
    let dated = 0;
    if (raw.expires) {
      const gone = old.reduce((t, s) => t + s.onhand - s.reserved, 0), byDay = {}; if (!srZero(gone)) add(gone, { removal: 'now' });
      let less = outs.reduce((t, o) => t + plan[o.id].taken, 0); fresh.forEach((s) => { byDay[s.removal] = (byDay[s.removal] || 0) + s.onhand - s.reserved; });
      Object.keys(byDay).sort((a, b) => text(a || '9999', b || '9999')).forEach((day) => { const h = Math.min(less, byDay[day]), n = byDay[day] - h; less -= h; if (day && !srZero(n)) { add(n, { removal: day }); dated += n; } });
      free += old.reduce((t, s) => t + s.reserved, 0) - dated;
    }
    if (!(srZero(free) && !srZero(dated))) add(free, {});
  }
  waiting.forEach((id) => { if (!srZero(left[id])) add(left[id], { in: M[id] }); });
  const bare = (l) => !l.out && !l.in && !l.transit && !l.removal && srZero(l.q);
  outs.forEach((o) => { o.linked = linked[o.id]; });
  return lines.length > 1 ? lines.filter((l) => !bare(l)) : lines;
}
// how much there is on each day from three months ago to three months ahead: [day, quantity] where it changes, the first and the last day too
function sfLine(raw, p) {
  const today = raw.now.slice(0, 10), first = sfDay(today, -3), last = sfDay(today, 3), n = sfGap(first, last), t = sfGap(first, today), step = new Array(n + 2).fill(0), code = raw.code;
  const from = (i, q) => { step[Math.max(0, Math.min(i, n + 1))] += q; };
  [...raw.stock, ...raw.minus].filter((s) => s.p === p).forEach((s) => { from(0, s.onhand); if (raw.expires && s.removal && s.removal <= today) from(t, s.reserved - s.onhand); });
  raw.past.filter((m) => m.p === p && m.day >= first).forEach((m) => { const k = (srIn(m.from, code) ? 1 : 0) - (srIn(m.to, code) ? 1 : 0); if (k) { from(0, k * m.n); from(sfGap(first, m.day), -k * m.n); } });
  Object.values(raw.moves).filter((m) => m.p === p && sfOpenMove(m)).forEach((m) => { const k = (srIn(m.final || m.to, code) ? 1 : 0) - (srIn(m.from, code) ? 1 : 0), i = m.date ? sfGap(first, m.date.slice(0, 10)) : 0; if (k && i <= n) from(i, k * m.qty); });
  const at = []; let q = 0;
  for (let i = 0; i <= n; i++) { q += step[i]; if (i === 0 || i === n || !srZero(q - at[at.length - 1][1])) at.push([new Date(Date.parse(first + 'T00:00:00Z') + i * 86400000).toISOString().slice(0, 10), Math.round(q * 10000) / 10000]); }
  return at;
}
function sfFigures(raw, p) {
  const today = raw.now.slice(0, 10), mine = Object.values(raw.moves).filter((m) => m.p === p), open = mine.filter(sfOpenMove), sum = (list, f) => list.reduce((t, x) => t + f(x), 0), code = raw.code;
  const stock = [...raw.stock, ...raw.minus].filter((s) => s.p === p), final = (m) => m.final || m.to, draft = mine.filter((m) => m.state === 'draft' && !m.make);
  const f = { onhand: sum(stock, (s) => s.onhand), inc: sum(open.filter((m) => !srIn(m.from, code) && srIn(final(m), code)), (m) => m.qty), out: sum(open.filter((m) => srIn(m.from, code) && !srIn(final(m), code)), (m) => m.qty),
    remove: raw.expires ? sum(stock.filter((s) => s.removal && s.removal <= today), (s) => s.onhand - s.reserved) : 0, draftIn: sum(draft.filter((m) => sfIn(m, code)), (m) => m.qty), draftOut: sum(draft.filter((m) => sfOut(m, code)), (m) => m.qty) };
  f.free = f.onhand - sum(stock, (s) => s.reserved) - f.remove; f.fore = f.onhand - f.remove + f.inc - f.out;
  f.drafts = raw.drafts.filter((d) => d.p === p); f.pending = f.fore + f.draftIn - f.draftOut + sum(f.drafts, (d) => d.n);
  return f;
}

// ---- pressing the buttons of a transfer ----
async function sfPress(t, act) {              // the transfer's own button Check Availability or Unreserve; waits until its quantities have changed
  const P = window.parent, sheet = SR.sheet.transfer, list = await P.mdyAPI('Worksheet', 'GetWorksheetBtns', { appId: SR.app, worksheetId: sheet, viewId: SR.view.transfer, rowId: t.id });
  const b = (Array.isArray(list) ? list : (list && list.data) || []).find((x) => x.btnId === SR.button[act]);
  if (!b || b.disabled) throw srFail((act === 'reserve' ? 'Goods cannot be reserved for ' : 'Goods cannot be given back by ') + t.name + ' now. Open the transfer to see why.');
  const look = async () => JSON.stringify((await sfMoves([srIs(SR.f.mTransfer, 29, [t.id])])).map((r) => [r.rowid, srN(r[SR.f.mHas]), srKey(r[SR.f.mState])]).sort());
  const before = await look();
  const ran = await P.mdyAPI('Process', 'startProcess', { appId: sheet, triggerId: b.btnId, sources: [t.id], pushUniqueId: P.md.global.Config.pushUniqueId }, { ajaxOptions: { url: P.md.global.Config.WorkFlowUrl + '/process/startProcess', type: 'POST' } });
  if (!ran) throw srFail('The button did not run. Open ' + t.name + ' and try it there.');
  let last = before;
  for (let i = 0; i < 10; i++) { await new Promise((r) => setTimeout(r, 1300)); const now = await look(); if (now !== before && now === last) return true; last = now; }
  return last !== before;
}
async function sfStar(t, urgent) {            // the priority of the transfer, as on its form
  const r = await window.parent.mdyAPI('Worksheet', 'UpdateWorksheetRow', { appId: SR.app, worksheetId: SR.sheet.transfer, viewId: SR.view.transfer, rowId: t.id, newOldControl: [{ controlId: SR.f.tUrgent, type: 11, value: JSON.stringify([urgent ? SR.key.urgent : SR.key.normal]) }] });
  if (!r || r.resultCode !== 1) throw srFail('The priority of ' + t.name + ' could not be changed.');
}

// ---- the lines as they are shown ----
function sfKind(l) { return l.in ? 'in' : l.transit ? (l.out ? 'transit' : 'freeTransit') : l.removal === 'now' ? 'expired' : l.removal ? 'remove' : !l.filled ? 'none' : l.out ? 'hand' : 'free'; }
function sfDoc(raw, m) { return m.make || raw.docs[m.transfer.name] || raw.docs['buy ' + m.origin] || { kind: 'transfer', id: m.transfer.id, name: m.transfer.name || m.origin || 'Stock operation' }; }
// lines of one transfer with the same source are one line; lines with the same source that follow each other stand together in one cell
function sfCells(raw, lines, free) {
  const shown = [];
  lines.forEach((l) => {
    const kind = sfKind(l), day = (m) => (m.transfer.id || m.id) + m.date.slice(0, 10), key = [kind, l.in ? day(l.in) : '', l.out ? day(l.out) : l.removal, l.reserved ? 1 : 0].join('|'), had = shown.find((s) => s.key === key);
    if (had) { had.q += l.q; had.outs.push(l.out); return; }
    shown.push({ key, kind, q: l.q, in: l.in, out: l.out, outs: [l.out], reserved: !!l.reserved, removal: l.removal, late: !!(l.in && l.out && l.out.date < l.in.date) });
  });
  const openHand = shown.filter((s) => s.kind === 'hand' && !s.reserved).reduce((t, s) => t + s.q, 0), seen = new Set(), cells = [];
  shown.forEach((s) => {
    s.act = '';
    if (s.out) {
      s.doc = sfDoc(raw, s.out); const known = seen.has(s.doc.id); seen.add(s.doc.id);
      if (s.out.transfer.id && s.kind !== 'transit' && (s.kind === 'hand' || (free > 0.004 && !known))) s.act = s.reserved ? 'unreserve' : s.kind !== 'none' || openHand > 0.004 ? 'reserve' : '';
      s.part = s.act === 'reserve' && s.kind !== 'hand' && openHand > 0.004 ? Math.min(openHand, s.q) : 0;
      const from = s.outs.flatMap((o) => o.linked || [o]).filter((m) => m.transfer.id && (s.act === 'reserve' ? ['waiting', 'confirmed', 'partial'].includes(m.state) : !['draft', 'cancel', 'done'].includes(m.state) && m.has > 0));
      s.transfers = [...new Map(from.map((m) => [m.transfer.id, m.transfer])).values()]; if (!s.transfers.length) s.act = '';
    }
    const doc = s.in ? sfDoc(raw, s.in) : null, cell = s.kind === 'in' ? 'in' + (doc.id || s.in.id) + s.in.date.slice(0, 10) : ['hand', 'none'].includes(s.kind) ? s.kind : '', last = cells[cells.length - 1];
    if (last && cell && last.cell === cell) { last.lines.push(s); last.q += s.q; } else cells.push({ cell, kind: s.kind, in: s.in, doc, lines: [s], q: s.q });
  });
  return cells;
}
function sfAt(at, day) { let q = at[0][1]; for (const p of at) { if (p[0] > day) break; q = p[1]; } return q; }
function sfMany(n, word) { return srCount(n) + ' ' + word + (n === 1 ? '' : 's'); }
// the answer first, in one sentence
function sfVerdict(raw, lines, at, unit) {
  const today = raw.now.slice(0, 10), none = lines.filter((l) => !l.filled), late = lines.filter((l) => l.in && l.out && l.out.date < l.in.date);
  const of = (list) => new Map(list.map((l) => [l.out.transfer.id || l.out.id, l.out])), who = (list) => { const d = [...of(list).values()]; return d.length === 1 ? sfDoc(raw, d[0]).name || '1 planned operation' : d.length + ' planned operations'; };
  const wait = late.length ? who(late) + (of(late).size === 1 ? ' waits' : ' wait') + ' for goods that arrive after the delivery date' : '';
  if (none.length) {
    const day = none.map((l) => l.out.date.slice(0, 10)).sort()[0];
    return ['bad', srNum(none.reduce((t, l) => t + l.q, 0)) + ' ' + unit + ' missing for ' + who(none) + ', needed ' + (of(none).size > 1 ? 'from ' : day < today ? 'since ' : day === today ? '' : 'on ') + (day === today ? 'today' : srDay(day)) + (wait ? '. ' + wait : '')];
  }
  if (late.length) return ['late', wait];
  if (lines.some((l) => l.out)) return ['good', 'Enough for everything that is planned'];
  return ['', 'Nothing is planned to go out'];
}
function sfHouses(data, ids) {                // the warehouses where the products lie or move, the busiest first
  const mine = new Set(ids);
  return data.houses.map((h) => ({ ...h, onhand: data.stock.reduce((t, s) => t + (mine.has(s.p) && srIn(s.at, h.code) ? s.onhand : 0), 0), busy: data.moves.filter((m) => mine.has(m.p) && srIn(m.from, h.code) !== srIn(m.to, h.code)).length }))
    .filter((h) => !srZero(h.onhand) || h.busy).sort((a, b) => b.busy - a.busy || b.onhand - a.onhand);
}

// ---- the line over time ----
const SF_COLORS = ['#1677FF', '#D4380D', '#08979C', '#722ED1', '#D48806', '#C41D7F'];
function sfTicks(lo, hi) {
  const span = hi - lo || 1, p = Math.pow(10, Math.floor(Math.log10(span / 4))), s = [1, 2, 5, 10].map((k) => k * p).find((k) => k >= span / 4 - 1e-9), a = [];
  for (let v = Math.floor(lo / s + 1e-9) * s; ; v += s) { a.push(+v.toFixed(6)); if (v >= hi - 1e-9 && a.length > 1) break; }
  return a;
}
function SfGraph({ lines, today, width, height, unit, events }) {
  const [on, setOn] = useState(''), first = lines[0].at[0][0], last = lines[0].at[lines[0].at.length - 1][0], n = sfGap(first, last), all = lines.flatMap((l) => l.at.map((p) => p[1]));
  const ticks = sfTicks(Math.min(0, ...all), Math.max(0, ...all)), lo = ticks[0], hi = ticks[ticks.length - 1], L = 12 + 6.4 * Math.max(...ticks.map((v) => srNum(v).length)), R = 10, T = 18, B = 20, w = Math.max(60, width - L - R), h = height - T - B;
  const x = (day) => L + (w * sfGap(first, day)) / n, y = (q) => T + (h * (hi - q)) / (hi - lo), one = lines.length === 1, end = one ? sfAt(lines[0].at, last) : 0;
  const path = (at) => at.map((p, i) => (i ? 'H' + x(p[0]).toFixed(1) + 'V' : 'M' + x(p[0]).toFixed(1) + ',') + y(p[1]).toFixed(1)).join('');
  const months = []; for (let d = sfDay(first.slice(0, 8) + '01', 1); d <= last; d = sfDay(d, 1)) months.push(d);
  const word = (d) => ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][+d.slice(5, 7) - 1] + (d.slice(5, 7) === '01' ? ' ' + d.slice(0, 4) : '');
  const move = (e) => { const b = e.currentTarget.getBoundingClientRect(), px = (e.touches ? e.touches[0].clientX : e.clientX) - b.left, i = Math.max(0, Math.min(n, Math.round(((px - L) / w) * n))); setOn(new Date(Date.parse(first + 'T00:00:00Z') + i * 86400000).toISOString().slice(0, 10)); };
  const what = on && events ? events[on] || [] : [], left = on ? Math.min(Math.max(x(on) + 10, 0), Math.max(0, width - 196)) : 0;
  return (
    <div className="relative select-none" style={{ height }}>
      <svg width={width} height={height} role="img" aria-label={'Forecasted quantity from ' + srDay(first) + ' to ' + srDay(last)} onMouseMove={move} onMouseLeave={() => setOn('')} onTouchStart={move} onTouchMove={move} style={{ display: 'block' }}>
        <defs><clipPath id="sfAbove"><rect x="0" y="0" width={width} height={Math.max(0, y(0))} /></clipPath><clipPath id="sfBelow"><rect x="0" y={y(0)} width={width} height={Math.max(0, height - y(0))} /></clipPath></defs>
        {ticks.map((v) => <g key={v}><line x1={L} x2={L + w} y1={y(v)} y2={y(v)} stroke={v === 0 ? '#94A3B8' : '#E8EDF3'} /><text x={L - 6} y={y(v) + 3.5} textAnchor="end" fontSize="11" fill="#64748B">{srNum(v)}</text></g>)}
        {months.map((d) => <text key={d} x={x(d)} y={height - 5} textAnchor={x(d) > L + w - 24 ? 'end' : 'middle'} fontSize="11" fill="#64748B">{word(d)}</text>)}
        {months.map((d) => <line key={d + 't'} x1={x(d)} x2={x(d)} y1={T + h} y2={T + h + 4} stroke="#CBD5E1" />)}
        <line x1={x(today)} x2={x(today)} y1={T - 4} y2={T + h} stroke="#64748B" strokeDasharray="3 3" /><text x={x(today)} y={T - 7} textAnchor="middle" fontSize="11" fill="#475569">Today</text>
        {one && [['sfAbove', SF_COLORS[0], 0.08], ['sfBelow', '#DC2626', 0.1]].map((a) => <path key={a[0]} clipPath={'url(#' + a[0] + ')'} d={path(lines[0].at) + 'V' + y(0).toFixed(1) + 'H' + x(first).toFixed(1) + 'Z'} fill={a[1]} fillOpacity={a[2]} />)}
        {lines.map((l, i) => <path key={l.name} d={path(l.at)} fill="none" stroke={SF_COLORS[i]} strokeWidth="2" strokeLinejoin="round" />)}
        {one && <text x={L + w} y={y(end) + (y(end) < T + 14 ? 15 : -7)} textAnchor="end" fontSize="12" fontWeight="600" fill={end < -0.004 ? '#DC2626' : '#1E293B'}>{srNum(end)}</text>}
        {on && <line x1={x(on)} x2={x(on)} y1={T} y2={T + h} stroke="#1E293B" strokeWidth="1" />}
        {on && lines.map((l, i) => <circle key={l.name} cx={x(on)} cy={y(sfAt(l.at, on))} r="4" fill={SF_COLORS[i]} stroke="#fff" strokeWidth="2" />)}
      </svg>
      {on && (
        <div className="absolute z-10 pointer-events-none bg-white border border-slate-200 rounded shadow-md px-2.5 py-1.5 text-xs" style={{ left: x(on) > width - 206 ? Math.max(0, x(on) - 196) : left, top: T, width: 186 }}>
          <div className="text-slate-500">{srDay(on) + (on === today ? ', today' : '')}</div>
          {lines.map((l, i) => <div key={l.name} className="flex items-center gap-1.5">{!one && <span className="w-2 h-2 rounded-sm shrink-0" style={{ background: SF_COLORS[i] }}></span>}{!one && <span className="truncate flex-1">{l.name}</span>}<b className={'tabular-nums ' + (sfAt(l.at, on) < -0.004 ? 'text-red-600' : '')}>{srNum(sfAt(l.at, on)) + (one ? ' ' + unit : '')}</b></div>)}
          {what.slice(0, 4).map((e, i) => <div key={i} className="flex gap-2 text-slate-600"><span className="truncate flex-1">{e[0]}</span><span className="tabular-nums">{(e[1] > 0 ? '+' : '−') + srNum(Math.abs(e[1]))}</span></div>)}
          {what.length > 4 && <div className="text-slate-400">{what.length - 4} more</div>}
        </div>)}
      {!one && <div className="absolute right-2 top-0 flex gap-3 text-xs text-slate-600">{lines.map((l, i) => <span key={l.name} className="flex items-center gap-1 max-w-[150px]"><span className="w-2 h-2 rounded-sm shrink-0" style={{ background: SF_COLORS[i] }}></span><span className="truncate" title={l.name}>{l.name}</span></span>)}</div>}
    </div>);
}

// ---- the table of supply and demand ----
function SfLink({ doc, small }) { return doc.id ? <button onClick={() => srOpen(doc.kind, doc.id)} className={(small ? 'text-slate-500' : 'font-medium text-slate-900') + ' hover:text-[#1677FF] hover:underline text-left break-words'}>{doc.name}</button> : <span className={small ? 'text-slate-500' : 'font-medium'}>{doc.name}</span>; }
function SfFrom({ cell, unit, now }) {
  const c = cell, n = srNum(c.q) + ' ' + unit;
  if (c.kind === 'in') return <span><SfLink doc={c.doc} />{c.doc.id !== c.in.transfer.id && c.in.transfer.id ? <span className="text-slate-400"> · <SfLink doc={{ kind: 'transfer', ...c.in.transfer }} small /></span> : null}: {n} expected on <span className={c.in.date < now ? 'text-red-600' : ''} title={c.in.date < now ? 'This date is past' : ''}>{srDay(c.in.date)}</span></span>;
  if (c.kind === 'none') return <span className="text-slate-400">Not Available</span>;
  return <span className={c.kind === 'expired' ? 'text-amber-700' : ''}>{c.kind === 'hand' ? 'Stock To Reserve: ' + n : { transit: 'Stock In Transit', freeTransit: 'Free Stock in Transit', expired: 'Expired Stock' }[c.kind] || 'Free Stock'}</span>;
}
function SfUsed({ s, star, tight }) {
  if (s.removal) return <span className={s.removal === 'now' ? 'text-amber-700' : 'text-slate-500'}>{s.removal === 'now' ? 'To remove now' : 'To remove on ' + srDay(s.removal)}</span>;
  if (!s.out) return null;
  const t = s.out.transfer;
  return (
    <span className="flex items-start gap-1.5 min-w-0">
      {t.id && !s.out.make && <button onClick={() => star(t, !s.out.urgent)} title={s.out.urgent ? 'Urgent. Press to make it normal' : 'Press to make this transfer urgent'} aria-label={(s.out.urgent ? 'Urgent: ' : 'Not urgent: ') + t.name} className={'leading-[18px] ' + (s.out.urgent ? 'text-amber-500' : 'text-slate-300 hover:text-amber-500')}>{s.out.urgent ? '★' : '☆'}</button>}
      <span className="min-w-0"><SfLink doc={s.doc} />{s.out.partner && s.doc.kind !== 'make' && !tight ? <span className="text-slate-600"> · {s.out.partner}</span> : null}{s.doc.id !== t.id && t.id ? <span className="text-slate-400"> · <SfLink doc={{ kind: 'transfer', ...t }} small /></span> : null}</span>
    </span>);
}
function SfAct({ s, unit, state, go, narrow }) {
  if (!s.act) return null;
  const names = s.transfers.map((t) => t.name).join(', '), look = 'h-7 px-2.5 rounded border whitespace-nowrap ';
  if (state.doing === s.key) return <span className="text-slate-500 whitespace-nowrap">{s.act === 'reserve' ? 'Reserving…' : 'Giving back…'}</span>;
  if (state.ask === s.key) return <span className={'inline-flex items-center gap-1.5 ' + (narrow ? 'flex-wrap justify-end' : '')}><span className={'text-slate-600 ' + (narrow ? '' : 'whitespace-nowrap')}>Give back all of {names}?</span><button onClick={() => go(s)} className={look + 'border-[#1677FF] bg-[#1677FF] text-white'}>Unreserve</button><button onClick={() => state.setAsk('')} className={look + 'border-slate-300 text-slate-600'}>Back</button></span>;
  if (s.act === 'unreserve') return <button disabled={!!state.doing} onClick={() => state.setAsk(s.key)} title={'Gives back the goods reserved for the whole transfer ' + names} className="px-1 text-slate-500 hover:text-[#1677FF] hover:underline disabled:opacity-50">Unreserve</button>;
  return <button disabled={!!state.doing} onClick={() => go(s)} title={'Reserves what the whole transfer ' + names + ' needs, as far as it is there'} className={look + 'border-slate-300 text-slate-700 hover:border-[#1677FF] hover:text-[#1677FF] disabled:opacity-50'}>{'Reserve' + (s.part ? ' (' + srNum(s.part) + ' ' + unit + ')' : '')}</button>;
}
function sfFoot(f, unit) {                    // the lines under the table: what is forecasted, and what drafts would change
  const sum = (what) => f.drafts.filter((d) => d.what === what), n = (list) => list.reduce((t, d) => t + d.n, 0), docs = (list) => [...new Map(list.filter((d) => d.doc && d.doc.id).map((d) => [d.doc.id, d.doc])).values()].sort((a, b) => a.name.localeCompare(b.name));
  const rows = [['Forecasted Inventory', f.fore, [], true]];
  if (!srZero(f.draftIn)) rows.push(['Incoming Draft Transfer', f.draftIn, []]);
  if (!srZero(f.draftOut)) rows.push(['Outgoing Draft Transfer', -f.draftOut, []]);
  [['quotes', 'Quotations'], ['rfqs', 'Requests for quotation'], ['makes', 'Production of Draft MO'], ['parts', 'Component of Draft MO']].forEach(([k, name]) => { const list = sum(k); if (!srZero(n(list))) rows.push([name, n(list), docs(list)]); });
  rows.push(['Forecasted with Pending', f.pending, [], true]);
  return rows.map((r) => ({ name: r[0], n: r[1], docs: r[2], strong: r[3], text: srNum(r[1]) + ' ' + unit }));
}
function SfDocs({ docs }) {
  const [all, setAll] = useState(false), list = all ? docs : docs.slice(0, 4);
  return <span className="text-slate-500">{list.map((d, i) => <span key={d.id}>{i ? ' · ' : ' '}<SfLink doc={d} small /></span>)}{docs.length > 4 && !all && <button onClick={() => setAll(true)} className="ml-1 text-[#1677FF]">and {docs.length - 4} more</button>}</span>;
}
function SfTable({ raw, parts, narrow, tight, state, go, star }) {
  const many = parts.length > 1, [shut, setShut] = useState({}), late = (s) => !!s.out && s.out.date < raw.now, tone = (s) => (s.kind === 'none' ? 'text-red-600 font-medium' : s.kind === 'expired' ? 'text-amber-700' : 'text-slate-800');
  const head = (p) => <button onClick={() => setShut({ ...shut, [p.id]: !shut[p.id] })} className="flex items-center gap-1.5 font-semibold text-slate-800 text-left"><LucideIcon name={shut[p.id] ? 'ChevronRight' : 'ChevronDown'} size="14" />{p.name}<span className={'font-normal tabular-nums ' + (p.f.fore < -0.004 ? 'text-red-600' : 'text-slate-500')}>{srNum(p.f.fore)} {p.unit}</span></button>;
  const foot = (r) => (r.strong ? (r.n > 0.004 ? 'text-green-700' : 'text-red-600') : 'text-slate-700');
  if (narrow) return (
    <div className="border-t border-slate-200">{parts.map((p) => (
      <div key={p.id}>{many && <div className="px-3 py-2 bg-slate-100">{head(p)}</div>}
        {!shut[p.id] && p.cells.map((c) => (
          <div key={c.lines[0].key} className="border-b border-slate-200">
            {c.lines[0].out && <div className="px-3 py-1.5 bg-slate-50 text-slate-600"><SfFrom cell={c} unit={p.unit} now={raw.now} /></div>}
            {c.lines.map((s) => (
              <div key={s.key} className={'px-3 py-2 ' + (s.late ? 'bg-amber-50' : '')}>
                <div className="flex gap-3 justify-between"><span className="min-w-0">{s.out ? <SfUsed s={s} star={star} /> : <span><SfFrom cell={c} unit={p.unit} now={raw.now} /> <SfUsed s={s} star={star} /></span>}</span><span className={'shrink-0 tabular-nums ' + tone(s)}>{srNum(s.q)} {p.unit}</span></div>
                {s.out && <div className="mt-1 flex items-center justify-between gap-3 min-h-[24px]"><span className={'text-xs ' + (late(s) ? 'text-red-600' : 'text-slate-500')}>{srDay(s.out.date)}{s.late ? ', before the goods arrive' : ''}</span><SfAct s={s} unit={p.unit} state={state} go={go} narrow /></div>}
              </div>))}
          </div>))}
        {!shut[p.id] && sfFoot(p.f, p.unit).map((r) => <div key={r.name} className={'px-3 py-2 border-b border-slate-100 flex justify-between gap-3 ' + (r.strong ? 'font-semibold bg-slate-50' : '')}><span className="min-w-0">{r.name}{r.docs.length > 0 && <SfDocs docs={r.docs} />}</span><span className={'shrink-0 tabular-nums ' + foot(r)}>{r.text}</span></div>)}
      </div>))}</div>);
  return (
    <table className="w-full table-fixed border-separate border-spacing-0 border-t border-slate-200">
      <colgroup><col style={{ width: tight ? '29%' : '32%' }} /><col style={{ width: 100 }} /><col /><col style={{ width: state.ask ? (tight ? 210 : 370) : tight ? 122 : 150 }} /><col style={{ width: 112 }} /></colgroup>
      <thead><tr>{['Available', '>Outgoing', 'Used by', '', 'Delivery Date'].map((h, i) => <th key={i} className={'sticky top-0 z-10 bg-slate-50 border-b border-slate-200 px-3 py-2 font-medium text-slate-500 whitespace-nowrap ' + (h[0] === '>' ? 'text-right' : 'text-left')}>{h.replace('>', '')}</th>)}</tr></thead>
      {parts.map((p) => (
        <tbody key={p.id}>
          {many && <tr><td colSpan="5" className="px-3 py-2 bg-slate-100 border-b border-slate-200">{head(p)}</td></tr>}
          {!shut[p.id] && p.cells.map((c) => c.lines.map((s, k) => (
            <tr key={s.key} className={s.late ? 'bg-amber-50' : ''}>
              {k === 0 && <td rowSpan={c.lines.length} className={'px-3 py-2 align-top border-b border-r border-slate-100 ' + (c.lines.length > 1 ? 'bg-white' : '')}><SfFrom cell={c} unit={p.unit} now={raw.now} /></td>}
              <td className={'px-3 py-2 align-top text-right tabular-nums whitespace-nowrap border-b border-slate-100 ' + tone(s)}>{srNum(s.q)} {p.unit}</td>
              <td className="px-3 py-2 align-top border-b border-slate-100"><SfUsed s={s} star={star} tight={tight} /></td>
              <td className="px-2 py-1 text-right border-b border-slate-100"><SfAct s={s} unit={p.unit} state={state} go={go} narrow={tight} /></td>
              <td className={'px-3 py-2 align-top whitespace-nowrap border-b border-slate-100 ' + (late(s) ? 'text-red-600' : 'text-slate-700')} title={late(s) ? 'This date is past' : s.late ? 'The goods arrive after this date' : ''}>{s.out ? srDay(s.out.date) : ''}</td>
            </tr>)))}
          {!shut[p.id] && sfFoot(p.f, p.unit).map((r) => <tr key={r.name} className={r.strong ? 'font-semibold bg-slate-50' : ''}><td className="px-3 py-2 border-b border-slate-100">{r.name}</td><td className={'px-3 py-2 text-right tabular-nums whitespace-nowrap border-b border-slate-100 ' + foot(r)}>{r.text}</td><td colSpan="3" className="px-3 py-2 border-b border-slate-100 font-normal">{r.docs.length > 0 && <SfDocs docs={r.docs} />}</td></tr>)}
        </tbody>))}
    </table>);
}

// one product, or all variants of one, in one warehouse at a time: the sum, the answer, the line, the table
function SfView({ data, ids, start, narrow, changed }) {
  const goods = useMemo(() => data.products.filter((p) => ids.includes(p.id)), [data]), houses = useMemo(() => sfHouses(data, ids), [data]), [code, setCode] = useState(start || ''), here = data.houses.find((h) => h.code === code) || houses[0] || data.houses[0];
  const [raw, setRaw] = useState(null), [error, setError] = useState(''), [doing, setDoing] = useState(''), [ask, setAsk] = useState(''), [said, setSaid] = useState(''), [width, setWidth] = useState(0), no = useRef(0), box = useRef(null), fresh = useRef(0);
  async function load() {
    const k = ++no.current; setError('');
    try { const r = await sfRead(data, ids, here); if (k === no.current) setRaw(r); } catch (e) { if (k === no.current) setError(srWords(e)); }
  }
  useEffect(() => { setRaw(null); setSaid(''); setAsk(''); load(); }, [here.code]);
  useEffect(() => { if (raw && Date.now() - fresh.current > 20000) load(); }, [data.no]);          // the list was read again: read this product again too, without clearing the page
  useEffect(() => {
    const fit = () => { if (box.current) setWidth(box.current.clientWidth); }; fit();
    const eye = new ResizeObserver(fit); if (box.current) eye.observe(box.current); return () => eye.disconnect();
  }, []);
  async function go(s) {
    setAsk(''); setDoing(s.key); setSaid('');
    try {
      let moved = false; for (const t of s.transfers) moved = (await sfPress(t, s.act)) || moved;
      if (!moved) setSaid((s.act === 'reserve' ? 'Nothing more could be reserved for ' : 'Nothing was given back by ') + s.transfers.map((t) => t.name).join(', ') + '.');
      await load(); fresh.current = Date.now(); if (changed) changed();
    } catch (e) { setSaid(srWords(e)); }
    setDoing('');
  }
  async function star(t, urgent) {
    setSaid('');
    try { await sfStar(t, urgent); setRaw((r) => ({ ...r, moves: Object.fromEntries(Object.entries(r.moves).map(([id, m]) => [id, m.transfer.id === t.id ? { ...m, urgent } : m])) })); } catch (e) { setSaid(srWords(e)); }
  }
  const all = useMemo(() => (raw ? goods.map((g) => { const f = sfFigures(raw, g.id), lines = sfPairs(raw, g.id); return { id: g.id, name: g.name, unit: g.unit, f, lines, at: sfLine(raw, g.id), cells: sfCells(raw, lines, f.free) }; }) : []), [raw]);
  const quiet = (p) => p.lines.every((l) => srZero(l.q)) && srZero(p.f.fore) && srZero(p.f.pending), parts = all.length > 1 ? all.filter((p) => !quiet(p)) : all, shown = parts.length ? parts : all.slice(0, 1), unit = goods.length ? goods[0].unit : '';
  const total = useMemo(() => { const t = { onhand: 0, remove: 0, inc: 0, out: 0, fore: 0 }; all.forEach((p) => Object.keys(t).forEach((k) => { t[k] += p.f[k]; })); return t; }, [all]);
  // several variants: a line for each, or one line for all together when there are more than six
  const lines = useMemo(() => {
    if (!all.length) return [];
    if (shown.length <= 6) return shown.map((p) => { const t = (goods.find((g) => g.id === p.id) || {}).title || ''; return { name: shown.length > 1 && t && p.name.startsWith(t + ' (') && p.name.endsWith(')') ? p.name.slice(t.length + 2, -1) : p.name, at: p.at }; });      // of a variant only what makes it different
    const days = [...new Set(all.flatMap((p) => p.at.map((x) => x[0])))].sort(); return [{ name: 'All variants', at: days.map((d) => [d, all.reduce((t, p) => t + sfAt(p.at, d), 0)]) }];
  }, [all]);
  const events = useMemo(() => {
    const by = {}; if (!raw) return by; const now = raw.now.slice(0, 10);
    Object.values(raw.moves).filter(sfOpenMove).forEach((m) => { const k = (srIn(m.final || m.to, raw.code) ? 1 : 0) - (srIn(m.from, raw.code) ? 1 : 0); if (k && ids.includes(m.p) && m.date >= now) { const d = m.date.slice(0, 10), name = sfDoc(raw, m).name, had = (by[d] = by[d] || []).find((e) => e[0] === name && e[1] * k > 0); if (had) had[1] += k * m.qty; else by[d].push([name, k * m.qty]); } });
    return by;
  }, [raw]);
  const verdict = raw && all.length ? (shown.length === 1 ? sfVerdict(raw, shown[0].lines, shown[0].at, unit) : (() => { const bad = shown.filter((p) => p.lines.some((l) => !l.filled)); return bad.length ? ['bad', sfMany(bad.length, 'variant') + (bad.length === 1 ? ' runs' : ' run') + ' short'] : ['good', 'Enough for everything that is planned']; })()) : null;
  const sums = [['', 'On Hand', total.onhand], ...(raw && raw.expires ? [['−', 'To Remove', total.remove]] : []), ['+', 'Incoming', total.inc], ['−', 'Outgoing', total.out], ['=', 'Forecasted', total.fore]];
  const chips = houses.some((h) => h.code === here.code) ? houses : [here, ...houses];
  return (
    <div ref={box} className="flex flex-col">
      <div className={'flex items-center gap-1.5 pt-3 pb-1 overflow-x-auto ' + (narrow ? 'px-3' : 'px-4 flex-wrap')} style={{ scrollbarWidth: 'none' }}>
        {chips.map((h) => <button key={h.code} onClick={() => setCode(h.code)} title={h.name + ' (' + h.code + ')'} className={'h-8 px-2.5 rounded border whitespace-nowrap ' + (h.code === here.code ? 'border-[#1677FF] bg-[#E8F3FF] text-[#1677FF]' : 'border-slate-200 text-slate-600 hover:border-slate-400')}>{h.name} <b className="font-semibold tabular-nums">{srNum(h.onhand || 0)}</b></button>)}
      </div>
      {error && <div className="mx-4 my-2 px-3 py-2 rounded bg-red-50 text-red-700">{error} <button onClick={load} className="underline ml-2">Try again</button></div>}
      {!raw && !error && <div className="p-4 space-y-2"><div className="h-9 rounded bg-slate-100 animate-pulse"></div><div className="h-40 rounded bg-slate-100 animate-pulse"></div><div className="h-24 rounded bg-slate-100 animate-pulse"></div></div>}
      {raw && all.length > 0 && (
        <div>
          <div className={'py-2 flex items-end ' + (narrow ? 'px-3 gap-1 justify-between' : 'px-4 gap-4')}>
            {sums.map((s) => [s[0] && <span key={s[1] + 's'} className={'text-slate-400 ' + (narrow ? 'text-sm pb-px' : 'text-lg leading-6')}>{s[0]}</span>, <div key={s[1]}><div className={'text-slate-500 ' + (narrow ? 'text-[11px] ' : 'text-xs ') + (sums.length < 5 ? 'whitespace-nowrap' : '')}>{s[1]}</div><div className={'font-semibold tabular-nums ' + (narrow ? 'text-base ' : 'text-lg leading-6 ') + (s[2] < -0.004 ? 'text-red-600' : 'text-slate-900')}>{srNum(s[2])}{s[0] === '=' && !narrow ? <span className="ml-1 text-[13px] font-normal text-slate-500">{unit}</span> : null}</div></div>])}
          </div>
          <div className={'pb-1 flex items-start gap-1.5 ' + (narrow ? 'px-3 ' : 'px-4 ') + ({ bad: 'text-red-600 font-medium', late: 'text-amber-700 font-medium', good: 'text-green-700' }[verdict[0]] || 'text-slate-500')}>{verdict[0] && <span className="shrink-0 pt-0.5"><LucideIcon name={verdict[0] === 'good' ? 'CircleCheck' : verdict[0] === 'late' ? 'Clock' : 'TriangleAlert'} size="15" /></span>}<span>{verdict[1]}</span></div>
          {width > 0 && <div className={narrow ? 'px-1' : 'px-3'}><SfGraph lines={lines} today={raw.now.slice(0, 10)} width={width - (narrow ? 8 : 24)} height={narrow ? 170 : width > 900 ? 230 : 190} unit={unit} events={goods.length === 1 ? events : null} /></div>}
          {said && <div className="mx-4 my-2 px-3 py-2 rounded bg-amber-50 text-amber-800 flex justify-between gap-3"><span>{said}</span><button onClick={() => setSaid('')} aria-label="Close"><LucideIcon name="X" size="15" /></button></div>}
          <div className="mt-2"><SfTable raw={raw} parts={shown} narrow={narrow} tight={width > 0 && width < 760} state={{ doing, ask, setAsk }} go={go} star={star} /></div>
          {all.length > shown.length && <div className="px-4 py-2 text-xs text-slate-500">{sfMany(all.length - shown.length, 'more variant')} without stock and without planned transfers here.</div>}
        </div>)}
    </div>);
}

// ---- the page Forecast: choose a product, or start with the ones that run short ----
function sfStart() { const q = new URLSearchParams(window.parent.location.search); return { product: q.get('product') || '', house: q.get('warehouse') || '' }; }
function sfChoice(data, id) {                 // the id of a variant or of a product
  const one = data.products.find((p) => p.id === id); if (one) return { key: one.id, ids: [one.id], name: one.name, kind: 'variant', id: one.id, kit: !!data.kits[one.id] };
  const kin = data.products.filter((p) => p.product === id && p.active); return kin.length ? { key: id, ids: kin.map((p) => p.id), name: kin[0].title, kind: 'product', id, note: 'All ' + kin.length + ' variants', kit: kin.every((p) => data.kits[p.id]) } : null;
}
function SfFind({ data, onPick, narrow }) {
  const [text, setText] = useState(''), [open, setOpen] = useState(false), [mark, setMark] = useState(-1), box = srOutside(open, setOpen);
  const list = useMemo(() => {
    const words = text.trim().toLowerCase().split(/\s+/).filter(Boolean), out = [], seen = {}, kin = {}; data.products.forEach((p) => { if (p.active) kin[p.product] = (kin[p.product] || 0) + 1; });
    data.products.filter((p) => p.active && words.every((w) => p.look.includes(w))).slice(0, 60).forEach((p) => { if (kin[p.product] > 1 && !seen[p.product]) { seen[p.product] = true; out.push([p.product, p.title, 'All ' + kin[p.product] + ' variants']); } out.push([p.id, p.name, '']); });
    return out.slice(0, 60);
  }, [data, text]);
  const take = (o) => { onPick(o[0]); setOpen(false); setText(''); setMark(-1); };
  const press = (e) => {                    // arrows and Enter; a scanner types a barcode and sends Enter: the one variant that has it
    if (e.key === 'Escape') { setOpen(false); return; }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); setOpen(true); setMark(Math.max(0, Math.min(list.length - 1, mark + (e.key === 'ArrowDown' ? 1 : -1)))); return; }
    if (e.key !== 'Enter' || !list.length || (mark < 0 && !text.trim())) return;
    const one = list.filter((o) => !o[2]); take(mark >= 0 && list[mark] ? list[mark] : one.length === 1 ? one[0] : list[0]);
  };
  return (
    <div ref={box} className={'relative ' + (narrow ? 'flex-1 min-w-0' : 'w-80')}>
      <input value={text} onFocus={() => setOpen(true)} onChange={(e) => { setText(e.target.value); setOpen(true); setMark(-1); }} onKeyDown={press} placeholder="Search product, reference or barcode" aria-label="Search a product" className="w-full h-8 pl-3 pr-7 rounded border border-slate-300 outline-none focus:border-[#1677FF]" />
      {text && <button onClick={() => setText('')} aria-label="Clear the search" className="absolute right-1.5 top-1.5 p-0.5 text-slate-400 hover:text-slate-700"><LucideIcon name="X" size="15" /></button>}
      {open && <div className="absolute left-0 top-9 z-40 w-full min-w-[300px] max-h-80 overflow-y-auto py-1 bg-white border border-slate-200 rounded shadow-lg">
        {list.map((o, i) => <button key={o[0]} ref={(x) => { if (x && i === mark) x.scrollIntoView({ block: 'nearest' }); }} onClick={() => take(o)} className={'w-full text-left px-3 py-1.5 flex gap-2 hover:bg-[#F2F8FF]' + (i === mark ? ' bg-[#E6F4FF]' : '')}><span className="flex-1 min-w-0 break-words">{o[1]}</span><span className="text-xs text-slate-400 whitespace-nowrap">{o[2]}</span></button>)}
        {!list.length && <div className="px-3 py-2 text-slate-400">No product found</div>}</div>}
    </div>);
}
function SfScreen({ mobile }) {
  const box = useRef(null), [width, setWidth] = useState(mobile ? 390 : 1280), [data, setData] = useState(null), [busy, setBusy] = useState(true), [error, setError] = useState(''), [pick, setPick] = useState(null), [wrong, setWrong] = useState(false), start = useMemo(sfStart, []), narrow = width < 760;
  async function load() { setBusy(true); setError(''); try { const d = await srLoad(); setData(d); } catch (e) { setError(srWords(e)); } setBusy(false); }
  useEffect(() => { load(); }, []);
  srFit(box, setWidth);
  const house = (d, v) => (d.houses.find((h) => h.code === v || h.id === v) || {}).code || '';
  useEffect(() => { if (data && start.product && !pick && !wrong) { const c = sfChoice(data, start.product); if (c) setPick({ ...c, house: house(data, start.house) }); else setWrong(true); } }, [data]);
  const short = useMemo(() => (data ? data.houses.flatMap((h) => srRows(data, { house: h.code, place: '' }).filter((r) => r.active && !r.kit && r.fore < -0.004).map((r) => ({ ...r, house: h }))).sort((a, b) => a.fore - b.fore) : []), [data]);
  const choose = (id, code) => { const c = sfChoice(data, id); if (c) { setPick({ ...c, house: code || '' }); setWrong(false); } };
  return (
    <div ref={box} className="h-screen min-h-[420px] relative flex flex-col bg-white text-slate-800 text-[13px] overflow-hidden">
      <div className="shrink-0 flex items-center gap-2 px-3 pt-2.5 pb-2 border-b border-slate-200">
        {pick && <button onClick={() => setPick(null)} title="Back to the products that run short" aria-label="Back to the products that run short" className="h-8 w-8 flex items-center justify-center rounded hover:bg-slate-100 text-slate-500"><LucideIcon name="ArrowLeft" size="16" /></button>}
        {data && <SfFind data={data} onPick={(id) => choose(id, pick ? pick.house : '')} narrow={narrow} />}
        <button onClick={load} disabled={busy} title="Read the figures again" className="ml-auto h-8 px-2 rounded text-slate-500 hover:bg-slate-100 whitespace-nowrap tabular-nums flex items-center gap-1.5 disabled:opacity-60"><span className={busy ? 'animate-spin inline-flex' : 'inline-flex'}><LucideIcon name="RefreshCw" size="14" /></span>{busy ? 'Reading…' : data ? data.at : ''}</button>
      </div>
      {error && <div className="shrink-0 px-3 py-2 bg-red-50 text-red-700 flex items-center gap-3"><span>{error}</span><button onClick={load} className="underline">Try again</button></div>}
      <div className={'flex-1 min-h-0 overflow-auto ' + (narrow ? 'pb-24' : '')}>
        {!data && busy && <div className="p-3 space-y-2">{[...Array(7)].map((x, i) => <div key={i} className="h-7 rounded bg-slate-100 animate-pulse"></div>)}</div>}
        {data && pick && (
          <div className="max-w-[1240px]">
            <div className={'pt-3 ' + (narrow ? 'px-3' : 'px-4')}><button onClick={() => srOpen(pick.kind, pick.id)} title="Open the product, for example to replenish it" className="text-left text-base font-semibold text-slate-900 hover:text-[#1677FF] break-words">{pick.name}</button>{pick.note && <span className="ml-2 text-slate-500">{pick.note}</span>}</div>
            {pick.kit ? <SfKit data={data} ids={pick.ids} choose={choose} /> : <SfView key={pick.key} data={data} ids={pick.ids} start={pick.house} narrow={narrow} />}
          </div>)}
        {data && !pick && (
          <div className="max-w-[1240px]">
            {wrong && <div className="mx-3 mt-3 px-3 py-2 rounded bg-amber-50 text-amber-800">This product has no stock to forecast: it is archived, a service, or its stock is not tracked.</div>}
            <div className={'pt-3 pb-2 text-base font-semibold ' + (narrow ? 'px-3' : 'px-4')}>{short.length ? <span><span className="text-red-600">{srCount(short.length)}</span> {short.length === 1 ? 'product runs short' : 'products run short'}</span> : 'No product runs short'}<span className="ml-2 font-normal text-[13px] text-slate-500">{short.length ? 'More is planned to go out than there is and comes in' : 'Search a product to see its forecast'}</span></div>
            {short.length > 0 && !narrow && <SrTable heads={['Product', 'Warehouse', '>On Hand', '>Incoming', '>Outgoing', '>Forecasted', 'Unit']} rows={short.slice(0, 100).map((r) => ({ key: r.id + r.house.code, cells: [r.name, r.house.name, srNum(r.onhand), srNum(r.inc), srNum(r.out), <span className="font-semibold text-red-600">{srNum(r.fore)}</span>, r.unit], go: () => choose(r.id, r.house.code) }))} note={short.length > 100 ? 'The first 100 are shown.' : ''} />}
            {short.length > 0 && narrow && short.slice(0, 100).map((r) => <button key={r.id + r.house.code} onClick={() => choose(r.id, r.house.code)} className="w-full text-left px-3 py-2.5 border-b border-slate-100 flex justify-between gap-3"><span className="min-w-0 break-words">{r.name}<span className="block text-xs text-slate-500">{r.house.name}</span></span><span className="shrink-0 font-semibold text-red-600 tabular-nums">{srNum(r.fore)} <span className="font-normal text-slate-500">{r.unit}</span></span></button>)}
          </div>)}
      </div>
    </div>);
}
function SfKit({ data, ids, choose }) {
  const parts = [...new Set(ids.flatMap((id) => (data.kits[id] ? data.kits[id].parts : []).map((c) => c.p)))].map((id) => data.products.find((p) => p.id === id)).filter(Boolean);
  return <div className="px-4 py-3"><div className="text-slate-600">A kit has no stock and no forecast of its own. Look at its components:</div>{parts.map((p) => <button key={p.id} onClick={() => choose(p.id)} className="block py-1.5 text-[#1677FF] hover:underline text-left">{p.name}</button>)}</div>;
}
