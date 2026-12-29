function StockReport({ formData, env }) {
  // Inventory > Reporting: the record "Stock" of the sheet Stock Report shows the list of all products, the record "Forecast" the forecast of one product, the record "Product Routes" the picture of its routes.
  // The figures are added up live by HAP's chart service (srAsk) as the signed-in user. Nothing is stored and no workflow runs, except when somebody presses Reserve or Unreserve.
  // Keep this component as the first declaration of the file: the runtime renames the first declared name to FreeField.
  const mobile = !!(env && env.isMobile), name = env && env.title && formData && formData[env.title] ? formData[env.title].value : '';
  return name === 'Forecast' ? <SfScreen mobile={mobile} /> : name === 'Product Routes' ? <SuScreen mobile={mobile} /> : <SrScreen mobile={mobile} />;
}

// for every product what is on hand, free, coming and going, and what it is worth; for all warehouses, one warehouse or one location with everything below it
function SrScreen({ mobile }) {
  const box = useRef(null), asked = useRef(0);
  const [width, setWidth] = useState(mobile ? 390 : 1280), [data, setData] = useState(null), [busy, setBusy] = useState(true), [error, setError] = useState('');
  const [scope, setScope] = useState({ house: '', place: '' }), [cat, setCat] = useState(''), [quick, setQuick] = useState('all'), [find, setFind] = useState('');
  const [sort, setSort] = useState({ by: '', down: false }), [page, setPage] = useState(0), [cols, setCols] = useState({ cat: false, fore: false }), [byProduct, setByProduct] = useState(false);
  const [unfolded, setUnfolded] = useState({}), [open, setOpen] = useState(null);
  const narrow = width < 760;

  async function load() {
    const no = ++asked.current;
    setBusy(true); setError('');
    try { const d = await srLoad(); if (no === asked.current) setData(d); }
    catch (e) { if (no === asked.current) setError(srWords(e)); }
    if (no === asked.current) setBusy(false);
  }
  useEffect(() => { load(); }, []);
  srFit(box, setWidth);
  useEffect(() => { setPage(0); }, [scope, cat, quick, find, sort, byProduct]);

  const all = useMemo(() => (data ? srRows(data, scope) : []), [data, scope]);
  const looked = useMemo(() => {
    const words = find.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return words.length ? all.filter((r) => words.every((w) => r.look.includes(w))) : all;
  }, [all, find]);
  const now = looked.filter((r) => r.active), old = looked.filter((r) => !r.active && !srZero(r.onhand));
  const inQuick = { all: now, stock: now.filter((r) => r.onhand > 0.004), short: now.filter((r) => r.fore < -0.004), old };
  const picked = inQuick[quick] || now, many = (list) => (byProduct ? new Set(list.map((r) => r.product)).size : list.length);
  const tree = useMemo(() => srTree(picked), [looked, quick]);
  const rows = useMemo(() => srSort(srGroup(picked.filter((r) => !cat || r.cat === cat || r.cat.startsWith(cat + ' / ')), byProduct), sort), [looked, quick, cat, byProduct, sort]);
  const sum = useMemo(() => srSum(rows), [rows]);
  const pages = Math.max(1, Math.ceil(rows.length / SR.pageSize)), shown = rows.slice(page * SR.pageSize, (page + 1) * SR.pageSize);
  const showFore = cols.fore || quick === 'short' || sort.by === 'fore';
  const houses = data ? data.houses : [], where = scope.place || (houses.find((h) => h.code === scope.house) || {}).name || 'All Warehouses';
  const pickHouse = (code) => setScope({ house: code, place: '' });
  const pickPlace = (path) => setScope(path ? { house: (houses.find((h) => path === h.code || path.startsWith(h.code + '/')) || {}).code || '', place: path } : { ...scope, place: '' });
  const places = useMemo(() => (data ? data.places.filter((p) => !scope.house || p.startsWith(scope.house + '/')) : []), [data, scope.house]);
  const chips = [['all', 'All', ''], ['stock', 'In stock', 'On hand is above 0'], ['short', 'Short', 'More goes out than there is and comes in'], ['old', 'Archived', 'Archived products that still have stock']].filter((c) => c[0] !== 'old' || old.length || quick === 'old');
  const heads = [['name', 'Product'], cols.cat && ['cat', 'Category'], data && data.money && ['cost', 'Unit Cost'], data && data.money && ['value', 'Total Value'], ['onhand', 'On Hand'], ['free', 'Free'], ['inc', 'Incoming'], ['out', 'Outgoing'], showFore && ['fore', 'Forecasted'], ['unit', 'Unit']].filter(Boolean);
  const isNum = (k) => !['name', 'cat', 'unit'].includes(k);
  const click = (k) => setSort(sort.by !== k ? { by: k, down: isNum(k) } : sort.down === isNum(k) ? { by: k, down: !sort.down } : { by: '', down: false });
  const cell = (r, k) => (k === 'cost' ? (r.cost === null ? '' : srMoney(r.cost)) : k === 'value' ? (r.kit ? '' : srMoney(r.value)) : srNum(r[k]));
  const line = (r, inner) => (
    <tr key={r.id} onClick={() => (r.kids ? setUnfolded({ ...unfolded, [r.id]: !unfolded[r.id] }) : setOpen({ row: r, tab: 'places' }))} className={'group border-b border-slate-100 cursor-pointer hover:bg-[#F2F8FF] ' + (open && open.row.id === r.id ? 'bg-[#E8F3FF]' : '')}>
      <td className={'py-1.5 pr-2 w-full max-w-0 ' + (inner ? 'pl-9' : 'pl-3')}>
        <div className="flex items-center gap-1.5 min-w-0">
          {r.kids && <LucideIcon name={unfolded[r.id] ? 'ChevronDown' : 'ChevronRight'} size="14" />}
          {r.star && <span className="text-amber-500 text-xs" title="Favourite">★</span>}
          <span className="line-clamp-2 break-words leading-[17px] text-slate-800" title={r.name}>{r.name}</span>
          {r.kit && <span className="shrink-0 text-[11px] leading-4 px-1.5 rounded bg-slate-100 text-slate-500" title="A kit has no stock of its own: the figures come from its components and are not in the totals">Kit</span>}
          {r.kids && <span className="shrink-0 text-xs text-slate-400">{r.kids.length} variants</span>}
        </div>
      </td>
      {cols.cat && <td className="py-1.5 px-2 text-slate-500 truncate max-w-[130px]" title={r.cat}>{r.cat}</td>}
      {heads.filter((h) => isNum(h[0])).map((h) => <td key={h[0]} className={'py-1.5 px-2 text-right tabular-nums whitespace-nowrap ' + (r[h[0]] < -0.004 ? 'text-red-600' : srZero(r[h[0]]) ? 'text-slate-400' : h[0] === 'onhand' ? 'text-slate-900 font-medium' : 'text-slate-700')}>{cell(r, h[0])}</td>)}
      <td className="py-1.5 px-2 text-slate-500 whitespace-nowrap">{r.unit}</td>
      <td className="py-1 pr-2 whitespace-nowrap text-right">{!r.kids && SR.tabs.filter((t) => srFits(t, r)).map((t) => (
        <button key={t[0]} title={t[1]} aria-label={t[1] + ': ' + r.name} onClick={(e) => { e.stopPropagation(); setOpen({ row: r, tab: t[0] }); }} className="p-1 rounded text-slate-400 hover:text-[#1677FF] hover:bg-white"><LucideIcon name={t[2]} size="15" /></button>))}</td>
    </tr>);

  const again = <button onClick={load} disabled={busy} title="Read the figures again" className="h-8 px-2 rounded text-slate-500 hover:bg-slate-100 whitespace-nowrap tabular-nums flex items-center gap-1.5 disabled:opacity-60"><span className={busy ? 'animate-spin inline-flex' : 'inline-flex'}><LucideIcon name="RefreshCw" size="14" /></span>{busy ? 'Reading…' : data ? data.at : ''}</button>;
  return (
    <div ref={box} className="h-screen min-h-[420px] relative flex flex-col bg-white text-slate-800 text-[13px] overflow-hidden">
      <div className="shrink-0 flex flex-wrap items-center gap-2 px-3 pt-2.5 pb-2 border-b border-slate-200">
        <div className={'relative ' + (narrow ? 'flex-1' : 'w-64')}>
          <input value={find} onChange={(e) => setFind(e.target.value)} placeholder="Search product, reference or barcode" aria-label="Search" className="w-full h-8 pl-3 pr-7 rounded border border-slate-300 outline-none focus:border-[#1677FF]" />
          {find && <button onClick={() => setFind('')} aria-label="Clear the search" className="absolute right-1.5 top-1.5 p-0.5 text-slate-400 hover:text-slate-700"><LucideIcon name="X" size="15" /></button>}
        </div>
        {narrow && again}
        <div className={narrow ? 'w-full flex gap-2' : ''}>
          {narrow && <SrPick label="Warehouse" all="All Warehouses" value={scope.house} onPick={pickHouse} options={houses.map((h) => [h.code, h.name, h.stocked])} />}
          <SrPick label={narrow ? 'Location' : 'All Locations'} all="All Locations" value={scope.place} onPick={pickPlace} options={places.map((p) => [p, p])} side={narrow ? 'middle' : ''} />
          {narrow && <SrPick label="Category" all="All Categories" value={cat} onPick={setCat} options={tree.map((t) => [t.path, t.path, t.n])} side="right" />}
        </div>
        <div className="flex items-center gap-1 overflow-x-auto" style={{ scrollbarWidth: 'none' }}>
          {chips.map((c) => <button key={c[0]} title={c[2]} onClick={() => setQuick(quick === c[0] ? 'all' : c[0])} className={'h-8 px-2.5 rounded whitespace-nowrap border ' + (quick === c[0] ? 'border-[#1677FF] bg-[#E8F3FF] text-[#1677FF]' : 'border-slate-200 text-slate-600 hover:border-slate-400')}>{c[1]} <b className={'font-semibold tabular-nums ' + (c[0] === 'short' && inQuick.short.length && quick !== 'short' ? 'text-red-600' : '')}>{data ? srCount(many(inQuick[c[0]])) : ''}</b></button>)}
        </div>
        {!narrow && <div className="flex items-center gap-1 ml-auto text-slate-500">
          <SrMenu title="Columns and grouping">
            <SrTick on={cols.cat} set={(v) => setCols({ ...cols, cat: v })}>Show the category</SrTick>
            <SrTick on={showFore} set={(v) => setCols({ ...cols, fore: v })}>Show the forecasted quantity</SrTick>
            <SrTick on={byProduct} set={setByProduct}>One line for each product, its variants inside</SrTick>
          </SrMenu>
          <button onClick={() => srGo(SR.atDate)} title="Stock on an earlier day" className="h-8 px-2 rounded hover:bg-slate-100 whitespace-nowrap">Inventory at Date</button>
          {again}
        </div>}
      </div>
      {error && <div className="shrink-0 px-3 py-2 bg-red-50 text-red-700 flex items-center gap-3"><span>{error}</span><button onClick={load} className="underline">Try again</button></div>}
      <div className="flex-1 min-h-0 flex">
        {!narrow && data && (
          <div className="w-48 shrink-0 border-r border-slate-200 overflow-y-auto py-2">
            <SrHead>Warehouses</SrHead>
            <SrSide on={!scope.house && !scope.place} go={() => pickHouse('')} n={srCount(data.stocked)}>All Warehouses</SrSide>
            {houses.map((h) => <SrSide key={h.code} on={scope.house === h.code} go={() => pickHouse(h.code)} n={h.stocked ? srCount(h.stocked) : ''} title={h.name + ' (' + h.code + '), products in stock: ' + h.stocked}>{h.name}</SrSide>)}
            <SrHead>Category</SrHead>
            <SrSide on={!cat} go={() => setCat('')} n={srCount(many(picked))}>All</SrSide>
            {tree.map((t) => <SrSide key={t.path} on={cat === t.path} go={() => setCat(cat === t.path ? '' : t.path)} n={srCount(t.n)} deep={t.deep} title={t.path}>{t.name}</SrSide>)}
          </div>)}
        <div className="flex-1 min-w-0 flex flex-col">
          {!data && busy && <div className="p-3 space-y-2">{[...Array(9)].map((x, i) => <div key={i} className="h-7 rounded bg-slate-100 animate-pulse"></div>)}</div>}
          {data && !rows.length && <div className="flex-1 flex flex-col items-center justify-center gap-2 text-slate-500"><span>{'No product here' + (find ? ' for “' + find + '”' : '') + ' (' + where + ')'}</span><button className="text-[#1677FF]" onClick={() => { setFind(''); setCat(''); setQuick('all'); setScope({ house: '', place: '' }); }}>Show all products</button></div>}
          {data && rows.length > 0 && !narrow && (
            <div className="flex-1 min-h-0 overflow-auto">
              <table className="w-full border-separate border-spacing-0">
                <thead><tr>{heads.map((h) => (
                  <th key={h[0]} className={'sticky top-0 z-10 bg-slate-50 border-b border-slate-200 font-medium text-slate-500 whitespace-nowrap ' + (isNum(h[0]) ? 'text-right px-2' : h[0] === 'name' ? 'text-left px-3 min-w-[180px]' : 'text-left px-2')} title={SR.hint[h[0]]}>
                    <button onClick={() => click(h[0])} className="h-9 hover:text-slate-800">{h[1]}{sort.by === h[0] ? (sort.down ? ' ↓' : ' ↑') : ''}</button></th>))}
                  <th className="sticky top-0 z-10 bg-slate-50 border-b border-slate-200"></th></tr></thead>
                <tbody>{shown.map((r) => [line(r), ...(r.kids && unfolded[r.id] ? r.kids.map((k) => line(k, true)) : [])])}</tbody>
                <tfoot><tr>{heads.map((h) => (
                  <td key={h[0]} className={'sticky bottom-0 bg-slate-50 border-t border-slate-200 py-2 font-semibold tabular-nums whitespace-nowrap ' + (h[0] === 'name' ? 'px-3 ' : 'px-2 ') + (isNum(h[0]) ? 'text-right ' + (sum[h[0]] < -0.004 ? 'text-red-600' : '') : 'text-left')}>
                    {h[0] === 'name' ? 'Total' : ['cost', 'cat', 'unit'].includes(h[0]) ? '' : h[0] === 'value' ? srMoney(sum.value) : srNum(sum[h[0]])}</td>))}
                  <td className="sticky bottom-0 bg-slate-50 border-t border-slate-200"></td></tr></tfoot>
              </table>
            </div>)}
          {data && rows.length > 0 && narrow && (
            <div className="flex-1 min-h-0 overflow-y-auto pb-24">
              {data.money && <div className="px-3 py-2 bg-slate-50 border-b border-slate-200 flex justify-between"><span className="text-slate-500">Total Value</span><b className="tabular-nums">{SR.currency + ' ' + srMoney(sum.value)}</b></div>}
              {shown.map((r) => (
                <button key={r.id} onClick={() => setOpen({ row: r, tab: 'places' })} className="w-full text-left px-3 py-2.5 border-b border-slate-100 active:bg-[#F2F8FF]">
                  <div className="flex justify-between gap-3"><span className="min-w-0 break-words">{r.star && <span className="text-amber-500">★ </span>}{r.name}{r.kit && <span className="ml-1.5 text-[11px] px-1.5 rounded bg-slate-100 text-slate-500">Kit</span>}</span>
                    <span className={'shrink-0 font-semibold tabular-nums ' + (r.onhand < -0.004 ? 'text-red-600' : '')}>{srNum(r.onhand)} <span className="font-normal text-slate-500">{r.unit}</span></span></div>
                  <div className="mt-0.5 flex flex-wrap gap-x-3 text-xs text-slate-500 tabular-nums"><span>Free {srNum(r.free)}</span>{!srZero(r.inc) && <span>In {srNum(r.inc)}</span>}{!srZero(r.out) && <span>Out {srNum(r.out)}</span>}{!(srZero(r.inc) && srZero(r.out)) && <span className={r.fore < -0.004 ? 'text-red-600' : ''}>Forecast {srNum(r.fore)}</span>}</div>
                </button>))}
            </div>)}
          {data && rows.length > 0 && (
            <div className={'shrink-0 flex items-center gap-2 px-3 h-10 border-t border-slate-200 text-slate-500 ' + (narrow ? 'justify-center' : '')}>
              {!narrow && <span className="truncate">{where + (cat ? ' · ' + cat : '')}</span>}
              <div className={'flex items-center gap-1 tabular-nums whitespace-nowrap ' + (narrow ? '' : 'ml-auto')}>
                <span>{srCount(page * SR.pageSize + 1) + '–' + srCount(Math.min(rows.length, (page + 1) * SR.pageSize)) + ' of ' + srCount(rows.length) + (byProduct ? ' products' : '')}</span>
                <button aria-label="Earlier products" disabled={!page} onClick={() => setPage(page - 1)} className="p-1.5 rounded hover:bg-slate-100 disabled:opacity-30"><LucideIcon name="ChevronLeft" size="16" /></button>
                <button aria-label="More products" disabled={page >= pages - 1} onClick={() => setPage(page + 1)} className="p-1.5 rounded hover:bg-slate-100 disabled:opacity-30"><LucideIcon name="ChevronRight" size="16" /></button>
              </div>
            </div>)}
        </div>
      </div>
      {open && <SrPanel key={open.row.id} row={(all.find((r) => r.id === open.row.id) || open.row)} tab={open.tab} setTab={(tab) => setOpen({ ...open, tab })} close={() => setOpen(null)} data={data} scope={scope} where={where} narrow={narrow} changed={load} show={(id, tab) => { const r = all.find((x) => x.id === id); if (r) setOpen({ row: r, tab }); }} />}
    </div>);
}

// ---- ids: to be set again when the app is copied to a customer (TRANSFER-TO-CUSTOMER.md) ----
const SR = {
  app: '6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9', currency: 'RM', pageSize: 80,
  atDate: '6afc10251b3327feb21353f7/6afc10386e43cc3f393393a0',                              // group / page "Inventory at Date"
  sheet: { variant: '6aa90c161204328eb1af1b82', stock: '6ac323b20e590eb436fe2e1c', move: '6ac3228d6f62fbbb4fe6e613', line: '6ac323960e590eb436fe2dd9', transfer: '6ac303825e337edf2bf1b7b4',
    house: '6ac3227b896787ba363048f6', place: '6ac322810e590eb436fe2d65', bill: '6b200b77050e3b2a11d0d347', part: '6b200b8a6833155b66a63a1a', rule: '6ac325100e590eb436fe2eff',
    product: '6aa8ea0c4a22ad87b728cf0b', type: '6ac3228791143e1169ecc0aa', order: '6ab09897e43d174ab3752d7b', orderLine: '6ab0c740e43d174ab37535b2', buy: '6b1fa8816833155b66a6260a', buyLine: '6b1fa8ada62994a5e39a2c66', make: '6b200bba6833155b66a63a2e', makePart: '6b2b281ebb0a1fd6d9c2763d',
    route: '6ac3222e5e337edf2bf1bdda', stockRule: '6ac324096f62fbbb4fe6e66e', category: '6aaa60e17d58b0f44930f052', putaway: '6ac324486f62fbbb4fe6e68f' },
  view: { variant: '6aa90c161204328eb1af1b86', stock: '6ac323b20e590eb436fe2e20', transfer: '6ac303825e337edf2bf1b7b8', rule: '6ac325100e590eb436fe2f03', line: '6ac323960e590eb436fe2ddd',
    order: '6ab09897e43d174ab3752d7f', buy: '6b1fa8816833155b66a6260e', make: '6b200bba6833155b66a63a32', product: '6aa8eadd1204328eb1af105b',
    route: '6ac3222e5e337edf2bf1bdde', stockRule: '6ac324096f62fbbb4fe6e672', place: '6ac322810e590eb436fe2d69', putaway: '6ac324486f62fbbb4fe6e693' },
  f: {
    vKey: '6b15193a050e3b2a11cebea2', vProduct: '6aa90c7d4a22ad87b728e9f0', vName: '6aa90cd04720c515252bf923', vRef: '6aa90c161204328eb1af1b83', vBarcode: '6aa90c161204328eb1af1b84', vCategory: '6b2a31094c38d63d3e7ead50',
    vUnit: '6aa90c9f4a22ad87b728e9fa', vStar: '6aa90c69f363582dd37a6227', vActive: '6aa90c69f363582dd37a622e', vStorable: '6b10c350050e3b2a11cdfb9e', vCost: '6aa90c69f363582dd37a6229', vFactor: '6b2a24cd60452c88e554f910',
    sProduct: '6ac3276091143e1169ecc22d', sPlace: '6ac3276091143e1169ecc225', sLot: '6ac3276091143e1169ecc227', sPack: '6ac3276091143e1169ecc22b', sOwner: '6ac3276091143e1169ecc229', sOnHand: '6ac323b70e590eb436fe2e28',
    sReserved: '6ac323b70e590eb436fe2e29', sFree: '6ac323b70e590eb436fe2e2a', sExpired: '6b31900260452c88e55b40b3', sValue: '6b18eae07b41a95eb7215885',
    mProduct: '6ac327555e337edf2bf1bf62', mFrom: '6ac327555e337edf2bf1bf4c', mTo: '6ac327555e337edf2bf1bf48', mFinal: '6ac327555e337edf2bf1bf4a', mBase: '6b2b357c4c38d63d3e7fe2f0', mState: '6ac322a60e590eb436fe2d95',
    mQty: '6ac322a60e590eb436fe2d92', mHas: '6ac322a60e590eb436fe2d93', mDate: '6ac322a60e590eb436fe2d96', mReserve: '6ac326446f62fbbb4fe6e721', mOrigin: '6ac322a60e590eb436fe2d98', mTransfer: '6ac327555e337edf2bf1bf5c', mUnit: '6ac327555e337edf2bf1bf66', mFactor: '6b2a0c393c113f17705ed6fe',
    mUrgent: '6b30161cee32e0febcf5cfa6', mBefore: '6ac327555e337edf2bf1bf51', mDelivered: '6b3351a960452c88e55e65f4', mRaw: '6b200bc17b41a95eb722be58', mMade: '6b200bc17b41a95eb722be5a', mBuy: '6b1fcae8050e3b2a11d0c4ad', mPartner: '6ac327555e337edf2bf1bf5a',
    sRemoval: '6b10cd53a62994a5e396e9c0', gExpires: '6b22286aa62994a5e39b8fae', tName: '6ac313b75e337edf2bf1ba04', tSale: '6ac313b75e337edf2bf1ba17', tUrgent: '6ac324270e590eb436fe2e78', yHouse: '6ac327605e337edf2bf1bff2',
    oProduct: '6ab0c864e43d174ab37535f8', oOrder: '6ab0c740e43d174ab37535b1', oSold: '6b2ba4c460452c88e557fabf', oState: '6ab2cb9d805aef7032e32a68', aName: '6ab0a141805aef703286cf7f', aHouse: '6afb1a217b4a28f4aa6748f4',
    qProduct: '6b1fa8ae6833155b66a6261c', qOrder: '6b1fa8d9a62994a5e39a2c82', qUnit: '6b1fa8ae6833155b66a6261f', qQty: '6b1fa8ae6833155b66a6261e', qFactor: '6b2a1f53bb0a1fd6d9c16d25', qProductFactor: '6b2bad04ee32e0febcf2c054', qState: '6b1fda2ca62994a5e39a35a6',
    uName: '6b1fa881a62994a5e39a2c20', uType: '6b221efd7b41a95eb723bcee', kProduct: '6b200bba6833155b66a63a3a', kName: '6b200bba6833155b66a63a38', kFrom: '6b200bba6833155b66a63a49', kTo: '6b200bba6833155b66a63a4b', kUnit: '6b200bba6833155b66a63a3f',
    kQty: '6b200bba6833155b66a63a3e', kFactor: '6b2e311f60452c88e55a5844', kProductFactor: '6b2e311f60452c88e55a5845', kState: '6b200bba6833155b66a63a39', nProduct: '6b2b28234c38d63d3e7f9a58', nOrder: '6b2b28234c38d63d3e7f9a56', nUnit: '6b2b28234c38d63d3e7f9a5b',
    nQty: '6b2b28234c38d63d3e7f9a5a', nFactor: '6b2e30c1ee32e0febcf52818', nProductFactor: '6b2e30c1ee32e0febcf52817', nState: '6b2b28263c113f17705febc0',
    hName: '6ac322a5896787ba36304902', hCode: '6ac322a5896787ba36304903', hActive: '6ac322a5896787ba36304904', hMain: '6b30f1bc60452c88e55b2493',
    pPath: '6ac322a50e590eb436fe2d77', pKind: '6ac322a50e590eb436fe2d70', pActive: '6ac322a50e590eb436fe2d72', pEvery: '6ac322a50e590eb436fe2d74',
    bKey: '6b2b5e9360452c88e556ed59', bProduct: '6b200b777b41a95eb722be1b', bVariant: '6b200b777b41a95eb722be1d', bType: '6b200b777b41a95eb722be21', bQty: '6b200b777b41a95eb722be22', bOrder: '6b200b777b41a95eb722be25', bActive: '6b200b777b41a95eb722be26',
    cBill: '6b2b5e9c60452c88e556ed66', cType: '6b2e32b8bb0a1fd6d9c6ebc0', cProduct: '6b200b8a050e3b2a11d0d377', cUnit: '6b200b8a050e3b2a11d0d37b', cQty: '6b200b8a050e3b2a11d0d37a', cFactor: '6b2b5e9e60452c88e556ed68',
    lProduct: '6ac327555e337edf2bf1bfb8', lDate: '6ac3239c0e590eb436fe2dea', lRef: '6ac3239c0e590eb436fe2de3', lFrom: '6ac327555e337edf2bf1bfa8', lTo: '6ac327555e337edf2bf1bfa6', lLot: '6ac327555e337edf2bf1bfaa', lQty: '6ac3239c0e590eb436fe2de4', lUnit: '6ac327555e337edf2bf1bfba',
    lState: '6ac3239c0e590eb436fe2dec', lTransfer: '6ac327555e337edf2bf1bfb4',
    rProduct: '6ac3276c91143e1169ecc267', rPlace: '6ac3276c91143e1169ecc265', rMin: '6ac32516896787ba36304a81', rMax: '6ac32516896787ba36304a82', rOnHand: '6ac32516896787ba36304a88', rForecast: '6ac32516896787ba36304a89', rOrder: '6ac5a83f91143e1169ecfabb', rRoute: '6ac3276c91143e1169ecc26d',
    rTrigger: '6ac32516896787ba36304a83', rActive: '6ac32516896787ba36304a8e', rDue: '6b2a1f50bb0a1fd6d9c16d23', rName: '6ac32516896787ba36304a80',
    wName: '6ac3222f0e590eb436fe2cec', wActive: '6ac3222f0e590eb436fe2ced', wSeq: '6ac3222f0e590eb436fe2cee', wHouses: '6ac327670e590eb436fe2fd8', wSale: '6b253072ee32e0febcedc013', eName: '6aaa6336805aef7032866545', eRoutes: '6b250d9cee32e0febcedb694', gRoutes: '6b250d9e60452c88e553016e', gType: '6aa8ea161204328eb1af1017',
    xName: '6ac3240991143e1169ecc11c', xActive: '6ac3240991143e1169ecc11d', xKind: '6ac3240991143e1169ecc11e', xSeq: '6ac3240991143e1169ecc11f', xMethod: '6ac3240991143e1169ecc120', xDays: '6ac3240991143e1169ecc121', xAuto: '6ac3240991143e1169ecc125',
    xTo: '6ac327670e590eb436fe2fe4', xFrom: '6ac327670e590eb436fe2fe6', xType: '6ac327670e590eb436fe2fea', xWay: '6ac327670e590eb436fe2fec', xHouse: '6ac327670e590eb436fe2fee', yName: '6ac322a55e337edf2bf1bdea', yCode: '6ac322a55e337edf2bf1bdec', yActive: '6ac322a55e337edf2bf1bdf5', yTo: '6ac327605e337edf2bf1bfec',
    iActive: '6ac3244991143e1169ecc155', iSeq: '6ac3244991143e1169ecc156', iInto: '6ac327606f62fbbb4fe6e737', iStore: '6ac327606f62fbbb4fe6e739', iProduct: '6ac327606f62fbbb4fe6e73d',
  },
  key: {
    open: ['74350cd8-4063-49a5-a11b-5f091c3a9887', 'ff0416ef-1704-40e2-bb10-2986f3d4c109', '04ccb09a-47a4-41c0-a1c4-7fb70cc49bc8', 'ff0efd4d-21aa-4916-b3db-1149ca11dbff'],   // Waiting Another Operation, Waiting, Partially Available, Ready
    kit: '57baace2-1a32-43a3-8894-38f1bf39afd4', kinds: ['0dd190ef-13b5-416f-8ef0-cb9345fcdb6c', 'c9ff054a-02b0-428f-8409-0c7c7cbc0cb5'],                                                                     // locations: Internal, Transit
    lineDone: '74349f32-44c3-4958-918a-76e94e66c1de', draft: '39ae9791-c725-46dd-9dd9-1323eeabef2c', done: '970f8058-d510-473a-aaa6-790ff3cfdedd', urgent: '4de30017-2e86-4d52-bfc5-68f3a995c1b8', normal: '048e81fc-305b-45b8-b7e0-9c4fda3cfc79',
    quote: ['e43e8565-506a-47c9-9883-29aabeded2c0', '9dee5df2-d1d3-4382-aa22-37fedeabcba0'], rfq: ['471bb0aa-7888-41a0-b7db-724e16ecf9f4', 'a81da702-5b16-4874-8ff9-69cc6da89aeb', 'be6cad1e-61f6-47a0-82f4-15bce413470c'], makeDraft: '4dfdd124-39de-4fa5-b94b-d7c1090db781',
    vendorPlace: '35a503d2-af30-4db2-b0f5-c0e31d895567', makePlace: '1c99b243-7437-49ad-922c-8b9572ac73e5', customerPlace: '139be971-1b40-41e1-8905-f9e333ec7303', receipt: 'b32aec67-c27f-4170-9d65-e1c8a5e8228d', goods: '10ef80e0-9f19-4bca-b61d-6bdaee85f238', noStep: 'c256f9ea-82b0-4f87-a197-0115e1d76c1b',
    action: { 'b40a3e74-3ec3-493d-ada7-d14caf443261': 'pull', '0e1afead-688e-4777-a95e-abe96f14ed87': 'push', '8a66c901-1b9c-4fb4-ab1a-e6efb02ef2c3': 'both', '027521cf-fa1e-528d-a2fe-0127bf6d22ed': 'buy', '2b94cb1a-d137-5706-b22e-f7d165c21d12': 'make' },
    supply: { '95346d61-66e1-4ea7-973f-2c83949b268d': 'stock', '25a40a3f-ca0d-49ab-a8d4-486c69b0ce22': 'rule', 'fdc69d2a-45ad-494a-8ecc-5df243400587': 'else' },
  },
  state: { '74350cd8-4063-49a5-a11b-5f091c3a9887': 'waiting', 'ff0416ef-1704-40e2-bb10-2986f3d4c109': 'confirmed', '04ccb09a-47a4-41c0-a1c4-7fb70cc49bc8': 'partial', 'ff0efd4d-21aa-4916-b3db-1149ca11dbff': 'ready',
    '970f8058-d510-473a-aaa6-790ff3cfdedd': 'done', 'b8679c1c-9a44-4f34-8751-f6906ad30d9f': 'cancel', '39ae9791-c725-46dd-9dd9-1323eeabef2c': 'draft' },
  button: { reserve: '6ac5afa80e590eb436fe6394', unreserve: '6ac5b005896787ba363083a9' },
  hint: { free: 'On hand, less reserved, less goods past their removal date', inc: 'Open operations that bring goods into the chosen place', out: 'Open operations that take goods out of the chosen place', fore: 'On hand, plus incoming, less outgoing' },
  tabs: [['places', 'Locations', 'MapPin'], ['forecast', 'Forecast', 'TrendingUp'], ['rules', 'Replenishment', 'Repeat'], ['history', 'History', 'History']],
};

// ---- small helpers ----
function srN(v) { const n = parseFloat(v); return isNaN(n) ? 0 : n; }
function srZero(n) { return Math.abs(n || 0) < 0.005; }
function srNum(n) { return srZero(n) ? '0' : (Math.round(n * 100) / 100).toLocaleString('en-US', { maximumFractionDigits: 2 }); }
function srMoney(n) { return (srZero(n) ? 0 : n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
function srCount(n) { return (n || 0).toLocaleString('en-US'); }
function srOne(v) { try { return (typeof v === 'string' ? JSON.parse(v || '[]') : v || [])[0] || {}; } catch (e) { return {}; } }
function srKey(v) { const k = srOne(v); return typeof k === 'string' ? k : ''; }
function srDown(x) { return Math.floor(x * 100 + 1e-6) / 100; }
function srDay(d) { const s = String(d || ''); return s.length < 10 ? '' : s.slice(8, 10) + '/' + s.slice(5, 7) + '/' + s.slice(0, 4); }
function srWords(e) { return e && e.sr ? e.message : 'The figures could not be read. Check the connection, or ask an administrator whether you may see the stock.'; }
function srFail(text) { const e = new Error(text); e.sr = true; return e; }
function srGo(path) { window.parent.open('/app/' + SR.app + '/' + path); }
function srOpen(kind, id) { const m = /^\/mobile/.test(window.parent.location.pathname); window.parent.open(m ? '/mobile/record/' + SR.app + '/' + SR.sheet[kind] + '/' + SR.view[kind] + '/' + id : '/app/' + SR.app + '/' + SR.sheet[kind] + '/' + SR.view[kind] + '/row/' + id); }
function srIs(controlId, dataType, values) { return { controlId, dataType, spliceType: 1, filterType: dataType === 29 ? 24 : 2, value: dataType === 36 ? values[0] : '', values }; }
function srFits(tab, r) { return tab[0] === 'places' ? !srZero(r.onhand) || r.kit : tab[0] === 'forecast' ? !(srZero(r.inc) && srZero(r.out)) : true; }

// the screen fills the room under the title, on the computer and on the phone
function srFit(box, setWidth) {
  useEffect(() => {
    const P = window.parent; let less = 0;                                     // less = what the page keeps free below the field
    const fit = () => {
      if (box.current) setWidth(box.current.clientWidth);
      try {
        const f = window.frameElement; if (!f) return;
        let b = f, sc = f.parentElement;
        while (b && !/height:\s*\d+px/.test(b.getAttribute('style') || '')) b = b.parentElement;
        while (sc && !/(auto|scroll)/.test(P.getComputedStyle(sc).overflowY)) sc = sc.parentElement;
        if (!b || !sc) return;
        const room = Math.round(sc.clientHeight - (b.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop)) - 8;
        const over = sc.scrollHeight - sc.clientHeight;
        if (Math.abs(room - less - b.clientHeight) <= 2 && over > 2 && less + over < 160) less += over;
        if (room - less > 360 && Math.abs(room - less - b.clientHeight) > 2) b.style.height = room - less + 'px';
      } catch (e) { /* the height of the field stays */ }
    };
    fit();
    const a = [200, 800, 2000].map((ms) => setTimeout(fit, ms)), later = () => setTimeout(fit, 150);
    window.addEventListener('resize', later); try { P.addEventListener('resize', later); } catch (e) { /* not there */ }
    return () => { a.forEach(clearTimeout); window.removeEventListener('resize', later); try { P.removeEventListener('resize', later); } catch (e) { /* not there */ } };
  }, []);
}

// ---- reading ----
// A request to HAP that is asked once more when no answer comes within 12 seconds
function srCall(controller, action, args, options) {
  const once = () => new Promise((yes, no) => { const t = setTimeout(() => no(new Error('late')), 12000); Promise.resolve(window.parent.mdyAPI(controller, action, args, options)).then((r) => { clearTimeout(t); yes(r); }, (e) => { clearTimeout(t); no(e); }); });
  return once().catch((e) => { if (e && e.message === 'late') return once().catch((x) => { throw x && x.message === 'late' ? srFail('HAP does not answer at the moment. Try again in a minute.') : x; }); throw e; });
}
// One question to HAP's chart service: `lines` are the fields to group by, `sums` the fields to add up (as [field id, field type]).
// Answer: one object per group with the values under their field ids, and the names of the related records.
async function srAsk(sheet, lines, sums, filters) {
  const P = window.parent;
  const question = {
    name: 'q', isPublic: false, reportType: 8, appId: sheet, appType: 1,
    displaySetup: { isPerPile: false, isPile: false, isAccumulate: false, fontStyle: 1, showTitle: true, showRowList: true, showControlIds: [], xdisplay: { showDial: true, showTitle: false, title: '' }, ydisplay: { showDial: true, showTitle: false, title: '', minValue: null, maxValue: null, lineStyle: 1, showNumber: false }, xaxisEmpty: false, mergeCell: true },
    filter: { filterRangeId: 'ctime', filterRangeName: 'Creation Time', rangeType: 0, rangeValue: null, today: false, viewId: '', filterId: null, filterControls: filters || [] },
    pivotTable: { lines: lines.map((l) => ({ controlId: l[0], controlName: 'x', controlType: l[1], sortType: 0, particleSizeType: 0, rename: '', emptyType: 0, fields: [], subTotal: false, showFormat: '4', displayMode: 'text', xaxisEmpty: true })), columns: [], showLineTotal: false, showColumnTotal: false },
    yaxisList: sums.map((y) => ({ controlId: y[0], controlName: 'y', controlType: y[1], normType: y[2] || 1, magnitude: 1, dot: 6, suffix: '', rename: '', hide: false })),
    xaxes: {}, split: {}, sorts: [], formulas: [], style: {}, summary: {}, rightY: null,
  };
  const r = await srCall('Worksheet', 'reportConfiggetData', JSON.stringify(question), { silent: true, ajaxOptions: { url: P.md.global.Config.WsReportUrl + '/reportConfig/getData', type: 'POST', cache: false, dataType: 'json', contentType: 'application/json' } });
  if (!r || r.status !== 1) throw srFail('You have no access to the stock figures. Ask an administrator.');
  return srShape(r);
}
function srShape(r) {
  const d = r.data || {}, cols = {};
  (d.x || []).forEach((x) => Object.assign(cols, x));
  (d.data || []).forEach((y) => { cols[y.t_id] = y.data; });
  const ids = Object.keys(cols), n = ids.reduce((m, k) => Math.max(m, cols[k].length), 0), list = [];
  for (let i = 0; i < n; i++) { const o = {}; ids.forEach((k) => { o[k] = cols[k][i]; }); list.push(o); }
  return { list, names: r.valueMap || {} };
}
async function srRead(sheet, filterControls, sortControls, pageSize, page) {
  const r = await srCall('Worksheet', 'GetFilterRows', { worksheetId: sheet, viewId: sheet, pageSize: pageSize || 500, pageIndex: page || 1, searchType: 1, status: 1, keyWords: '', filterControls, sortControls: sortControls || [] });
  if (!r || r.resultCode !== 1) throw srFail('You have no access to these records. Ask an administrator.');
  return r.data || [];
}
async function srLoad() {
  const F = SR.f, S = SR.sheet, yes = (id) => srIs(id, 36, ['1']), none = () => ({ list: [], names: {} });
  let money = true;
  const orWithout = (ask) => ask(true).catch(() => { money = false; return ask(false); });
  const [goods, stock, moves, houses, places, bills, parts] = await Promise.all([
    orWithout((m) => srAsk(S.variant, [[F.vKey, 32], [F.vProduct, 29], [F.vName, 53], [F.vRef, 2], [F.vBarcode, 2], [F.vCategory, 2], [F.vUnit, 2], [F.vActive, 36], [F.vStar, 36]], [...(m ? [[F.vCost, 8]] : []), [F.vFactor, 6]], [yes(F.vStorable)])),
    orWithout((m) => srAsk(S.stock, [[F.sProduct, 29], [F.sPlace, 29]], [[F.sOnHand, 31], [F.sReserved, 31], [F.sExpired, 31], ...(m ? [[F.sValue, 31]] : [])], [])),
    srAsk(S.move, [[F.mProduct, 29], [F.mFrom, 29], [F.mTo, 29], [F.mFinal, 29]], [[F.mBase, 31]], [srIs(F.mState, 11, SR.key.open)]),
    srRead(S.house, [yes(F.hActive)]).then((list) => ({ list, names: {} })),
    srAsk(S.place, [[F.pPath, 2]], [[F.pEvery, 6]], [yes(F.pActive), srIs(F.pKind, 11, SR.key.kinds)]),
    srAsk(S.bill, [[F.bKey, 32], [F.bProduct, 29], [F.bVariant, 29]], [[F.bQty, 6], [F.bOrder, 6]], [srIs(F.bType, 11, [SR.key.kit]), yes(F.bActive)]).catch(none),
    srAsk(S.part, [[F.cBill, 30], [F.cProduct, 29], [F.cUnit, 29]], [[F.cQty, 6], [F.cFactor, 30, 2]], [srIs(F.cType, 11, [SR.key.kit])]).catch(none),
  ]);
  return srData({ goods, stock, moves, houses, places, bills, parts, money });
}
// the answers put in order once; srRows works from this for every warehouse or location without asking again
function srData({ goods, stock, moves, houses, places, bills, parts, money = true }) {
  const F = SR.f, path = { ...(stock.names[F.sPlace] || {}), ...(moves.names[F.mFrom] || {}), ...(moves.names[F.mTo] || {}), ...(moves.names[F.mFinal] || {}) };
  const products = goods.list.map((g) => ({
    id: g[F.vKey], product: g[F.vProduct], title: (goods.names[F.vProduct] || {})[g[F.vProduct]] || g[F.vName], name: g[F.vName] || '', cat: g[F.vCategory] || '', unit: g[F.vUnit] || '', active: String(g[F.vActive]) === '1', star: String(g[F.vStar]) === '1',
    cost: srN(g[F.vCost]), factor: srN(g[F.vFactor]) || 1, ref: g[F.vRef] || '', look: [g[F.vName], g[F.vRef], g[F.vBarcode]].join(' ').toLowerCase(),
  }));
  const d = {
    products, path, money, places: places.list.map((p) => p[F.pPath]).filter(Boolean).sort(),
    stock: stock.list.filter((s) => s[F.sProduct]).map((s) => ({ p: s[F.sProduct], at: path[s[F.sPlace]] || '', onhand: srN(s[F.sOnHand]), reserved: srN(s[F.sReserved]), expired: srN(s[F.sExpired]), value: srN(s[F.sValue]) })),
    moves: moves.list.filter((m) => m[F.mProduct]).map((m) => ({ p: m[F.mProduct], from: path[m[F.mFrom]] || '', to: path[m[F.mFinal] || m[F.mTo]] || '', n: srN(m[F.mBase]) })),
    houses: houses.list.map((h) => ({ id: h.rowid, name: h[F.hName] || h[F.hCode], code: h[F.hCode], main: srOne(h[F.hMain]).name || h[F.hCode] + '/Stock' })).filter((h) => h.code).sort((a, b) => a.name.localeCompare(b.name)),
  };
  const now = new Date(), two = (n) => String(n).padStart(2, '0');
  d.no = now.getTime(); d.at = two(now.getHours()) + ':' + two(now.getMinutes());
  // the kit bill of each product: the first by order, a bill of the variant itself before one of the product
  d.kits = {};
  const byProduct = {}; products.forEach((p) => { (byProduct[p.product] = byProduct[p.product] || []).push(p.id); });
  const inBill = {}; parts.list.forEach((c) => { (inBill[c[F.cBill]] = inBill[c[F.cBill]] || []).push({ p: c[F.cProduct], n: srN(c[F.cQty]) * (srN(c[F.cFactor]) || 1) }); });
  bills.list.slice().sort((a, b) => srN(a[F.bOrder]) - srN(b[F.bOrder]) || (a[F.bVariant] ? 0 : 1) - (b[F.bVariant] ? 0 : 1)).forEach((b) => {
    (b[F.bVariant] ? [b[F.bVariant]] : byProduct[b[F.bProduct]] || []).forEach((id) => { if (!d.kits[id]) d.kits[id] = { makes: srN(b[F.bQty]) || 1, parts: inBill[b[F.bKey]] || [] }; });
  });
  const has = {}, any = new Set();
  d.stock.forEach((s) => { const h = d.houses.find((x) => srIn(s.at, x.code)); if (h && s.onhand > 0.004) { (has[h.code] = has[h.code] || new Set()).add(s.p); any.add(s.p); } });
  d.houses.forEach((h) => { h.stocked = has[h.code] ? has[h.code].size : 0; }); d.stocked = any.size;
  return d;
}

// ---- working out ----
function srIn(path, top) { return path === top || path.startsWith(top + '/'); }
function srInside(d, scope) { const tops = scope.place ? [scope.place] : scope.house ? [scope.house] : d.houses.map((h) => h.code); return (path) => !!path && tops.some((t) => srIn(path, t)); }
// Free = on hand, less reserved, less goods past their removal date. Incoming and outgoing = open operations that cross the border of the
// chosen warehouses or location. Forecasted = on hand + incoming - outgoing, less goods past their removal date.
function srRows(d, scope) {
  const inside = srInside(d, scope), sum = {}, of = (p) => (sum[p] = sum[p] || { onhand: 0, reserved: 0, expired: 0, value: 0, inc: 0, out: 0 });
  d.stock.forEach((s) => { if (inside(s.at)) { const o = of(s.p); o.onhand += s.onhand; o.reserved += s.reserved; o.expired += s.expired; o.value += s.value; } });
  d.moves.forEach((m) => { const a = inside(m.from), b = inside(m.to); if (a !== b) of(m.p)[a ? 'out' : 'inc'] += m.n; });
  const by = {};
  const rows = d.products.map((p) => {
    const o = of(p.id), inc = o.inc / p.factor, out = o.out / p.factor;
    return (by[p.id] = { ...p, onhand: o.onhand, reserved: o.reserved, value: o.value, free: o.onhand - o.reserved - o.expired, inc, out, fore: o.onhand + inc - out - o.expired });
  });
  // a kit has as many as its components give, kits inside kits taken apart
  const apart = (id, times, seen) => d.kits[id].parts.reduce((all, c) => {
    if (d.kits[c.p] && !seen.includes(c.p)) return all.concat(apart(c.p, times * c.n / ((by[c.p] || {}).factor || 1) / d.kits[c.p].makes, seen.concat(c.p)));
    return all.concat([[c.p, times * c.n]]);
  }, []);
  const own = {}; Object.keys(by).forEach((id) => { own[id] = { ...by[id] }; });
  Object.keys(d.kits).forEach((id) => {
    const r = by[id]; if (!r) return;
    const need = {}; apart(id, 1, [id]).forEach(([p, n]) => { if (own[p] && n) need[p] = (need[p] || 0) + n / own[p].factor; });
    const ids = Object.keys(need), f = (k) => (ids.length ? Math.floor(Math.min(...ids.map((p) => srDown(own[p][k] / need[p]))) * d.kits[id].makes + 1e-6) : 0);
    r.kit = ids.map((p) => ({ id: p, name: own[p].name, unit: own[p].unit, need: need[p] / d.kits[id].makes, onhand: own[p].onhand, free: own[p].free }));
    ['onhand', 'free', 'inc', 'out', 'fore'].forEach((k) => { r[k] = f(k); }); r.value = 0; r.reserved = 0;
  });
  return rows;
}
function srSum(rows) { const t = { value: 0, onhand: 0, free: 0, inc: 0, out: 0, fore: 0 }; rows.forEach((r) => (r.kids || [r]).forEach((x) => { if (!x.kit) Object.keys(t).forEach((k) => { t[k] += x[k]; }); })); return t; }
function srGroup(rows, on) {
  if (!on) return rows;
  const by = {}, order = [];
  rows.forEach((r) => { if (!by[r.product]) { by[r.product] = []; order.push(r.product); } by[r.product].push(r); });
  return order.map((p) => {
    const kids = by[p]; if (kids.length === 1) return kids[0];
    const t = { ...kids[0], id: 'p' + p, name: kids[0].title, kids, kit: null, star: kids.some((k) => k.star), cost: kids.every((k) => k.cost === kids[0].cost) ? kids[0].cost : null };
    ['value', 'onhand', 'free', 'inc', 'out', 'fore', 'reserved'].forEach((k) => { t[k] = kids.reduce((s, x) => s + x[k], 0); });
    return t;
  });
}
function srSort(rows, sort) {
  const text = (a, b) => (a < b ? -1 : a > b ? 1 : 0), low = (s) => String(s || '').toLowerCase();
  const usual = (a, b) => (b.star ? 1 : 0) - (a.star ? 1 : 0) || (a.ref ? 0 : 1) - (b.ref ? 0 : 1) || text(low(a.ref), low(b.ref)) || text(low(a.name), low(b.name)) || text(a.id, b.id);
  const k = sort.by, way = sort.down ? -1 : 1;
  return rows.slice().sort((a, b) => (!k ? 0 : typeof a[k] === 'string' ? way * text(low(a[k]), low(b[k])) : way * ((a[k] || 0) - (b[k] || 0))) || usual(a, b));
}
function srTree(rows) {
  const n = {};
  rows.forEach((r) => { const parts = r.cat ? r.cat.split(' / ') : []; parts.forEach((p, i) => { const path = parts.slice(0, i + 1).join(' / '); n[path] = (n[path] || 0) + 1; }); });
  return Object.keys(n).sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase())).map((path) => ({ path, n: n[path], deep: path.split(' / ').length - 1, name: path.split(' / ').pop() }));
}

// ---- pieces of the screen ----
function SrHead({ children }) { return <div className="px-3 pt-2 pb-1 text-[11px] font-semibold uppercase tracking-wide text-slate-400">{children}</div>; }
function SrSide({ on, go, n, deep, title, children }) {
  return <button onClick={go} title={title} style={{ paddingLeft: 12 + (deep || 0) * 12 }} className={'w-full h-7 pr-3 flex items-center gap-2 text-left ' + (on ? 'bg-[#E8F3FF] text-[#1677FF] font-medium' : 'text-slate-600 hover:bg-slate-50')}><span className="truncate flex-1">{children}</span><span className="text-xs tabular-nums text-slate-400">{n}</span></button>;
}
function SrTick({ on, set, children }) { return <label className="h-9 px-3 flex items-center gap-2 cursor-pointer whitespace-nowrap hover:bg-[#F2F8FF]"><input type="checkbox" checked={!!on} onChange={(e) => set(e.target.checked)} className="accent-[#1677FF]" />{children}</label>; }
function srOutside(open, setOpen) {        // a click elsewhere closes the list
  const box = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const out = (e) => { if (box.current && !box.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', out); return () => document.removeEventListener('mousedown', out);
  }, [open]);
  return box;
}
function SrMenu({ title, children }) {
  const [open, setOpen] = useState(false), box = srOutside(open, setOpen);
  return (
    <div ref={box} className="relative">
      <button onClick={() => setOpen(!open)} title={title} aria-label={title} className={'h-8 w-8 flex items-center justify-center rounded hover:bg-slate-100 ' + (open ? 'bg-slate-100' : '')}><LucideIcon name="SlidersHorizontal" size="15" /></button>
      {open && <div className="absolute right-0 top-9 z-40 py-1 bg-white border border-slate-200 rounded shadow-lg text-slate-700">{children}</div>}
    </div>);
}
function SrPick({ label, all, side, value, options, onPick }) {
  const [open, setOpen] = useState(false), [find, setFind] = useState(''), box = srOutside(open, setOpen);
  const chosen = options.find((o) => o[0] === value), list = options.filter((o) => o[1].toLowerCase().includes(find.trim().toLowerCase()));
  const take = (v) => { onPick(v); setOpen(false); setFind(''); };
  return (
    <div ref={box} className={side === 'middle' ? 'min-w-0' : 'relative min-w-0'}>
      <button onClick={() => setOpen(!open)} className={'h-8 pl-2.5 pr-2 max-w-full sm:max-w-[220px] rounded border flex items-center gap-1 ' + (value ? 'border-[#1677FF] text-[#1677FF]' : 'border-slate-300 text-slate-600 hover:border-slate-400')}><span className="truncate">{chosen ? chosen[1] : value || label}</span><LucideIcon name="ChevronDown" size="14" /></button>
      {open && (
        <div className={'absolute z-40 w-72 max-w-[86vw] bg-white ' + (side === 'right' ? 'right-0 top-9 ' : side === 'middle' ? 'left-3 top-[92px] ' : 'left-0 top-9 ') + ' border border-slate-200 rounded shadow-lg'}>
          {options.length > 8 && <div className="p-2 border-b border-slate-100"><input autoFocus value={find} onChange={(e) => setFind(e.target.value)} placeholder="Search" aria-label={'Search ' + label} className="w-full h-8 px-2 rounded border border-slate-300 outline-none focus:border-[#1677FF]" /></div>}
          <div className="max-h-72 overflow-y-auto py-1">
            {!find && <button onClick={() => take('')} className="w-full text-left px-3 py-1.5 hover:bg-[#F2F8FF] text-slate-500">{all || label}</button>}
            {list.map((o) => <button key={o[0]} onClick={() => take(o[0])} className={'w-full text-left px-3 py-1.5 flex gap-2 hover:bg-[#F2F8FF] ' + (o[0] === value ? 'text-[#1677FF] font-medium' : '')}><span className="flex-1 break-words min-w-0">{o[1]}</span>{o[2] !== undefined && <span className="text-xs text-slate-400 tabular-nums">{o[2]}</span>}</button>)}
            {!list.length && <div className="px-3 py-2 text-slate-400">Nothing found</div>}
          </div>
        </div>)}
    </div>);
}

// one product: where it lies, what comes and goes, its reordering rules, its history
function SrPanel({ row, tab, setTab, close, data, scope, where, narrow, changed, show }) {
  useEffect(() => { const key = (e) => { if (e.key === 'Escape') close(); }; document.addEventListener('keydown', key); return () => document.removeEventListener('keydown', key); }, []);
  const figures = [['On Hand', row.onhand], ['Free', row.free], ['Incoming', row.inc], ['Outgoing', row.out], ['Forecasted', row.fore]];
  return (
    <div className="absolute inset-0 z-30 flex justify-end" role="dialog" aria-label={row.name}>
      {!narrow && <div className="flex-1 bg-black/10" onClick={close}></div>}
      <div className={'bg-white flex flex-col min-h-0 ' + (narrow ? 'w-full' : 'w-[720px] max-w-[92%] border-l border-slate-200 shadow-xl')}>
        <div className="shrink-0 px-4 pt-3 flex items-start gap-2">
          <div className="min-w-0 flex-1"><button onClick={() => srOpen('variant', row.id)} title="Open the product" className="text-left text-base font-semibold text-slate-900 hover:text-[#1677FF] break-words">{row.name}</button>
            <div className="text-xs text-slate-500">{tab === 'forecast' ? row.unit || ' ' : where + (row.unit ? ' · ' + row.unit : '')}</div></div>
          <button onClick={close} aria-label="Close" className="p-1.5 rounded text-slate-500 hover:bg-slate-100"><LucideIcon name="X" size="18" /></button>
        </div>
        <div className="shrink-0 px-4 pt-1 flex gap-4 border-b border-slate-200 overflow-x-auto">{SR.tabs.map((t) => <button key={t[0]} onClick={() => setTab(t[0])} className={'py-2 whitespace-nowrap border-b-2 ' + (tab === t[0] ? 'border-[#1677FF] text-[#1677FF] font-medium' : 'border-transparent text-slate-600')}>{t[1]}</button>)}</div>
        <div className={'flex-1 min-h-0 overflow-auto ' + (narrow ? 'pb-24' : '')}>{tab !== 'forecast' ? <div><div className={'px-4 pt-3 pb-1 ' + (narrow ? 'grid grid-cols-5 gap-1' : 'flex gap-x-6')}>{figures.map((f) => <div key={f[0]}><div className={'text-slate-500 ' + (narrow ? 'text-[11px]' : 'text-xs')}>{f[0]}</div><div className={'text-base font-semibold tabular-nums ' + (f[1] < -0.004 ? 'text-red-600' : 'text-slate-900')}>{srNum(f[1])}</div></div>)}</div><SrTab key={tab} tab={tab} row={row} data={data} scope={scope} /></div> : row.kit ? <SfKit data={data} ids={[row.id]} choose={(id) => show(id, 'forecast')} /> : <SfView data={data} ids={[row.id]} start={scope.house} narrow={narrow} changed={changed} />}</div>
      </div>
    </div>);
}
function SrTab({ tab, row, data, scope }) {
  const [got, setGot] = useState(null), [error, setError] = useState(''), F = SR.f, inside = srInside(data, scope);
  useEffect(() => {
    let on = true;
    const read = { places: () => (row.kit ? Promise.resolve([]) : srRead(SR.sheet.stock, [srIs(F.sProduct, 29, [row.id])])), rules: () => srRead(SR.sheet.rule, [srIs(F.rProduct, 29, [row.id]), srIs(F.rActive, 36, ['1'])]),
      history: () => srRead(SR.sheet.line, [srIs(F.lProduct, 29, [row.id]), srIs(F.lState, 11, [SR.key.lineDone])], [{ controlId: F.lDate, isAsc: false }, { controlId: 'ctime', isAsc: false }], 300) }[tab];
    read().then((r) => on && setGot(r)).catch((e) => on && setError(srWords(e)));
    return () => { on = false; };
  }, []);
  if (error) return <div className="p-4 text-red-700">{error}</div>;
  if (!got) return <div className="p-4 text-slate-400">Reading…</div>;
  const name = (v) => srOne(v).name || '', none = (t) => <div className="p-6 text-center text-slate-500">{t}</div>;
  if (tab === 'places' && row.kit) return <SrTable heads={['Component', '>In one kit', '>On Hand', '>Free', 'Unit']} rows={row.kit.map((c) => ({ key: c.id, cells: [c.name, srNum(c.need), srNum(c.onhand), srNum(c.free), c.unit], go: () => srOpen('variant', c.id) }))} note="A kit has no stock of its own. It has as many as its components give." />;
  if (tab === 'places') {
    const list = got.map((s) => ({ s, at: name(s[F.sPlace]), n: srN(s[F.sOnHand]), r: srN(s[F.sReserved]) })).filter((x) => inside(x.at) && !(srZero(x.n) && srZero(x.r))).sort((a, b) => a.at.localeCompare(b.at) || name(a.s[F.sLot]).localeCompare(name(b.s[F.sLot])));
    const col = [['Lot/Serial', F.sLot], ['Package', F.sPack], ['Owner', F.sOwner]].filter((c) => list.some((x) => name(x.s[c[1]])));
    return list.length ? <SrTable heads={['Location', ...col.map((c) => c[0]), '>On Hand', '>Reserved', '>Free']} rows={list.map((x) => ({ key: x.s.rowid, cells: [x.at, ...col.map((c) => name(x.s[c[1]])), srNum(x.n), srNum(x.r), srNum(srN(x.s[F.sFree]))], go: () => srOpen('stock', x.s.rowid) }))} /> : none('No stock here.');
  }
  if (tab === 'rules') {
    const list = got.filter((r) => inside(name(r[F.rPlace]))).sort((a, b) => name(a[F.rPlace]).localeCompare(name(b[F.rPlace])));
    return list.length ? <SrTable heads={['Location', '>On Hand', '>Forecast', '>Min', '>Max', '>To Order', 'Route']} rows={list.map((r) => ({ key: r.rowid, cells: [name(r[F.rPlace]), srNum(srN(r[F.rOnHand])), srNum(srN(r[F.rForecast])), srNum(srN(r[F.rMin])), srNum(srN(r[F.rMax])), srNum(srN(r[F.rOrder])), name(r[F.rRoute])], strong: srN(r[F.rOrder]) > 0 ? 5 : -1, go: () => srOpen('rule', r.rowid) }))} /> : none('No reordering rule here.');
  }
  if (tab === 'history') {
    const list = got.map((l) => ({ l, a: inside(name(l[F.lFrom])), b: inside(name(l[F.lTo])) })).filter((x) => x.a || x.b).slice(0, 100);
    return list.length ? <SrTable heads={['Date', 'Reference', 'From', 'To', ...(list.some((x) => name(x.l[F.lLot])) ? ['Lot/Serial'] : []), '>Quantity']} rows={list.map((x) => ({ key: x.l.rowid, tone: x.a === x.b ? '' : x.b ? 'text-green-700' : 'text-red-600',
      cells: [srDay(x.l[F.lDate]), name(x.l[F.lTransfer]) || x.l[F.lRef] || '', name(x.l[F.lFrom]), name(x.l[F.lTo]), ...(list.some((y) => name(y.l[F.lLot])) ? [name(x.l[F.lLot])] : []), (x.a === x.b ? '' : x.b ? '+' : '−') + srNum(srN(x.l[F.lQty])) + ' ' + name(x.l[F.lUnit])], go: () => (srOne(x.l[F.lTransfer]).sid ? srOpen('transfer', srOne(x.l[F.lTransfer]).sid) : srOpen('line', x.l.rowid)) }))} note={got.length === 300 ? 'The latest movements.' : ''} /> : none('No movement here yet.');
  }
  return null;
}
function SrTable({ heads, rows, note }) {
  return (<div><table className="w-full"><thead><tr>{heads.map((h) => <th key={h} className={'sticky top-0 bg-slate-50 border-b border-slate-200 px-3 py-2 font-medium text-slate-500 whitespace-nowrap ' + (h[0] === '>' ? 'text-right' : 'text-left')}>{h.replace('>', '')}</th>)}</tr></thead>
    <tbody>{rows.map((r) => <tr key={r.key} onClick={r.go} className="border-b border-slate-100 cursor-pointer hover:bg-[#F2F8FF]">{r.cells.map((c, i) => <td key={i} className={'px-3 py-2 ' + (heads[i][0] === '>' ? 'text-right tabular-nums whitespace-nowrap ' + (r.tone || '') : '') + (r.strong === i ? ' font-semibold text-[#1677FF]' : '')}>{c}</td>)}</tr>)}</tbody></table>
    {note && <div className="px-3 py-2 text-xs text-slate-500">{note}</div>}</div>);
}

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
