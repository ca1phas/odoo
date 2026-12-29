
// ==== Product Routes: the way a product's goods take through the chosen warehouses (record "Product Routes" of the sheet Stock Report) ====
// One column per location, one line per rule, the lines of a route together. The order of the columns is the one of Odoo's Product Routes Report. Only reads.
const SU_OLD = [{ controlId: 'ctime', datatype: 16, isAsc: true }, { controlId: 'rowid', datatype: 2, isAsc: true }];
const SU_NONE = { key: '', routes: [], cat: '', orders: [], puts: [], stock: [], kind: '' };
function suRel(v) { try { return JSON.parse(v || '[]').filter((x) => x && x.sid).map((x) => ({ id: x.sid, name: x.name || '' })); } catch (e) { return []; } }
function suOne(v) { return suRel(v)[0] || { id: '', name: '' }; }
function suUniq(list) { return [...new Set(list)]; }
function suWrap(path) { return String(path).replace(/\//g, '/\u200b'); }       // a long path may break after a slash
function suShort(name) { return String(name || '').replace(/^.*: /, ''); }
async function suAll(sheet, filters) { const out = []; for (let page = 1; page < 40; page++) { const r = await srRead(sheet, filters, SU_OLD, 500, page); out.push(...r); if (r.length < 500) break; } return out; }

async function suLoad() {
  const F = SR.f, S = SR.sheet, K = SR.key, yes = (id) => srIs(id, 36, ['1']);
  const [goods, routes, rules, houses, types, kinds, ends, cats] = await Promise.all([
    srAsk(S.variant, [[F.vKey, 32], [F.vProduct, 29], [F.vName, 53], [F.vRef, 2], [F.vBarcode, 2], [F.vCategory, 2], [F.vActive, 36]], [[F.vFactor, 6]], []),
    suAll(S.route, [yes(F.wActive)]), suAll(S.stockRule, [yes(F.xActive)]), suAll(S.house, [yes(F.hActive)]), suAll(S.type, [yes(F.yActive)]),
    srAsk(S.place, [[F.pPath, 2], [F.pKind, 11]], [[F.pEvery, 6]], []),
    srRead(S.place, [srIs(F.pKind, 11, [K.vendorPlace, K.makePlace])], SU_OLD, 100),
    suAll(S.category, [sfFilled(F.eRoutes)]),
  ]);
  const use = {}; kinds.list.forEach((p) => { if (p[F.pPath]) use[p[F.pPath]] = p[F.pKind]; });
  const d = suData({ routes, rules, houses, types, ends, cats, use }), now = new Date(), two = (n) => String(n).padStart(2, '0');
  d.products = goods.list.map((g) => ({ id: g[F.vKey], product: g[F.vProduct], title: (goods.names[F.vProduct] || {})[g[F.vProduct]] || g[F.vName], name: g[F.vName] || '', cat: g[F.vCategory] || '', active: String(g[F.vActive]) === '1', look: [g[F.vName], g[F.vRef], g[F.vBarcode]].join(' ').toLowerCase() }));
  d.at = two(now.getHours()) + ':' + two(now.getMinutes()); d.kits = {};
  return d;
}
function suData({ routes, rules, houses, types, ends, cats, use }) {
  const F = SR.f, K = SR.key, ids = {}, at = (p) => { if (p.name && p.id) ids[p.name] = p.id; return p.name; };
  const first = (kind) => { const r = ends.find((p) => srKey(p[F.pKind]) === kind); return r ? at({ id: r.rowid, name: r[F.pPath] }) : ''; };
  const d = { ids, use, houses: houses.map((h) => ({ id: h.rowid, code: h[F.hCode], name: h[F.hName] || h[F.hCode] })).filter((h) => h.code), vendor: first(K.vendorPlace), maker: first(K.makePlace) };
  const type = {}; types.forEach((t) => { type[t.rowid] = { name: t[F.yName] || '', to: at(suOne(t[F.yTo])), receipt: srKey(t[F.yCode]) === K.receipt }; });
  const bySeq = (a, b) => a.seq - b.seq;                                         // the records come oldest first and keep that order inside one sequence
  d.routes = routes.map((r) => ({ id: r.rowid, name: r[F.wName] || '', seq: srN(r[F.wSeq]), sale: String(r[F.wSale]) === '1', houses: suRel(r[F.wHouses]).map((h) => h.id) })).sort(bySeq);
  d.rules = rules.map((r) => {
    const t = suOne(r[F.xType]), x = { id: r.rowid, name: r[F.xName] || '', kind: K.action[srKey(r[F.xKind])] || 'pull', method: K.supply[srKey(r[F.xMethod])] || 'stock', way: suOne(r[F.xWay]).id, house: suOne(r[F.xHouse]).id, seq: r[F.xSeq] === '' || r[F.xSeq] === undefined ? 20 : srN(r[F.xSeq]),
      days: srN(r[F.xDays]), through: srKey(r[F.xAuto]) === K.noStep, type: { id: t.id, name: (type[t.id] || {}).name || t.name }, to: at(suOne(r[F.xTo])) };
    x.from = x.kind === 'buy' ? d.vendor : x.kind === 'make' ? d.maker : at(suOne(r[F.xFrom]));
    x.end = suEnd(x, type[t.id], use);
    return x;
  }).filter((x) => x.from && x.end).sort(bySeq);
  d.cats = cats.map((c) => ({ name: c[F.eName] || '', routes: suRel(c[F.eRoutes]).map((r) => r.id) })).filter((c) => c.name).sort((a, b) => b.name.length - a.name.length);
  return d;
}
// Where the goods of a pull rule really go: a receipt stops where its operation type brings the goods (Input), a pick or a pack on the way out of the warehouse too;
// every other transfer goes where the rule says, for example to the transit location of a supply between two warehouses.
function suEnd(rule, type, use) {
  if (rule.kind !== 'pull' || !type || !type.to || type.to === rule.to) return rule.to;
  const inside = (p) => use[p] === SR.key.kinds[0];
  return inside(type.to) && (type.receipt || !inside(rule.to)) ? type.to : rule.to || type.to;
}
async function suItem(pick) {                 // what belongs to the product itself: its routes, reordering rules, putaway rules and where it lies
  const F = SR.f, S = SR.sheet, yes = (id) => srIs(id, 36, ['1']);
  const [card, orders, puts, stock] = await Promise.all([
    srRead(S.product, [sfAre([pick.product])], [], 1), suAll(S.rule, [srIs(F.rProduct, 29, pick.ids), yes(F.rActive)]), suAll(S.putaway, [srIs(F.iProduct, 29, pick.ids), yes(F.iActive)]),
    srAsk(S.stock, [[F.sPlace, 29]], [[F.sOnHand, 31]], [srIs(F.sProduct, 29, pick.ids)]).catch(() => ({ list: [], names: {} })),
  ]);
  const c = card[0] || {}, path = stock.names[F.sPlace] || {};
  return {
    key: pick.key, routes: suRel(c[F.gRoutes]).map((r) => r.id), cat: pick.cat, kind: srKey(c[F.gType]),
    orders: orders.map((r) => ({ id: r.rowid, name: r[F.rName] || '', item: suOne(r[F.rProduct]).id, place: suOne(r[F.rPlace]), min: srN(r[F.rMin]), max: srN(r[F.rMax]) })).sort((a, b) => (a.place.name < b.place.name ? -1 : a.place.name > b.place.name ? 1 : 0)),
    puts: puts.map((r) => ({ id: r.rowid, item: suOne(r[F.iProduct]).id, into: suOne(r[F.iInto]).name, store: suOne(r[F.iStore]).name, seq: srN(r[F.iSeq]) })).sort((a, b) => a.seq - b.seq),
    stock: stock.list.map((s) => ({ at: path[s[F.sPlace]] || '', n: srN(s[F.sOnHand]) })),
  };
}
// the routes that count, in the order in which they are looked at: chosen for the order line, the product's, its category's (the nearest first), the warehouses'
function suWays(d, item, houses, chosen) {
  const list = [], add = (ids, why) => d.routes.forEach((r) => { if (!ids.includes(r.id)) return; const is = list.find((x) => x.route === r); if (is) is.why.push(why); else list.push({ route: r, why: [why] }); });
  add(chosen, 'Chosen for the order line'); add(item.routes, 'Set on the product');
  d.cats.forEach((c) => { if (item.cat === c.name || item.cat.startsWith(c.name + ' / ')) add(c.routes, 'Set on the category ' + c.name); });
  houses.forEach((h) => add(d.routes.filter((r) => r.houses.includes(h.id)).map((r) => r.id), '@' + h.name));
  list.forEach((x) => { const at = x.why.filter((w) => w[0] === '@').map((w) => w.slice(1)); x.why = [...x.why.filter((w) => w[0] !== '@'), ...(at.length ? [houses.length === 1 ? 'Set on the warehouse' : 'Set on ' + at.join(', ')] : [])].join(' · '); });
  return list;
}
// vendors and production first, then warehouse by warehouse along the rules, customers and the rest at the end (Odoo: _sort_locations)
function suOrder(d, rules, houses) {
  const from = rules.map((r) => r.from), to = rules.map((r) => r.end), all = suUniq([...from, ...to]), list = all.filter((p) => [SR.key.vendorPlace, SR.key.makePlace].includes(d.use[p]));
  const put = (places) => places.forEach((p) => { if (!list.includes(p)) list.push(p); });
  const walk = (start, done, used, code) => {
    const here = suUniq(start.filter((p) => srIn(p, code))), now = rules.filter((r) => here.includes(r.from)); done = suUniq([...done, ...here]);
    if (!now.length) return done;
    const seen = new Set([...used, ...now]), left = rules.filter((r) => !seen.has(r)).map((r) => r.end);
    return walk(suUniq(now.map((r) => r.end)).filter((p) => !done.includes(p) && !left.includes(p)), done, seen, code);
  };
  houses.forEach((h) => {
    const own = all.filter((p) => srIn(p, h.code)), outside = rules.filter((r) => !own.includes(r.from));
    put(walk(outside.length ? outside.map((r) => r.end) : from.filter((p) => !to.includes(p)), [], new Set(), h.code));
    if (own.some((p) => !list.includes(p))) put(walk(from.filter((p) => !list.includes(p)), [], new Set(), h.code));
  });
  put(all.filter((p) => d.use[p] === SR.key.customerPlace)); put(all);
  return list;
}
// Odoo's order, then turned into the way the goods move: no location stands left of one that sends goods to it, and the places of a warehouse stay together.
// Vendors and production stay first, customers last. In a circle of rules the first of Odoo's order starts.
function suFlow(d, list, rules, houses) {
  const K = SR.key, first = list.filter((p) => [K.vendorPlace, K.makePlace].includes(d.use[p])), end = list.filter((p) => d.use[p] === K.customerPlace), left = list.filter((p) => !first.includes(p) && !end.includes(p)), out = [];
  const group = (p) => (houses.find((h) => srIn(p, h.code)) || {}).code || '', waits = (p) => rules.filter((r) => r.end === p && r.from !== p && left.includes(r.from)).map((r) => r.from), free = (some) => some.find((p) => !waits(p).length);
  const above = (p, seen) => { waits(p).forEach((q) => { if (!seen.includes(q)) { seen.push(q); above(q, seen); } }); return seen; };
  for (let last = ''; left.length;) {
    const own = last ? left.filter((p) => group(p) === last) : [], next = free(own) || own.find((p) => above(p, []).every((q) => group(q) === last)) || free(left) || left[0];
    out.push(next); left.splice(left.indexOf(next), 1); last = group(next);
  }
  return [...first, ...out, ...end];
}
function suPicture(d, item, houses, chosen, asOdoo) {
  const ways = suWays(d, item, houses, chosen), ids = houses.map((h) => h.id), rules = ways.flatMap((w) => d.rules.filter((r) => r.way === w.route.id && (!r.house || ids.includes(r.house)))), odoo = suOrder(d, rules, houses);
  item.orders.forEach((o) => { if (o.place.name && !odoo.includes(o.place.name)) odoo.push(o.place.name); });
  const places = asOdoo ? odoo : suFlow(d, odoo, rules, houses);
  return { places, rows: ways.map((w, i) => ({ ...w, n: i, rules: rules.filter((r) => r.way === w.route.id).map((r) => ({ rule: r, a: places.indexOf(r.from), b: places.indexOf(r.end) })).filter((x) => x.a !== x.b).sort((x, y) => (asOdoo ? 0 : Math.min(x.a, x.b) - Math.min(y.a, y.b) || Math.max(x.a, x.b) - Math.max(y.a, y.b))) })).filter((w) => w.rules.length) };
}
function suPaint(rows, kept) {               // a route keeps its colour while others come and go
  const used = new Set(rows.map((w) => kept[w.route.id]).filter(Boolean));
  rows.forEach((w, i) => { if (!kept[w.route.id]) { kept[w.route.id] = SF_COLORS.find((c) => !used.has(c)) || SF_COLORS[i % SF_COLORS.length]; used.add(kept[w.route.id]); } w.color = kept[w.route.id]; });
}
function suSay(r) {
  const by = r.type.name ? ' “' + suShort(r.type.name) + '”' : '', late = r.days > 0 ? ' Lead time: ' + srNum(r.days) + (r.days === 1 ? ' day.' : ' days.') : '';
  if (r.kind === 'buy') return 'When goods are needed in ' + r.to + ', they are bought: a request for quotation is made.' + late;
  if (r.kind === 'make') return 'When goods are needed in ' + r.to + ', they are made: a manufacturing order is created.' + late;
  const more = r.method === 'rule' ? ' ' + r.from + ' in turn asks another rule for the goods.' : r.method === 'else' ? ' When ' + r.from + ' has too little, another rule brings the rest there first.' : '';
  const pull = 'When goods are needed in ' + r.to + ', a transfer' + by + ' takes them from ' + r.from + (r.end === r.to ? '' : ' to ' + r.end + ' first') + '.' + more;
  const push = 'When goods arrive in ' + r.from + ', ' + (r.through ? 'they go straight on to ' + r.to + ', without a transfer of their own.' : 'a transfer' + by + ' sends them on to ' + r.to + '.');
  return (r.kind === 'push' ? push : r.kind === 'both' ? pull + ' ' + push : pull) + late;
}

function SuMany({ label, many, options, value, onChange, right }) {     // a list with ticks
  const [open, setOpen] = useState(false), [find, setFind] = useState(''), box = srOutside(open, setOpen), on = options.filter((o) => value.includes(o[0])), list = options.filter((o) => o[1].toLowerCase().includes(find.trim().toLowerCase()));
  return (
    <div ref={box} className="relative min-w-0">
      <button onClick={() => setOpen(!open)} title={label} className={'h-8 pl-2.5 pr-2 max-w-full sm:max-w-[260px] rounded border flex items-center gap-1 ' + (on.length ? 'border-[#1677FF] text-[#1677FF]' : 'border-slate-300 text-slate-600 hover:border-slate-400')}><span className="truncate">{!on.length ? label : on.length === 1 ? on[0][1] : on.length + ' ' + many}</span><LucideIcon name="ChevronDown" size="14" /></button>
      {open && (
        <div className={'absolute top-9 z-40 w-80 max-w-[88vw] bg-white border border-slate-200 rounded shadow-lg ' + (right ? 'right-0' : 'left-0')}>
          {options.length > 8 && <div className="p-2 border-b border-slate-100"><input autoFocus value={find} onChange={(e) => setFind(e.target.value)} placeholder="Search" aria-label={'Search ' + many} className="w-full h-8 px-2 rounded border border-slate-300 outline-none focus:border-[#1677FF]" /></div>}
          <div className="max-h-72 overflow-y-auto py-1">
            {list.map((o) => <label key={o[0]} className="px-3 py-1.5 flex items-start gap-2 cursor-pointer hover:bg-[#F2F8FF] text-slate-700"><input type="checkbox" checked={value.includes(o[0])} onChange={(e) => onChange(e.target.checked ? options.map((x) => x[0]).filter((x) => x === o[0] || value.includes(x)) : value.filter((x) => x !== o[0]))} className="mt-0.5 accent-[#1677FF]" /><span className="min-w-0 break-words">{o[1]}</span></label>)}
            {!list.length && <div className="px-3 py-2 text-slate-400">Nothing found</div>}
          </div>
          {on.length > 0 && <div className="border-t border-slate-100 px-3 py-1.5 flex justify-between text-slate-500"><span>{on.length} chosen</span><button onClick={() => onChange([])} className="text-[#1677FF]">Clear</button></div>}
        </div>)}
    </div>);
}

const SU_Y = 15, SU_H = 46;
function SuSigns({ x, y, end, way, kind, method, color }) {              // dots at the start: another rule is asked; bar: only when there is too little; the arrow stands where the rule is set off
  const push = kind === 'push' || kind === 'both', pull = kind !== 'push', head = (tip) => tip + ',' + y + ' ' + (tip - 10 * way) + ',' + (y - 5.5) + ' ' + (tip - 10 * way) + ',' + (y + 5.5);
  const dots = method === 'stock' ? 0 : 22, p = x + dots * way, q = push ? p + 11 * way : p;
  return (
    <g stroke={color} fill={color} strokeWidth="2">
      {dots > 0 && <line x1={x + 2 * way} x2={p - 3 * way} y1={y} y2={y} strokeDasharray="4 4" />}
      {method === 'else' && <line x1={p - way} x2={p - way} y1={y - 7} y2={y + 7} strokeWidth="2.5" />}
      {push && <polygon points={head(p + 11 * way)} stroke="none" />}
      <line x1={q} x2={pull ? end - 8 * way : end} y1={y} y2={y} />
      {pull && <polygon points={head(end)} stroke="none" />}
    </g>);
}
function SuKind({ kind, size, color }) { return kind === 'buy' || kind === 'make' ? <span className="inline-flex shrink-0" style={{ color }}><LucideIcon name={kind === 'buy' ? 'CreditCard' : 'Wrench'} size={size || '13'} /></span> : null; }
function SuLine({ x, col, wide, color, on, setSay }) {
  const r = x.rule, a = (x.a + 0.5) * col, b = (x.b + 0.5) * col, way = b > a ? 1 : -1;
  return (
    <button onMouseEnter={() => setSay(r)} onFocus={() => setSay(r)} onMouseLeave={() => setSay(null)} onBlur={() => setSay(null)} onClick={() => srOpen('stockRule', r.id)} aria-label={suSay(r)} className={'block relative w-full ' + (on ? 'bg-[#F2F8FF]' : '')} style={{ height: SU_H }}>
      <svg width={wide} height={SU_H} className="absolute left-0 top-0" aria-hidden="true">
        <circle cx={a} cy={SU_Y} r="3.5" fill="#fff" stroke={color} strokeWidth="2" /><circle cx={b} cy={SU_Y} r="3.5" fill={color} stroke={color} strokeWidth="2" />
        <SuSigns x={a + 6 * way} y={SU_Y} end={b - 7 * way} way={way} kind={r.kind} method={r.method} color={color} />
      </svg>
      <span className="absolute flex justify-center" style={{ left: Math.min(a, b), width: Math.abs(b - a), top: SU_Y + 9 }}><span className="flex items-center gap-1 whitespace-nowrap px-1 text-slate-700"><SuKind kind={r.kind} color={color} />{suShort(r.type.name) || r.name}</span></span>
    </button>);
}
function suHead(item, place, kin) {                                      // what the product's own putaway and reordering rules say about a location
  const who = (id) => (kin.length > 1 ? ' (' + ((kin.find((k) => k.id === id) || {}).short || '') + ')' : '');
  return [...item.puts.filter((p) => p.into === place).map((p) => ({ key: p.id, kind: 'putaway', id: p.id, text: 'Putaway: ' + (p.store === place ? 'here' : srIn(p.store, place) ? p.store.slice(place.length + 1) : suWrap(p.store)) + who(p.item) })), ...item.orders.filter((o) => o.place.name === place).map((o) => ({ key: o.id, kind: 'rule', id: o.id, text: o.name + ': min ' + srNum(o.min) + ', max ' + srNum(o.max) + who(o.item) }))];
}
function SuPicture({ d, pic, item, kin, width, say, setSay }) {
  const side = width < 1040 ? 176 : 212, col = Math.max(88, Math.min(280, Math.floor((width - side - 24) / Math.max(1, pic.places.length)))), wide = pic.places.length * col;
  return (
    <div className="min-h-0 overflow-auto border-y border-slate-200">
      <div style={{ width: side + wide }}>
        <div className="flex sticky top-0 z-20 bg-slate-50 border-b border-slate-200">
          <div style={{ width: side }} className="shrink-0 sticky left-0 z-10 bg-slate-50 px-4 py-2 text-slate-500">Route</div>
          {pic.places.map((p) => (
            <div key={p} style={{ width: col }} className="shrink-0 px-1.5 py-2 text-center">
              <button onClick={() => d.ids[p] && srOpen('place', d.ids[p])} title="Open the location" className="font-semibold text-slate-800 hover:text-[#1677FF] break-words">{suWrap(p)}</button>
              {suHead(item, p, kin).map((h) => <button key={h.key} onClick={() => srOpen(h.kind, h.id)} className="block w-full mt-0.5 text-xs text-slate-500 hover:text-[#1677FF] break-words">{h.text}</button>)}
            </div>))}
        </div>
        {pic.rows.map((w) => (
          <div key={w.route.id} className="flex border-b border-slate-200 last:border-b-0">
            <div style={{ width: side, boxShadow: 'inset 4px 0 0 ' + w.color }} className="shrink-0 sticky left-0 z-10 bg-white border-r border-slate-100 pl-4 pr-2 py-2">
              <button onClick={() => srOpen('route', w.route.id)} title="Open the route" className="text-left font-medium leading-snug hover:text-[#1677FF] break-words">{w.route.name}</button>
              <div className="text-xs text-slate-500 leading-snug">{w.why}</div>
            </div>
            <div className="relative" style={{ width: wide }}>
              <svg className="absolute inset-0 pointer-events-none" width={wide} height="100%" aria-hidden="true">{pic.places.map((p, i) => <line key={p} x1={(i + 0.5) * col} x2={(i + 0.5) * col} y1="0" y2="100%" stroke="#E2E8F0" strokeWidth="1" />)}</svg>
              {w.rules.map((x) => <SuLine key={x.rule.id} x={x} col={col} wide={wide} color={w.color} on={say === x.rule} setSay={setSay} />)}
            </div>
          </div>))}
      </div>
    </div>);
}
function SuList({ d, pic, item, kin }) {                                 // on the phone: route by route, step by step
  const own = pic.places.map((p) => ({ p, list: suHead(item, p, kin) })).filter((x) => x.list.length);
  return (
    <div>
      {pic.rows.map((w) => (
        <div key={w.route.id} className="border-b border-slate-200 py-2.5 pr-3 pl-4" style={{ boxShadow: 'inset 4px 0 0 ' + w.color }}>
          <button onClick={() => srOpen('route', w.route.id)} className="text-left font-semibold break-words">{w.route.name}</button>
          <div className="text-xs text-slate-500">{w.why}</div>
          {w.rules.map((x) => (
            <button key={x.rule.id} onClick={() => srOpen('stockRule', x.rule.id)} className="block w-full text-left mt-2">
              <span className="flex items-center flex-wrap gap-x-1.5"><SuKind kind={x.rule.kind} size="14" color={w.color} /><span className="font-medium">{x.rule.from}</span><LucideIcon name="ArrowRight" size="13" /><span className="font-medium">{x.rule.end}</span><span className="text-slate-500">{suShort(x.rule.type.name)}</span></span>
              <span className="block text-xs text-slate-500">{suSay(x.rule)}</span>
            </button>))}
        </div>))}
      {own.length > 0 && <div className="px-4 py-2.5"><div className="font-semibold">Putaway and reordering rules</div>{own.map((x) => <div key={x.p} className="mt-1.5"><div className="text-slate-700">{x.p}</div>{x.list.map((h) => <button key={h.key} onClick={() => srOpen(h.kind, h.id)} className="block text-left text-xs text-slate-500">{h.text}</button>)}</div>)}</div>}
    </div>);
}
function SuLegend() {
  const one = (text, kind, method) => <span key={text} className="flex items-center gap-1.5 whitespace-nowrap"><svg width="58" height="14" aria-hidden="true"><SuSigns x={1} y={7} end={57} way={1} kind={kind} method={method} color="#475569" /></svg>{text}</span>;
  const icon = (text, kind) => <span key={text} className="flex items-center gap-1.5 whitespace-nowrap"><SuKind kind={kind} color="#475569" />{text}</span>;
  return <div className="flex flex-wrap gap-x-6 gap-y-1.5 px-4 py-2.5 text-xs text-slate-500">{one('Pull Rule', 'pull', 'stock')}{one('Push Rule', 'push', 'stock')}{one('Trigger Another Rule', 'pull', 'rule')}{one('Trigger Another Rule If No Stock', 'pull', 'else')}{icon('Buy', 'buy')}{icon('Manufacture', 'make')}</div>;
}
function suChoice(d, id) {                    // the id of a variant or of a product; archived ones too
  const v = d.products.find((p) => p.id === id), kin = d.products.filter((p) => p.product === (v ? v.product : id)), live = kin.filter((p) => p.active || p === v), all = live.length ? live : kin;
  if (!all.length) return null;
  const words = (n) => String(n).slice(0, -1).split('(').slice(1).join('(').split(', '), rows = all.map((p) => words(p.name)), same = rows[0].map((w, i) => rows.every((r) => r[i] === w));
  const list = all.map((p, i) => ({ id: p.id, name: p.name, short: (rows[i].filter((w, j) => !same[j]).join(', ') || p.name) + (live.length && !p.active ? ' (archived)' : '') })), one = v || (all.length === 1 ? all[0] : null);
  return { key: one ? one.id : id, ids: one ? [one.id] : all.map((p) => p.id), product: all[0].product, cat: all[0].cat, name: all.length === 1 ? all[0].name : all[0].title, one: one ? one.id : '', kin: list, old: v ? !v.active : !live.length };
}
function SuScreen({ mobile }) {
  const box = useRef(null), asked = useRef(0), paint = useRef({}), start = useMemo(sfStart, []), [width, setWidth] = useState(mobile ? 390 : 1280), [data, setData] = useState(null), [item, setItem] = useState(SU_NONE), [pick, setPick] = useState(null), [busy, setBusy] = useState(true), [error, setError] = useState('');
  const [codes, setCodes] = useState(null), [chosen, setChosen] = useState([]), [say, setSay] = useState(null), [wrong, setWrong] = useState(false), narrow = width < 760;
  srFit(box, setWidth);
  async function load(id, again) {            // id = another product; again = read routes and rules afresh too
    const turn = ++asked.current; setBusy(true); setError(''); setSay(null);
    try {
      const d = again || !data ? await suLoad() : data, c = id ? suChoice(d, id) : null, it = c ? await suItem(c) : SU_NONE;
      if (turn !== asked.current) return;
      setData(d); setPick(c); setItem(it); setWrong(!!id && !c);
    } catch (e) { if (turn === asked.current) setError(e && e.sr ? e.message.replace('the stock figures', 'the products').replace('these records', 'the routes') : 'The routes could not be read. Check the connection, or ask an administrator whether you may see routes and rules.'); }
    if (turn === asked.current) setBusy(false);
  }
  useEffect(() => { load(start.product, true); }, []);
  const auto = useMemo(() => {                // without a choice: the warehouse of the address, else the one that holds most of the product, else the first
    if (!data) return [];
    const asks = start.house.split(',').map((x) => x.trim()).filter(Boolean), named = data.houses.filter((h) => asks.includes(h.code) || asks.includes(h.id)); if (named.length) return named.map((h) => h.id);
    const sum = data.houses.map((h) => [h.id, item.stock.filter((s) => srIn(s.at, h.code)).reduce((t, s) => t + s.n, 0)]), best = sum.reduce((m, x) => (x[1] > m[1] ? x : m), ['', 0]);
    return best[0] ? [best[0]] : data.houses.slice(0, 1).map((h) => h.id);
  }, [data, item]);
  const on = codes || auto, houses = data ? data.houses.filter((h) => on.includes(h.id)) : [], service = !!item.kind && item.kind !== SR.key.goods;
  const pic = useMemo(() => { const p = data && houses.length && !service ? suPicture(data, item, houses, chosen) : { places: [], rows: [] }; suPaint(p.rows, paint.current); return p; }, [data, item, on.join(), chosen.join()]);
  const where = houses.length === 1 ? houses[0].name : houses.length + ' warehouses', kin = pick ? (pick.one ? pick.kin.filter((k) => k.id === pick.one) : pick.kin) : [];
  const again = <button onClick={() => load(pick ? pick.one || pick.product : '', true)} disabled={busy} title="Read routes and rules again" className="ml-auto h-8 px-2 rounded text-slate-500 hover:bg-slate-100 whitespace-nowrap tabular-nums flex items-center gap-1.5 disabled:opacity-60"><span className={busy ? 'animate-spin inline-flex' : 'inline-flex'}><LucideIcon name="RefreshCw" size="14" /></span>{busy ? 'Reading…' : data ? data.at : ''}</button>;
  return (
    <div ref={box} className="h-screen min-h-[420px] relative flex flex-col bg-white text-slate-800 text-[13px] overflow-hidden">
      <div className="shrink-0 flex flex-wrap items-center gap-2 px-3 pt-2.5 pb-2 border-b border-slate-200">
        {data && <SfFind data={data} onPick={(id) => load(id)} narrow={narrow} />}
        {narrow && again}
        {data && narrow && <div className="basis-full h-0"></div>}
        {data && <SuMany label="Choose a warehouse" many="warehouses" value={on} onChange={setCodes} options={data.houses.slice().sort((a, b) => a.name.localeCompare(b.name)).map((h) => [h.id, h.name])} />}
        {data && <SuMany label="Specific routes" many="specific routes" value={chosen} onChange={setChosen} options={data.routes.filter((r) => r.sale).map((r) => [r.id, r.name])} right={narrow} />}
        {!narrow && again}
      </div>
      {error && <div className="shrink-0 px-3 py-2 bg-red-50 text-red-700 flex items-center gap-3"><span>{error}</span><button onClick={() => load(pick ? pick.one || pick.product : start.product, true)} className="underline">Try again</button></div>}
      {!data && busy && <div className="p-3 space-y-2">{[...Array(7)].map((x, i) => <div key={i} className="h-9 rounded bg-slate-100 animate-pulse"></div>)}</div>}
      {data && (
        <div className={'min-h-0 flex flex-col ' + (narrow ? 'flex-1 overflow-y-auto pb-24 ' : '') + (busy ? 'opacity-60' : '')}>
          {wrong && <div className="shrink-0 mx-3 mt-3 px-3 py-2 rounded bg-amber-50 text-amber-800">This product was not found.</div>}
          <div className={'shrink-0 py-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 ' + (narrow ? 'px-3' : 'px-4')}>
            {pick ? <button onClick={() => srOpen('product', pick.product)} title="Open the product" className="text-left text-base font-semibold text-slate-900 hover:text-[#1677FF] break-words">{pick.name}</button> : <span className="text-base font-semibold">Every product</span>}
            {pick && pick.old && <span className="text-xs px-1.5 rounded bg-slate-100 text-slate-500">Archived</span>}
            {pick && pick.kin.length > 1 && <SrPick label={'All ' + pick.kin.length + ' variants'} value={pick.one} options={pick.kin.map((k) => [k.id, k.short])} onPick={(id) => load(id || pick.product)} />}
            {!pick && <span className="text-slate-500">The routes of {houses.length ? where : 'the warehouses'}. Search a product to add its own.</span>}
          </div>
          {service ? <div className="px-4 pb-6 text-slate-500">This is not a stored product: no goods move, so it has no route.</div>
            : !houses.length ? <div className="px-4 pb-6 text-slate-500">Choose at least one warehouse to see the routes.</div>
            : !pic.rows.length ? <div className="px-4 pb-6 text-slate-500">No route applies in {where}. Routes are set on the product, on its category or on the warehouse.</div>
            : narrow ? <SuList d={data} pic={pic} item={item} kin={kin} />
            : <SuPicture d={data} pic={pic} item={item} kin={kin} width={width} say={say} setSay={setSay} />}
        </div>)}
      {data && !narrow && pic.rows.length > 0 && (
        <div className="shrink-0">
          <div className="px-4 h-10 flex items-center border-b border-slate-100">{say ? <span className="truncate"><b className="font-semibold">{say.name}</b><span className="text-slate-400"> · </span>{suSay(say)}</span> : <span className="text-slate-400">Point at a line to read what its rule does, click it to open the rule.</span>}</div>
          <SuLegend />
        </div>)}
    </div>);
}
