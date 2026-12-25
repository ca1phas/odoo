"""The page Orders hands Refund, Take payment and Pay out refund over to the Register. Every old text must be found exactly once; line endings stay."""
S = '/tmp/claude-0/s/904649822862/scratchpad/plugin_work/src/'
def edit(name, *pairs):
    raw = open(S + name, encoding='utf-8', newline='').read(); crlf = '\r\n' in raw; t = raw.replace('\r\n', '\n')
    for o, n in pairs:
        assert t.count(o) == 1, (name, t.count(o), o[:100]); t = t.replace(o, n)
    open(S + name, 'w', encoding='utf-8', newline='').write(t.replace('\n', '\r\n') if crlf else t)
def between(name, a, b):
    t = open(S + name, encoding='utf-8', newline='').read().replace('\r\n', '\n'); i = t.index(a); return t[i:t.index(b, i)]

edit('ui/nav.js', ('// go(moduleKey) switches the sidebar module from anywhere in the app.',
  "// go(moduleKey) switches the sidebar module from anywhere in the app. go('register', {kind: 'refund' | 'pay', id, name, shop}) hands an order over to the till."))
edit('App.js',
  ('  const go = (k) => { setNav(k); lsSet(NAV_KEY, k); };', "  const [order, setOrder] = useState(null);                                      // handed over to the register by another page\n  const go = (k, what) => { setNav(k); lsSet(NAV_KEY, k); setOrder(what || null); };"),
  ("<Register visible={nav === 'register'} />", "<Register visible={nav === 'register'} order={order} onTaken={() => setOrder(null)} />"))
edit('modules/Register.js',
  ('export default function Register({ visible }) {', '''const shopOf = (r) => (rel(r[F.config])[0] || {}).sid;

export default function Register({ visible, order, onTaken }) {'''),
  ('  async function openTerminal(row) {', '''  // An order handed over by another page opens a register of its shop: the one on the screen, the only one, or the one used here last. Else the list asks.
  useEffect(() => {
    if (!order || list.loading || (active && shopOf(active) === order.shop)) return;
    const own = list.rows.filter((r) => shopOf(r) === order.shop), row = own.length === 1 ? own[0] : own.find((r) => r.rowid === lsGet(LAST_KEY));
    setActive(null);
    if (row) openTerminal(row);
  }, [order, list.loading]);

  async function openTerminal(row) {'''),
  ('<POSTerminal key={active.rowid} terminal={active} visible={visible} onBack', '<POSTerminal key={active.rowid} terminal={active} visible={visible} order={order && shopOf(active) === order.shop ? order : null} onTaken={onTaken} onBack'),
  ("const shown = list.rows.filter((r) => !q ||", "const shown = list.rows.filter((r) => (!order || shopOf(r) === order.shop)).filter((r) => !q ||"),
  ('<div className="text-xs text-slate-500">Choose a terminal to start selling</div>', "<div className=\"text-xs text-slate-500\">{order ? 'Choose the terminal for order ' + order.name : 'Choose a terminal to start selling'}</div>"),
  ("{list.rows.length ? 'No terminals match.'", "{order && !q ? 'The shop of order ' + order.name + ' has no terminal yet. Use \"+ New terminal\".' : list.rows.length ? 'No terminals match.'"))

edit('modules/Orders.js',
  ('// Orders back office: find orders, open one, take payment, refund, cancel, edit notes, reprint.', '// Orders back office: find orders, open one, cancel, edit notes, reprint. Paying and refunding are done in the register.'),
  ('import { getSchema, listRows, getRow, addRow, updateRow, deleteRows, relationRows, relationFull, runButton, relEq, optEq, waitFor, currentUser } from', 'import { getSchema, listRows, getRow, updateRow, deleteRows, relationRows, relationFull, optEq } from'),
  ("import { rel, keysOf, stamp } from '../lib/fields';", "import { rel, keysOf } from '../lib/fields';"),
  ("import { Btn, Modal, Spinner, ErrorBox, useUI } from '../ui/kit';", "import { Btn, Modal, Spinner, ErrorBox, useUI } from '../ui/kit';\nimport { useNav } from '../ui/nav';\nimport { F } from '../till/names';"),
  ('STATE, INV, REFUND_BTN, PM, CASH_KEY, CFG_METHODS, SES_CONFIG, num,', 'STATE, INV, num,'),
  ('  const { toast, confirm } = useUI();\n  const [o, setO]', '  const { toast, confirm } = useUI();\n  const { go } = useNav();\n  const [o, setO]'),
  ('  const [methods, setMethods] = useState([]);\n', ''), ('  const [pay, setPay] = useState(null);\n', ''),
  (between('modules/Orders.js', '      const ses = rel(row[OF.session])[0];\n      if (ses) {\n        try {', '    } catch (e) { setErr('), ''),
  (between('modules/Orders.js', '  async function doPay(', '  async function doCancel('), '''  // Money is taken and paid out in one place, the register: it rounds cash and checks a payment as the shop's till does.
  const toRegister = (kind) => go('register', { kind, id: rowId, name: o[OF.name], shop: (rel(o[F.oShop])[0] || {}).sid });
'''),
  ('<Btn disabled={!!busy} onClick={doRefund}>↩ Refund</Btn>', "<Btn disabled={!!busy} onClick={() => toRegister('refund')}>↩ Refund</Btn>"),
  ("disabled={!!busy || !methods.length} onClick={() => setPay({ method: methods[0], amount: due.toFixed(2), ref: '' })}>", "disabled={!!busy} onClick={() => toRegister('pay')}>"),
  ('              <div className="flex justify-between text-slate-600"><span>Paid</span>', '              {num(o[F.oRounding]) !== 0 && <div className="flex justify-between text-slate-600"><span>Rounding</span><span className="font-mono">{money(o[F.oRounding])}</span></div>}\n              <div className="flex justify-between text-slate-600"><span>Paid</span>'),
  (between('modules/Orders.js', '      {pay && (\n        <Modal', '      {notes && ('), ''))
edit('modules/orderShared.js', ("export const REFUND_BTN = '6ae993eccf181d9d86356ad7';\n", ''),
  (between('modules/orderShared.js', 'export const PM = {', "export const num = "), ''), ('// Field IDs and small helpers shared by', '// Field IDs and small helpers shared by'))

edit('POSTerminal.js',
  ('export default function POSTerminal({ terminal, onBack, visible, readOnly: ro }) {', 'export default function POSTerminal({ terminal, onBack, visible, readOnly: ro, order: given, onTaken }) {'),
  ('  const readOnly = !!ro;\n', '''  const [unpaid, setUnpaid] = useState(null);                                   // an order saved earlier and left unpaid, handed over to be paid: {id, name, customer, note}
  const readOnly = !!ro || !!unpaid;                                            // it is paid as it stands
'''),
  ('  useEffect(() => { if (started) keep(cartKey,', '  useEffect(() => { if (started && !unpaid) keep(cartKey,'),
  ('seenRef.current = true; }, [visible]);\n', '''seenRef.current = true; }, [visible]);
  // An order handed over by another page: a sale to refund, or an order left unpaid. One that was handed over before and not paid makes room.
  useEffect(() => {
    if (!given || boot.loading || boot.error || busy) return;
    if (unpaid) { clearOrder(); return; }
    onTaken();
    if (cart.length) { setToast('Finish, park or clear the order on the screen first.'); return; }
    if (given.kind === 'pay') { pickUnpaid(given); return; }
    setModal({ type: 'orders', q: given.name, list: [] });
    pickRefund(given);
  }, [given, boot.loading, busy, unpaid]);
'''),
  (" setPaySel(null); setNote(''); }\n", " setPaySel(null); setNote(''); setUnpaid(null); }\n"),
  ("  // barcode scanner: fast keystrokes ending in Enter\n", '''  // An order that was saved and left unpaid is paid as it stands: its lines keep the price and the taxes they were saved with, as those of a refund do.
  // Only its payments and its rounding are written, and a customer or a note given here.
  async function pickUnpaid(x) {
    setUnpaid(x);
    try {
      const od = await detail(W.orders, x.id), here = await readSession(), cust = rel(od[F.oPartner])[0], back = rel(od[F.oRefundOf])[0];
      if (keys(od[F.oState])[0] !== K.oNew) throw new Error('Order ' + x.name + ' is not waiting for a payment any more.');
      if (!here || here.id !== one(od[F.oSession])) throw new Error('Order ' + x.name + ' is not of the session of this shop' + (here ? ', ' + here.name : '') + '.');
      const [ls, ps, sale] = await Promise.all([rows(W.lines, relEq(F.lOrder, x.id)), rows(W.payments, relEq(F.pyOrder, x.id)), back ? detail(W.orders, back.sid) : {}]);
      const lots = ls.length ? await rows(W.packLots, relEq(F.plLine, ls.map((l) => l.rowid))) : [];
      if (!ls.length) throw new Error('Order ' + x.name + ' has no lines.');
      ls.sort((a, b) => num(a[F.lPlace]) - num(b[F.lPlace]) || byNumber(a, b));
      setCart(underParents(ls.map((l) => ({ ...asSold(l), key: l.rowid, refundedLine: l.rowid, isComboParent: l[F.lIsComboParent] === '1', comboParent: one(l[F.lComboParent]), lots: lots.filter((y) => one(y[F.plLine]) === l.rowid).map((y) => ({ id: one(y[F.plLot]), name: y[F.plName] })) })), 'key', 'comboParent'));
      setRefundOf(back ? { id: back.sid, name: back.name, sent: [K.oAtLhdn, K.oValid, K.oRejected].includes(keys(sale[F.oSent])[0]), position: '', list: '', discounts: [] } : null);
      setPays(ps.filter((p) => num(p[F.pyAmount])).map((p) => { const pm = rel(p[F.pyMethod])[0] || {}, kind = sh.methods.find((y) => y.id === pm.sid) || {}; return { key: p.rowid, methodId: pm.sid, name: pm.name, isCash: !!kind.isCash, onAccount: !!kind.onAccount, amount: num(p[F.pyAmount]).toFixed(2), was: true }; }));
      if (cust) loadCustomer(cust.sid, cust.name); else noCustomer();
      setUnpaid({ ...x, customer: cust ? cust.sid : '', note: od[F.oNote] || '' }); setNote(od[F.oNote] || '');
      setPresetId(''); setPaySel(null); setPayBuf(''); setModal(null); setResult(null); setScreen('payment');
    } catch (e) { setUnpaid(null); setToast(e.message); }
  }

  // barcode scanner: fast keystrokes ending in Enter
'''),
  ('tenders.find((p) => (p.isCash || !m.cashOnly)', 'tenders.find((p) => !p.was && (p.isCash || !m.cashOnly)'),
  ("      order = did(W.orders, await add(W.orders, [", "      if (unpaid) await update(W.orders, unpaid.id, [ctl(F.oRounding, 6, String(st.rounding)), customer && customer.id !== unpaid.customer ? to(F.oPartner, customer.id) : null, note !== unpaid.note ? ctl(F.oNote, 2, note) : null].filter(Boolean));\n      order = unpaid ? { rowid: unpaid.id, [F.oName]: unpaid.name } : did(W.orders, await add(W.orders, ["),
  ('      const place = (l) =>', '      if (unpaid) all.forEach((l) => { rowOf[l.key] = l.key; });\n      const place = (l) =>'),
  ('      for (const part of [all.filter((l) => !l.comboParent), all.filter((l) => l.comboParent)]) {', '      for (const part of unpaid ? [] : [all.filter((l) => !l.comboParent), all.filter((l) => l.comboParent)]) {'),
  ('      let real = tenders.filter((p) => p.amount);\n', '      let real = tenders.filter((p) => p.amount && !p.was);\n'),
  ('        pays: real.map((p) => (', '        pays: tenders.filter((p) => p.was).concat(real).map((p) => ('),
  ("        try { await takeBack(made, why); keep(undoKey, null); undone = 'Nothing was '", "        try { await takeBack(made, why); if (unpaid) await update(W.orders, unpaid.id, [ctl(F.oRounding, 6, '0')]); keep(undoKey, null); undone = unpaid ? 'Order ' + name + ' is still unpaid.' : 'Nothing was '"),
  ('        {isRefund && <span className="bg-rose-500', '        {unpaid && <span className="bg-white/15 px-2 py-0.5 rounded font-semibold whitespace-nowrap">Order {unpaid.name}</span>}\n        {isRefund && <span className="bg-rose-500'),
  ("<button onClick={() => { setResult(null); setScreen('products'); }}", "<button onClick={() => { setResult(null); setScreen(unpaid ? 'payment' : 'products'); }}"),
  ('''<button onClick={() => setScreen('products')} disabled={!!busy} className="text-sm text-left text-slate-600 mb-1">← Back to order</button>''', '''<button onClick={() => { if (!unpaid) { setScreen('products'); return; } clearOrder(); go('orders'); }} disabled={!!busy} className="text-sm text-left text-slate-600 mb-1">{unpaid ? '← Back to Orders' : '← Back to order'}</button>'''),
  ("<div key={p.key} onClick={() => { setPaySel(p.key); setPayBuf(''); }}", "<div key={p.key} onClick={() => { if (p.was) return; setPaySel(p.key); setPayBuf(''); }}"),
  ('                  <button onClick={(e) => { e.stopPropagation(); setPays((prev) => prev.filter((x) => x.key !== p.key)); }} disabled={!!busy} className="text-rose-500 text-lg">✕</button>', '                  {p.was ? <span className="text-xs text-slate-500">paid before</span> : <button onClick={(e) => { e.stopPropagation(); setPays((prev) => prev.filter((x) => x.key !== p.key)); }} disabled={!!busy} className="text-rose-500 text-lg">✕</button>}'),
  ('          {payProblem && <div className="text-sm text-rose-600">{payProblem}</div>}', '          {(payProblem || (unpaid && signsWhy)) && <div className="text-sm text-rose-600">{payProblem || signsWhy}</div>}'))
print('edited')
