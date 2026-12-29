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
