function TraceabilityReport({ formData, env }) {
  // One report for a lot or serial number, or for the goods of a transfer: every step from where to where, newest first.
  // Goods that were made or used up open further: what they were made from, and what they went into.
  // Worked out in the browser from the done operations. Nothing is stored and no workflow runs.
  const KIND = 'transfer';                       // lot | transfer: the sheet this copy stands on
  const mem = useRef({ place: {}, transfer: {}, unit: {}, lot: {} }).current;
  /* engine */
  const APP = '6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9';
  const W = { line: '6ac323960e590eb436fe2dd9', move: '6ac3228d6f62fbbb4fe6e613', transfer: '6ac303825e337edf2bf1b7b4', lot: '6ac3227691143e1169ecc09f', place: '6ac322810e590eb436fe2d65', order: '6b200bba6833155b66a63a2e',
    unbuild: '6b29ff7360452c88e554e7f3', repair: '6b20174da62994a5e39a4485', scrap: '6ac3253c6f62fbbb4fe6e6cc' };
  const VIEW = { transfer: '6ac303825e337edf2bf1b7b8', lot: '6ac3227691143e1169ecc0a3', order: '6b201308a62994a5e39a434e', unbuild: '6b29ff7360452c88e554e7f7', repair: '6b2018f97b41a95eb722c1ac', scrap: '6ac3253c6f62fbbb4fe6e6d0' };
  const L = { product: '6ac327555e337edf2bf1bfb8', lot: '6ac327555e337edf2bf1bfaa', from: '6ac327555e337edf2bf1bfa8', to: '6ac327555e337edf2bf1bfa6', move: '6ac327555e337edf2bf1bfac', transfer: '6ac327555e337edf2bf1bfb4', date: '6ac3239c0e590eb436fe2dea',
    state: '6ac3239c0e590eb436fe2dec', qty: '6ac3239c0e590eb436fe2de4', unit: '6ac327555e337edf2bf1bfba', no: '6ac3239c0e590eb436fe2de3', reason: '6b2e07264c38d63d3e83d833', base: '6ac3239c0e590eb436fe2de5' };
  const T = { name: '6ac313b75e337edf2bf1ba04', contact: '6ac313b75e337edf2bf1ba05', kind: '6ac3caa791143e1169ecd181', origin: '6ac313b75e337edf2bf1ba09' };
  const O = { name: '6b200bba6833155b66a63a38', out: '6b200bba6833155b66a63a4e', back: '6b200bba6833155b66a63a50', extra: '6b29ff3f3c113f17705ed3ff' };                      // out = used up, back = came out of it
  const U = { name: '6b29ff743c113f17705ed429', out: '6b29ff7460452c88e554e809', back: '6b29ff7460452c88e554e80b' };
  const R = { name: '6b20174da62994a5e39a448f', product: '6b20174da62994a5e39a4493', qty: '6b20174da62994a5e39a4495', unit: '6b20174da62994a5e39a4496', out: '6b20174da62994a5e39a44a2', back: '6b292d2dee32e0febcef7332', extra: '6b292d2dee32e0febcef7334' };
  const S = { name: '6ac325430e590eb436fe2f16', move: '6ac5b6886f62fbbb4fe71c18' }, USAGE = '6ac322a50e590eb436fe2d70', LOT_UNIT = '6ac554fd5e337edf2bf1f0a5', BEFORE = '6ac327555e337edf2bf1bf51';
  const DONE = '74349f32-44c3-4958-918a-76e94e66c1de', RECEIPT = 'b32aec67-c27f-4170-9d65-e1c8a5e8228d', DELIVERY = 'bc2448bc-7785-4d84-ae5c-d28162575574', REPAIR = 'c32d7a20-5157-5df4-b69f-b1434eb8f4ee';
  const STAYS = ['0dd190ef-13b5-416f-8ef0-cb9345fcdb6c', 'c9ff054a-02b0-428f-8409-0c7c7cbc0cb5'], WORKSHOP = '1c99b243-7437-49ad-922c-8b9572ac73e5';   // internal and transit places; Production
  const MOST = 2000;
  const num = (v) => parseFloat(v || 0) || 0;
  const all = (v) => { try { const a = JSON.parse(v || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } };
  const one = (v) => all(v)[0] || {};
  const uniq = (a) => [...new Set(a)].filter(Boolean);
  const relIn = (controlId, values, or) => ({ controlId, dataType: 29, spliceType: or ? 2 : 1, filterType: 24, values });
  const isDone = { controlId: L.state, dataType: 11, spliceType: 1, filterType: 2, values: [DONE] };
  const newest = (a, b) => String(b.date).localeCompare(String(a.date)) || String(b.no).localeCompare(String(a.no), undefined, { numeric: true });
  const api = (act, p) => window.parent.mdyAPI('Worksheet', act, p);

  async function rows(worksheetId, filterControls) {                         // asked the way a record picker asks (getType 7): every record with every field, for a person with a role as far as the role goes
    const out = [];
    for (let pageIndex = 1; out.length < MOST; pageIndex++) {
      const r = await api('GetFilterRows', { worksheetId, viewId: '', getType: 7, pageSize: 500, pageIndex, searchType: 1, status: 1, keyWords: '', filterControls, sortControls: worksheetId === W.line ? [{ controlId: L.date, datatype: 16, isAsc: false }] : [] });
      if (!r || r.resultCode !== 1) throw new Error('not readable');
      out.push(...(r.data || []));
      if ((r.data || []).length < 500) break;
    }
    return out;
  }
  async function detail(worksheetId, rowId) {                                // one record with all its fields
    const r = await api('GetRowDetail', { worksheetId, rowId, getType: 1 }), d = (r && (r.rowData || (r.data && r.data.rowData))) || '{}';
    return typeof d === 'string' ? JSON.parse(d) : d;
  }
  async function byId(worksheetId, ids) {                                    // records by their ids, 200 at a time
    const parts = []; for (let i = 0; i < ids.length; i += 200) parts.push(ids.slice(i, i + 200));
    const got = await Promise.all(parts.map((p) => rows(worksheetId, [{ controlId: 'rowid', dataType: 2, spliceType: 1, filterType: 2, values: p }]).catch(() => [])));
    return got.flat();
  }
  async function remember(kind, sheet, ids, keep) {                          // what was read once is not read again
    const miss = uniq(ids).filter((i) => !(i in mem[kind]));
    if (!miss.length) return;
    const got = await byId(sheet, miss);
    miss.forEach((i) => { mem[kind][i] = null; });
    got.forEach((r) => { mem[kind][r.rowid] = keep(r); });
  }
  const usage = (id) => mem.place[id] || '';

  // the raw lines with everything that the report shows
  async function complete(raw) {
    await Promise.all([
      remember('transfer', W.transfer, raw.map((l) => one(l[L.transfer]).sid), (r) => ({ name: r[T.name], contact: one(r[T.contact]).name || '', kind: String(all(r[T.kind])[0] || ''), origin: r[T.origin] || '' })),
      remember('place', W.place, raw.flatMap((l) => [one(l[L.from]).sid, one(l[L.to]).sid]), (r) => String(all(r[USAGE])[0] || '')),
      remember('unit', W.lot, raw.map((l) => one(l[L.lot]).sid), (r) => r[LOT_UNIT] || ''),
    ]);
    const steps = raw.map((l) => {
      const from = one(l[L.from]), to = one(l[L.to]), lot = one(l[L.lot]), tr = one(l[L.transfer]), t = mem.transfer[tr.sid] || {};
      return { id: l.rowid, no: l[L.no] || '', date: l[L.date] || l.ctime || '', product: one(l[L.product]).name || '', lot: lot.sid ? { id: lot.sid, name: lot.name } : null, src: from.sid, dst: to.sid, move: one(l[L.move]).sid || '', transfer: tr.sid || '', qty: num(l[L.qty]), base: num(l[L.base]), unit: one(l[L.unit]).name || '',
        from: t.kind === RECEIPT && t.contact ? t.contact : from.name || '', to: t.kind === DELIVERY && t.contact ? t.contact : to.name || '', doc: tr.sid ? { sheet: 'transfer', id: tr.sid, name: t.name || tr.name || '' } : { name: l[L.reason] || 'Stock operation' } };
    }).filter((s) => s.qty > 1e-9);
    // made, taken apart, repaired, scrapped: the order is found by the transfer, a scrap by the stock move
    const shop = steps.filter((s) => s.transfer && (usage(s.src) === WORKSHOP || usage(s.dst) === WORKSHOP)), isRepair = (s) => (mem.transfer[s.transfer] || {}).kind === REPAIR;
    const ts = uniq(shop.filter((s) => !isRepair(s)).map((s) => s.transfer)), rs = uniq(shop.filter(isRepair).map((s) => s.transfer)), lone = uniq(steps.filter((s) => !s.transfer).map((s) => s.move));
    const find = (sheet, F, t) => (t.length ? rows(sheet, [F.out, F.back, F.extra].filter(Boolean).map((f) => relIn(f, t, true))).catch(() => 'no') : []);
    const got = await Promise.all([find(W.order, O, ts), find(W.unbuild, U, ts), find(W.repair, R, rs), lone.length ? rows(W.scrap, [relIn(S.move, lone)]).catch(() => []) : []]), closed = got.slice(0, 3).includes('no'), [mo, ub, ro, sc] = got.map((g) => (g === 'no' ? [] : g));
    steps.forEach((s) => { const u = s.lot && mem.unit[s.lot.id]; if (u && s.unit !== u && s.base) { s.qty = s.base; s.unit = u; } });       // in the unit of the product, as everywhere else in the report
    shop.forEach((s) => {
      const from = (mem.transfer[s.transfer] || {}).origin, has = (list, F, sheet) => { const r = from && list.find((x) => x[F.name] === from); return r ? { sheet, id: r.rowid, name: from } : null; };
      s.order = isRepair(s) ? has(ro, R, 'repair') : has(mo, O, 'order') || has(ub, U, 'unbuild');
      s.closed = !s.order && closed;                                         // its order may stand in a list that this person may not see
      if (s.order) { s.doc = s.order; s.into = usage(s.dst) === WORKSHOP; }                 // into: this line went into the order; otherwise it came out of it
    });
    steps.forEach((s) => { const x = !s.transfer && sc.find((r) => r[S.name] === s.doc.name); if (x) s.doc = { sheet: 'scrap', id: x.rowid, name: s.doc.name }; });
    return steps;
  }
  async function lotSteps(ids) {                                             // all done steps of these lots, read once
    const miss = uniq(ids).filter((i) => !(i in mem.lot));
    if (!miss.length) return;
    const raw = await rows(W.line, [relIn(L.lot, miss), isDone]), steps = await complete(raw);
    miss.forEach((i) => { mem.lot[i] = steps.filter((s) => s.lot && s.lot.id === i).sort(newest); mem.lot[i].cut = raw.length >= MOST; });
  }
  const other = (s) => (x) => x.id !== s.id && !s.path.includes(x.id);
  const earlier = (s) => (s.lot && STAYS.includes(usage(s.src)) ? (mem.lot[s.lot.id] || []).filter((x) => x.dst === s.src && x.date <= s.date).filter(other(s)) : []);
  const later = (s) => (s.lot && STAYS.includes(usage(s.dst)) ? (mem.lot[s.lot.id] || []).filter((x) => x.src === s.dst && x.date >= s.date).filter(other(s)) : []);
  // what opens under a step: up = where it came from, down = what became of it. "way" is the direction by which it was reached; "whole" = all steps of the lot are on the screen already
  function ways(s, way, whole) {
    const w = {}, kind = s.order && s.order.sheet;
    if (s.end) return w;
    if (way !== 'down') w.up = kind && !s.into ? (kind === 'order' ? 'Made from' : 'Taken out of') : !whole && earlier(s).length ? 'Came from' : '';
    if (way !== 'up') w.down = kind && s.into ? { order: 'Used to make', unbuild: 'Taken apart into', repair: 'Used to repair' }[kind] : !whole && later(s).length ? 'Went to' : '';
    return w;
  }
  const dress = (steps, way, whole, path) => steps.map((s) => { const n = { ...s, path: [...path, s.id] }; n.ways = ways(n, way, whole); return n; }).sort(newest);
  async function begin(kind, id) {                                           // the report of a lot, or of the goods with a lot of a transfer
    if (kind === 'lot') { await lotSteps([id]); const a = mem.lot[id] || [], r = dress(a, '', true, []); r.cut = a.cut; return r; }
    const steps = (await complete(await rows(W.line, [relIn(L.transfer, [id]), isDone]))).filter((s) => s.lot);
    await lotSteps(steps.map((s) => s.lot.id));
    return dress(steps, '', false, []);
  }
  async function next(s, way) {                                              // the steps under a step
    let steps;
    if (s.order && s.into === (way === 'down')) {
      const F = { order: O, unbuild: U, repair: R }[s.order.sheet], d = await detail(W[s.order.sheet], s.order.id);
      if (s.order.sheet === 'repair') return [{ id: s.order.id, end: true, path: s.path, ways: {}, no: '', date: s.date, product: one(d[R.product]).name || '', lot: null, qty: num(d[R.qty]), unit: one(d[R.unit]).name || '', from: '', to: '', doc: s.order }];
      const t = uniq((way === 'up' ? [F.out] : [F.back, F.extra]).map((f) => f && one(d[f]).sid));
      steps = t.length ? await complete(await rows(W.line, [relIn(L.transfer, t), isDone])) : [];
    } else {
      const c = way === 'up' ? earlier(s) : later(s);                        // the same lot, one step further
      let linked = [];
      if (c.length > 1 && s.move) {                                          // more than one: the ones that belong to this move, when the moves are linked
        if (way === 'up') { const r = await api('GetRowRelationRows', { worksheetId: W.move, rowId: s.move, controlId: BEFORE, pageIndex: 1, pageSize: 200, getWorksheet: false }).catch(() => null); linked = ((r && r.data) || []).map((m) => m.rowid); }
        else linked = (await rows(W.move, [relIn(BEFORE, [s.move])]).catch(() => [])).map((m) => m.rowid);
      }
      const chain = c.filter((x) => linked.includes(x.move));
      steps = chain.length ? chain : c;
    }
    steps = steps.filter((x) => !s.path.includes(x.id));
    await lotSteps(steps.filter((x) => x.lot).map((x) => x.lot.id));
    return dress(steps, way, false, s.path);
  }
  /* engine end */

  const val = (k) => String(((env[k] && formData[env[k]]) || {}).value || '');
  const self = { kind: KIND, id: val('rowid'), title: val('title') };
  const [trail, setTrail] = useState([]);                                    // lots opened from inside the report
  const [data, setData] = useState(null);
  const [open, setOpen] = useState({});                                      // a step and a direction -> the steps under it, or 'wait'
  const [busy, setBusy] = useState(false);
  const box = useRef(null), turn = useRef(0);
  const at = trail[trail.length - 1] || self;

  useEffect(() => {
    const mine = ++turn.current; setData(null); setOpen({}); setBusy(false);
    if (!at.id) { setData('one'); return; }                                 // several records ticked in a list
    begin(at.kind, at.id).then((d) => mine === turn.current && setData(d)).catch(() => mine === turn.current && setData('no'));
  }, [at.kind, at.id]);
  useEffect(() => {                                                          // the window of the button is narrow: use the width that is there, and give the report the height it needs
    try {
      const f = window.frameElement, d = f && f.closest('.hap-modal'), top = window.parent;
      if (d && !env.isMobile && top.innerWidth > 1000) { d.style.maxWidth = 'none'; d.style.width = Math.min(1280, top.innerWidth - 80) + 'px'; }
      if (f && box.current) { const h = Math.max(260, box.current.scrollHeight + 20) + 'px'; for (let e = f, i = 0; e && i < 3 && !String(e.className).includes('customFormItem'); e = e.parentElement, i++) e.style.height = h; }
    } catch (e) { /* the report also fits without it */ }
  });

  const day = (d) => { const x = d instanceof Date ? d : new Date(String(d).replace(' ', 'T')); return isNaN(x) ? '' : x.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' }) + ' ' + x.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true }); };
  const amount = (s) => (Math.round(s.qty * 1000) / 1000).toLocaleString('en-US', { maximumFractionDigits: 3 }) + ' ' + s.unit;
  const keyOf = (s, way) => s.path.join('>') + (s.end ? '>' + s.id : '') + '|' + way;
  const show = (sheet, id) => window.parent.open('/app/' + APP + '/' + W[sheet] + '/' + VIEW[sheet] + '/row/' + id, '_blank');
  const WAYS = ['up', 'down'];

  async function toggle(s, way) {
    const k = keyOf(s, way), mine = turn.current;
    if (open[k]) { setOpen((o) => { const c = { ...o }; delete c[k]; return c; }); return; }
    setOpen((o) => ({ ...o, [k]: 'wait' }));
    let r; try { r = await next(s, way); } catch (e) { r = 'no'; }
    if (mine === turn.current) setOpen((o) => ({ ...o, [k]: r }));
  }
  async function openAll() {                                                 // everything that can be opened, at most 80 steps per press
    const mine = turn.current, o = { ...open }; let left = 80; setBusy(true);
    for (;;) {
      const todo = [], look = (list) => list.forEach((s) => WAYS.forEach((way) => { if (!s.ways[way]) return; const k = keyOf(s, way); if (Array.isArray(o[k])) look(o[k]); else if (o[k] !== 'no') todo.push([s, way, k]); }));
      look(data); const now = todo.slice(0, left); left -= now.length;
      if (!now.length) break;
      for (let i = 0; i < now.length; i += 6) {
        await Promise.all(now.slice(i, i + 6).map(async ([s, way, k]) => { try { o[k] = await next(s, way); } catch (e) { o[k] = 'no'; } }));
        if (mine !== turn.current) return;
        setOpen({ ...o });
      }
    }
    setBusy(false);
  }
  const flat = (list, level, out, head) => { list.forEach((s, i) => { out.push({ s, level, head: i ? '' : head }); WAYS.forEach((way) => { const k = open[keyOf(s, way)]; if (s.ways[way] && Array.isArray(k)) flat(k, level + 1, out, s.ways[way]); }); }); return out; };
  const list = Array.isArray(data) ? flat(data, 0, [], '') : [], more = list.some(({ s }) => WAYS.some((w) => s.ways[w] && !open[keyOf(s, w)]));
  const COLS = ['Reference', 'Product', 'Date', 'Lot/Serial Number', 'From', 'To'];

  function print() {                                                         // the lines as they are open on the screen, A4 landscape
    const e = (t) => String(t || '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const body = list.map(({ s, level, head }) => '<tr><td style="padding-left:' + (level * 14 + 4) + 'px">' + (head ? '<small>' + e(head) + '</small><br>' : '') + e(s.doc.name) + '</td>' + [s.product, day(s.date), s.lot && s.lot.name, s.from, s.to].map((t) => '<td>' + e(t) + '</td>').join('') + '<td class="n">' + e(amount(s)) + '</td></tr>').join('');
    const html = '<!doctype html><html><head><meta charset="utf-8"><title>Traceability Report - ' + e(at.title) + '</title><style>@page{size:A4 landscape;margin:12mm}body{font:11px Arial,sans-serif;color:#1f2937;margin:0}h1{font-size:18px;margin:0 0 4px}p{margin:0 0 10px;color:#4b5563}small{color:#6b7280}' +
      'table{width:100%;border-collapse:collapse}th{text-align:left;border-bottom:1.5px solid #1f2937;padding:4px}td{border-bottom:1px solid #e5e7eb;padding:4px;vertical-align:top}.n{text-align:right;white-space:nowrap}thead{display:table-header-group}tr{break-inside:avoid}</style></head><body><h1>Traceability Report</h1><p>Reference: ' +
      e(at.title) + ' &nbsp;|&nbsp; Printed on ' + day(new Date()) + '</p><table><thead><tr>' + COLS.map((h) => '<th>' + h + '</th>').join('') + '<th class="n">Quantity</th></tr></thead><tbody>' + body + '</tbody></table></body></html>';
    const doc = window.parent.document, f = doc.createElement('iframe'); f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0'; doc.body.appendChild(f);
    f.contentDocument.open(); f.contentDocument.write(html); f.contentDocument.close();
    setTimeout(() => { f.contentWindow.focus(); f.contentWindow.print(); setTimeout(() => f.remove(), 60000); }, 300);
  }

  const link = 'text-left text-blue-600 hover:underline cursor-pointer bg-transparent border-0 p-0', small = 'text-xs text-left whitespace-nowrap text-gray-500 hover:text-blue-600 cursor-pointer bg-transparent border-0 p-0 mr-3 inline-flex items-center gap-1', knob = 'px-3 py-1 rounded border border-gray-300 bg-white hover:bg-gray-50 cursor-pointer inline-flex items-center gap-1';
  const docOf = (s) => (s.doc.sheet ? <button type="button" className={link} title="Open this document" onClick={() => show(s.doc.sheet, s.doc.id)}>{s.doc.name}</button> : <span>{s.doc.name}</span>);
  const lotOf = (s) => (!s.lot ? null : at.kind === 'lot' && s.lot.id === at.id ? <span>{s.lot.name}</span> : <button type="button" className={link} title="Show the report of this lot or serial number" onClick={() => setTrail([...trail, { kind: 'lot', id: s.lot.id, title: s.lot.name }])}>{s.lot.name}</button>);
  const waysOf = (s) => (WAYS.some((w) => s.ways[w]) ? <div>{WAYS.filter((w) => s.ways[w]).map((w) => { const k = open[keyOf(s, w)]; return (
    <button key={w} type="button" className={small} onClick={() => toggle(s, w)}><LucideIcon name={k ? 'ChevronDown' : 'ChevronRight'} size="12" />{s.ways[w]}{k === 'wait' ? ' …' : k === 'no' ? ' (cannot be read)' : Array.isArray(k) && !k.length ? ' (nothing found)' : ''}</button>); })}</div> : s.closed ? <div className="text-xs text-gray-400">The order cannot be read.</div> : null);

  return (
    <div ref={box} className="text-sm text-gray-800">
      <div className="flex items-center gap-2 mb-2 flex-wrap">
        {trail.length > 0 && <button type="button" className={knob} onClick={() => setTrail(trail.slice(0, -1))}><LucideIcon name="ArrowLeft" size="14" />Back</button>}
        {trail.length > 0 ? <button type="button" className={link + ' font-medium'} title="Open this lot or serial number" onClick={() => show('lot', at.id)}>{at.title}</button> : <span className="font-medium">{at.title}</span>}
        <span className="flex-1" />
        {(more || busy) && <button type="button" disabled={busy} className={knob} onClick={openAll}>{busy ? 'Opening …' : 'Open All'}</button>}
        {list.length > 0 && !env.isMobile && <button type="button" className={knob} onClick={print}><LucideIcon name="Printer" size="14" />Print</button>}
      </div>
      {data === null && <div className="text-gray-400 py-6">Reading the operations …</div>}
      {data === 'one' && <div className="text-gray-500 py-6">{KIND === 'lot' ? 'Choose one lot or serial number to see its report.' : 'Choose one transfer to see its report.'}</div>}
      {data === 'no' && <div className="text-gray-500 py-6">The operations cannot be read. You may not have the right to see them.</div>}
      {Array.isArray(data) && !data.length && <div className="text-gray-500 py-6">{at.kind === 'lot' ? 'No operation made on this lot.' : 'No goods with a lot or serial number in this transfer.'}</div>}
      {list.length > 0 && !env.isMobile && (
        <table className="w-full border-collapse"><thead><tr className="text-left text-gray-500 border-b border-gray-300">{COLS.map((h) => <th key={h} className="py-1 pr-3 font-medium">{h}</th>)}<th className="py-1 font-medium text-right">Quantity</th></tr></thead>
          <tbody>{list.map(({ s, level, head }, i) => (
            <tr key={i} className="border-b border-gray-100 align-top" style={level ? { background: level % 2 ? '#f8fafc' : '#eef2f7' } : {}}>
              <td className="py-1.5 pr-3" style={{ paddingLeft: level * 18 }}>{head && <div className="text-xs text-gray-400">{head}</div>}{docOf(s)}{waysOf(s)}</td>
              <td className="py-1.5 pr-3">{s.product}</td><td className="py-1.5 pr-3 whitespace-nowrap">{day(s.date)}</td><td className="py-1.5 pr-3">{lotOf(s)}</td><td className="py-1.5 pr-3">{s.from}</td><td className="py-1.5 pr-3">{s.to}</td><td className="py-1.5 pr-1 text-right whitespace-nowrap">{amount(s)}</td>
            </tr>))}</tbody></table>)}
      {list.length > 0 && env.isMobile && list.map(({ s, level, head }, i) => (
        <div key={i} className="border-b border-gray-200 py-2" style={{ marginLeft: level * 14, paddingLeft: level ? 8 : 0, borderLeft: level ? '2px solid #cbd5e1' : 'none' }}>
          {head && <div className="text-xs text-gray-400">{head}</div>}
          <div className="flex justify-between gap-2">{docOf(s)}<span className="whitespace-nowrap font-medium">{amount(s)}</span></div>
          <div>{s.product}{s.lot && <span> · {lotOf(s)}</span>}</div>
          {(s.from || s.to) && <div className="text-xs text-gray-500">{s.from} → {s.to}</div>}<div className="text-xs text-gray-500">{day(s.date)}</div>{waysOf(s)}
        </div>))}
      {data && data.cut && <div className="text-xs text-gray-500 mt-2">Only the newest {MOST.toLocaleString('en-US')} operations are shown.</div>}
    </div>
  );
}
