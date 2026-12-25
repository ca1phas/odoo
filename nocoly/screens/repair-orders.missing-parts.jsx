function MissingParts({ formData, env }) {
  // Which parts of this repair are missing, and when do they arrive? The same work as Transfers › Product Availability, for the parts transfer of the repair: change both together.
  // Worked out in the browser from the free stock and the open operations of the same products.
  // Nothing is stored and no workflow runs. Goods go to the operations in the order of their dates.
  const MOVE = '6ac3228d6f62fbbb4fe6e613', STOCK = '6ac323b20e590eb436fe2e1c', VARIANT = '6aa90c161204328eb1af1b82', UNIT = '6aa8d14d4a73a3142152d3f6', LOT = '6ac3227691143e1169ecc09f';
  const M = { transfer: '6ac327555e337edf2bf1bf5c', product: '6ac327555e337edf2bf1bf62', unit: '6ac327555e337edf2bf1bf66', demand: '6ac322a60e590eb436fe2d92', quantity: '6ac322a60e590eb436fe2d93',
    state: '6ac322a60e590eb436fe2d95', date: '6ac322a60e590eb436fe2d96', from: '6ac327555e337edf2bf1bf4c', to: '6ac327555e337edf2bf1bf48', final: '6ac327555e337edf2bf1bf4a' };
  const Q = { product: '6ac3276091143e1169ecc22d', location: '6ac3276091143e1169ecc225', free: '6ac323b70e590eb436fe2e2a', lot: '6ac3276091143e1169ecc227' }, L = { product: '6ac327550e590eb436fe2f76', removal: '6ac322ae6f62fbbb4fe6e627' };
  const OPEN = ['ff0416ef-1704-40e2-bb10-2986f3d4c109', '04ccb09a-47a4-41c0-a1c4-7fb70cc49bc8', 'ff0efd4d-21aa-4916-b3db-1149ca11dbff', '74350cd8-4063-49a5-a11b-5f091c3a9887'];
  const val = (k) => String(((env[k] && formData[env[k]]) || {}).value || '');
  const num = (v) => parseFloat(v || 0) || 0;
  const one = (v) => { try { return JSON.parse(v || '[]')[0] || {}; } catch (e) { return {}; } };
  const top = (v) => String(one(v).name || '').split('/')[0];
  const day = (d) => new Date(String(d).replace(' ', 'T')).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' });
  const plain = (n) => String(Math.round(n * 1000) / 1000);
  const linked = (env.transfer && formData[env.transfer] || {}).value, id = one(typeof linked === 'string' ? linked : JSON.stringify(linked || [])).sid || '', planned = val('scheduled');
  // Goods past their removal date are not given to a transfer, so they do not count (as Odoo): the later one of now and the planned time decides.
  const two = (n) => String(n).padStart(2, '0'), at = new Date();
  const clock = at.getFullYear() + '-' + two(at.getMonth() + 1) + '-' + two(at.getDate()) + ' ' + two(at.getHours()) + ':' + two(at.getMinutes());
  const until = planned.slice(0, 16) > clock ? planned.slice(0, 16) : clock;
  const [res, setRes] = useState(null);

  async function rows(worksheetId, filterControls) {
    const r = await window.parent.mdyAPI('Worksheet', 'GetFilterRows', { worksheetId, viewId: '', pageSize: 500, pageIndex: 1, searchType: 1, status: 1, keyWords: '', filterControls, sortControls: [] });
    if (!r || r.resultCode !== 1) throw new Error('not readable');
    return r.data || [];
  }
  const relIn = (controlId, values) => ({ controlId, dataType: 29, spliceType: 1, filterType: 24, values });
  const isOpen = { controlId: M.state, dataType: 11, spliceType: 1, filterType: 2, values: OPEN };

  async function work() {
    const mine = await rows(MOVE, [relIn(M.transfer, [id]), isOpen]);
    const short = mine.filter((m) => num(m[M.demand]) - num(m[M.quantity]) > 1e-6);
    if (!mine.length) return { kind: 'none' };
    if (!short.length) return { kind: 'ok', items: [] };
    const products = [...new Set(short.map((m) => one(m[M.product]).sid))].filter(Boolean);
    const past = { controlId: L.removal, dataType: 16, spliceType: 1, filterType: 35, dateRange: 18, value: until };
    const [old, stock, others, units, ...goods] = await Promise.all([rows(LOT, [relIn(L.product, products), past]).catch(() => []), rows(STOCK, [relIn(Q.product, products)]), rows(MOVE, [relIn(M.product, products), isOpen]), rows(UNIT, []),
      ...products.map((p) => window.parent.mdyAPI('Worksheet', 'GetRowDetail', { worksheetId: VARIANT, rowId: p, getType: 1 }))]);
    const size = {}, base = {}, tracked = {}, removed = new Set(old.map((l) => l.rowid));
    units.forEach((u) => { size[u.rowid] = num(u['6aa8d19a4a22ad87b728cb79']) || 1; });
    products.forEach((p, i) => { let d = {}; try { d = JSON.parse(goods[i].rowData || '{}'); } catch (e) { d = {}; } base[p] = num(d['6b2a24cd60452c88e554f910']) || 1; tracked[p] = String(d['6b10c350050e3b2a11cdfb9e']) === '1'; });
    const items = [];
    for (const p of products) {
      if (!tracked[p]) continue;   // services and goods that are not counted are always there
      const same = others.filter((m) => one(m[M.product]).sid === p).sort((a, b) => String(a[M.date]).localeCompare(String(b[M.date])) || String(a.ctime).localeCompare(String(b.ctime)));
      const left = (m) => (num(m[M.demand]) - num(m[M.quantity])) * (size[one(m[M.unit]).sid] || 1) / base[p];
      const house = top(short.find((m) => one(m[M.product]).sid === p)[M.from]);
      const inside = (v) => top(v) === house, goal = (m) => (one(m[M.final]).sid ? m[M.final] : m[M.to]);
      const supply = [{ when: '', n: stock.filter((s) => one(s[Q.product]).sid === p && inside(s[Q.location]) && !removed.has(one(s[Q.lot]).sid)).reduce((t, s) => t + num(s[Q.free]), 0) }]
        .concat(same.filter((m) => !inside(m[M.from]) && inside(goal(m))).map((m) => ({ when: String(m[M.date] || ''), n: num(m[M.demand]) * (size[one(m[M.unit]).sid] || 1) / base[p] })));
      const wants = same.filter((m) => inside(m[M.from]) && (!inside(goal(m)) || one(m[M.transfer]).sid === id) && left(m) > 1e-6);
      let need = 0, gone = 0, late = '';
      for (const m of wants) {
        let n = left(m); const own = one(m[M.transfer]).sid === id; if (own) need += n;
        for (const s of supply) { if (n <= 1e-6) break; const t = Math.min(n, Math.max(s.n, 0)); if (t > 0) { s.n -= t; n -= t; if (own && s.when > late) late = s.when; } }
        if (own && n > 1e-6) gone += n;
      }
      if (gone > 1e-6) items.push({ p, name: one(short.find((m) => one(m[M.product]).sid === p)[M.product]).name, bad: true, text: plain(gone) + ' missing' });
      else if (late) items.push({ p, name: one(short.find((m) => one(m[M.product]).sid === p)[M.product]).name, when: late, text: plain(need) + ' on ' + day(late) });
    }
    const bad = items.some((x) => x.bad), when = items.map((x) => x.when || '').sort().pop() || '';
    return { kind: bad ? 'bad' : when ? 'later' : 'ok', when, items: items.sort((a, b) => (b.bad ? 1 : 0) - (a.bad ? 1 : 0)) };
  }
  useEffect(() => {
    let on = true;
    if (!id) return undefined;
    work().then((r) => on && setRes(r)).catch(() => on && setRes({ kind: 'none' }));
    return () => { on = false; };
  }, [id, val('state'), val('changed')]);

  if (!res) return <div className="text-sm text-gray-400">Checking the stock…</div>;
  if (res.kind === 'none') return <div className="text-sm text-gray-400">-</div>;
  const now = new Date(), today = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');
  const overdue = res.kind === 'later' && res.when.slice(0, 10) < today;          // should have arrived already
  const tooLate = res.kind === 'later' && !overdue && planned && res.when.slice(0, 10) > planned.slice(0, 10);
  const color = res.kind === 'ok' ? '#389e0d' : res.kind === 'later' && !tooLate && !overdue ? '#d46b08' : '#cf1322';
  const text = res.kind === 'ok' ? 'Available' : res.kind === 'bad' ? 'Not available' : 'Expected ' + day(res.when) + (overdue ? ', overdue' : tooLate ? ', after the scheduled date' : '');
  const list = res.items.slice(0, 2);
  return (
    <div className="text-sm leading-5">
      <div className="flex items-center gap-2 font-medium" style={{ color }}><span className="inline-block w-2 h-2 rounded-full" style={{ background: color }} />{text}</div>
      {list.map((x) => <div key={x.p} className="text-xs text-gray-500 truncate" title={x.name + ': ' + x.text}>{x.name}: {x.text}</div>)}
      {res.items.length > 2 && <div className="text-xs text-gray-400">and {res.items.length - 2} more</div>}
    </div>
  );
}
