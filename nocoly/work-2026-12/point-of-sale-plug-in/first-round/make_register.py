"""Puts the plug-in's register together: the live till's functions as they are, the plug-in's own screen around them.
   Every place where a copied function is changed stands here as (old text, new text) and must be found exactly once."""
S = '/tmp/claude-0/s/904649822862/scratchpad/'
live = open(S + 'plugin_work/_till_live.js', encoding='utf-8').read().split('\n')
old = open(S + 'plugin_src/src/POSTerminal.js', encoding='utf-8').read().split('\n')
def find(src, start, after=0):
    hits = [i for i, l in enumerate(src) if i >= after and l.startswith(start)]
    assert hits, 'not found: ' + start
    return hits[0]
def cut(src, a, b, upto_after=None):
    """lines from the one starting with a, up to (not with) the one starting with b"""
    i = find(src, a); j = find(src, b, i + 1)
    return '\n'.join(src[i:j]).rstrip('\n')
def sub(t, *pairs):
    for o, n in pairs:
        assert t.count(o) == 1, (t.count(o), o[:90])
        t = t.replace(o, n)
    return t
L = lambda a, b, *p: sub(cut(live, a, b), *p)
O = lambda a, b, *p: sub(cut(old, a, b), *p)
P = []

P.append('''import React, { useState, useEffect, useRef } from 'react';
import { callWs, currentUser, pushUniqueId } from './hap';
import { useNav } from './ui/nav';
import { W, F, K } from './till/names';
import { R, mapTaxes, ratesOf, lineSums, groupsOf, shareLines, discountBack, comboPieces, comboPrices, toStep, payState, askFor, priceOf } from './till/sums';
import { json, rel, ids, one, keys, filled, num, setOf, upFrom, ctl, kept, keep, stamp, initials, underParents, pause, waitFor } from './till/basics';

// The register. It sells as the shop's real till does, the script in the field "Terminal Cashier Screen" of POS System: the functions
// between "reading and writing" and "UI" are that script's own, copied as they are (its names, sums and helpers are in src/till), so that
// both offer the same products at the same prices and save the same order. Change them there first, then here. The screens below "UI" are
// this view's own; only the windows for variants, combos and lots are the script's. `terminal` is the full workbench row (GetRowDetail
// rowData + rowid) picked on the terminal picker screen.''')
P.append(O('export default function POSTerminal', '  const W = {'))
P.append('''  const fd = terminal || {};
  const fval = (id) => fd[id] || '';
  const recordId = fd.rowid || '';
  const configId = one(fval(F.wbConfig));
  const wbCustomer = rel(fval(F.wbCustomer))[0] || null;
  const wbPresetId = one(fval(F.wbPreset));
  const readOnly = !!ro;
''')
# state: the live script's, without what only its own windows use
drop = ('[toInvoice, setToInvoice]', '[width, setWidth]', '[side, setSide]', '[making, setMaking]', '[told, setTold]', 'placesRef', 'shownRef')
state = [l for l in cut(live, '  const [boot, setBoot]', '  const me = (window.parent').split('\n') if not any(d in l for d in drop)]
assert len(cut(live, '  const [boot, setBoot]', '  const me = (window.parent').split('\n')) - len(state) == len(drop)
P.append('\n'.join(state))
P.append('''  const me = currentUser();

  // The order that was left on the screen comes back, or a new one starts as the terminal says.
  useEffect(() => {
    setParked(kept(parkKey) || json(fval(F.wbParked), []) || []);
    const c = kept(cartKey);
    if (c && Array.isArray(c.cart) && c.cart.length) {
      setCart(c.cart); setRefundOf(c.refundOf || null); setDiscount(c.discount || null); setPresetId(c.presetId || ''); setNote(c.note || '');
      if (c.customer) loadCustomer(c.customer.id, c.customer.name);
      setListPick(c.listPick === undefined ? null : c.listPick);
    } else freshOrder();
    setStarted(true);
  }, []);''')
P.append(L('  useEffect(() => { if (started) keep(cartKey', '  const ready = '))
P.append(O('  useEffect(() => { load(); }, [configId]);', '  useEffect(() => { try { const c = JSON.parse'))
P.append(L('  useEffect(() => { if (toast)', '  // ---------- reading and writing ----------') + '\n')
P.append('''  // ---------- reading and writing ----------
  const api = callWs;''')
P.append(L('  const called = (id)', '  // A button of the record, pressed',
  ("pushUniqueId: (window.parent.md && window.parent.md.global.Config.pushUniqueId) || ''", 'pushUniqueId: pushUniqueId()')))
P.append(L('  async function updateWb(', '  async function load()') + '\n')
# the shop: read without what only the receipt, the coins and the notes of the live till need
P.append(L('  async function load()', '  // {option key: colour} of a dropdown',
  ('tabRows, listRows, company, rounding, opType, coinRows, noteRows, valueRows]', 'tabRows, listRows, rounding, opType, valueRows]'),
  ("        look(W.companies, one(cfg[F.cfgCompany]), 'the company, so its name and tax number are not on the receipt'),\n", ''),
  ('rows(W.coins).catch(none), rows(W.notes).catch(none), rows(W.values).catch(none)]);', 'rows(W.values).catch(none)]);'),
  (", header: cfg[F.cfgHeader] || '', footer: cfg[F.cfgFooter] || '',\n", ',\n'),
  ('\n'.join(live[find(live, "        company: { name: company[F.coName]"):find(live, '        methods: pms.filter(')]) + '\n', ''),
  ('discountOn: on(F.cfgDiscOn), discountProduct: products[one(cfg[F.cfgDiscProduct])] || null, discountPct: num(cfg[F.cfgDiscPct]),', 'discountProduct: products[one(cfg[F.cfgDiscProduct])] || null,'),
  ('maxDiff: on(F.cfgMaxOn) ? num(cfg[F.cfgMax]) : null, ', ''),
  ('\n'.join(live[find(live, '        tipProduct: on(F.cfgTipOn)'):find(live, '        presets: prs.filter(')]) + '\n', '')))
P.append(L('  // {option key: colour} of a dropdown', '  // ---------- the sale, worked out afresh') + '\n')
P.append(L('  // ---------- the sale, worked out afresh', '  // ---------- the order on the screen ----------',
  ('  // ---------- the sale, worked out afresh each time the screen is drawn (sums.js) ----------', '  // ---------- the sale, worked out afresh each time the screen is drawn (till/sums.js) ----------'),
  ('  const taxLines = taxTotals([].concat(...all.map((l) => taxParts(l.sums, l.taxIds, sh.taxes))));\n', '')) + '\n')
P.append(L('  // ---------- the order on the screen ----------', '  // ---------- parked orders',
  (" setNote(''); setToInvoice(false); }", " setNote(''); }"),
  ("setScreen('products'); setSide('products'); setSearch('');", "setScreen('products'); setSearch('');"),
  ('\n'.join(live[find(live, '  // a tip is a line of its own'):find(live, '  // who changed a price or a discount stays')]) + '\n', '')) + '\n')
P.append(L('  // ---------- parked orders', '  // ---------- earlier orders') + '\n')
P.append(L('  // ---------- earlier orders', '  // barcode scanner',
  ('  // ---------- earlier orders: a receipt again, or a refund ----------', '  // ---------- refunds ----------'),
  ("setScreen('products'); setSide('order'); setToast('Refund loaded.", "setScreen('products'); setToast('Refund loaded.")) + '\n')
P.append(L('  // barcode scanner', '  // ---------- payment ----------') + '\n')
P.append(L('  // ---------- payment ----------', '  // ---------- saving a sale',
  ("    : isRefund && refundOf.sent && !toInvoice ? 'You must invoice a refund for an order that has been submitted to MyInvois. Tick Invoice.'\n    : toInvoice && !customer ? 'An invoice needs a customer.' : '';",
   "    : isRefund && refundOf.sent ? 'You must invoice a refund for an order that has been submitted to MyInvois. Refund it on the Register tab of the terminal, where Invoice can be ticked.' : '';"),
  ('To take goods back, open Orders and press Refund.', 'To take goods back, press Refund at the top and choose the sale.')) + '\n')
P.append(L('  // ---------- saving a sale', '  const tell = (text)',
  (', Paid, the invoice, the receipt ----------', ', Paid, the receipt ----------'),
  ("st.rounding ? ctl(F.oRounding, 6, String(st.rounding)) : null, toInvoice ? ctl(F.oToInvoice, 36, '1') : null, note", 'st.rounding ? ctl(F.oRounding, 6, String(st.rounding)) : null, note'),
  ("name = o[F.oName] || order[F.oName] || '', invoiced = toInvoice && isPaid;", "name = o[F.oName] || order[F.oName] || '';"),
  ('\n'.join(live[find(live, '      // the invoice takes half a minute'):find(live, '      emptyOrder(); setScreen(')]),
   '''      setResult({ ok: true, isPaid, isRefund, refundOf: refundOf && refundOf.name, id: order.rowid, name, date: at, lines: all.map((l) => ({ ...l, unit: unitOf(l), shown: shownFor(l) })), totals, rounding: st.rounding,
        pays: real.map((p) => ({ name: p.name, amount: p.amount })), change: num(o[F.oChange]) || st.change, customer: customer ? customer.name : '', cashier: me.fullname || '', session: session.name, shop: sh.name, preset: preset ? preset.name : '' });''')))
P.append(L('  // A sale that could not be finished', '  // What a receipt says, read back') + '\n')

# ---------- the screen: the plug-in's own ----------
P.append('''  // ---------- UI ----------
  // the tabs: the top ones, then what is inside the one chosen''')
P.append(L('  const byTabs = ', "  // a product's variants stand together"))
P.append(L("  // a product's variants stand together", '  const selLine = '))
P.append('''  const unitOf = (l) => (l.isComboParent && l.qty ? shownFor({ ...l, disc: 0 }) / l.qty : l.price);''')
P.append(O('  const shell = ', '  const header = (') + '\n')
P.append(L("  const chip = 'bg-white/15", '  const pair = ', ("  const chip = 'bg-white/15 hover:bg-white/25 px-2 py-1 rounded disabled:opacity-50', plain =", '  const plain =')))
P.append(O('  const header = (', '  const modalBox = ',
  ('  const header = (\n    <header', '  const header = (<>\n    <header'), ('    </header>);', '''    </header>
    {sh.unread.length > 0 && <div className="px-3 py-1.5 text-xs bg-amber-50 text-amber-800 border-b shrink-0">You may not read {sh.unread.join('; nor ')}. Ask an administrator for the right.</div>}
  </>);'''),
  ('{fval(F.wbName) || config.name}', '{fval(F.wbName) || sh.name}'),
  ('{fval(F.wbName) && fval(F.wbName) !== config.name && <span className="opacity-75 whitespace-nowrap">{config.name}</span>}', '{fval(F.wbName) && fval(F.wbName) !== sh.name && <span className="opacity-75 whitespace-nowrap">{sh.name}</span>}'),
  ('        {session\n', '        {selling\n'),
  ('No open session — open one in Sessions →</button>', "{!session ? 'No open session — open one in Sessions →' : session.name + (session.state === K.sesOpening ? ': count the opening cash in Sessions →' : ': being closed →')}</button>"),
  ('{presets.length > 0 && (', '{sh.presets.length > 0 && ('),
  ("onChange={(e) => setPresetId(e.target.value)} disabled={readOnly || screen === 'receipt'}", "onChange={(e) => choosePreset(e.target.value)} disabled={readOnly || screen === 'receipt' || isRefund}"),
  ('{presets.map((p) =>', '{sh.presets.map((p) =>'),
  ("onClick={() => { setModal({ type: 'refund', q: '', list: [], loading: false }); searchOrders(''); }} disabled={readOnly || screen !== 'products' || cart.length > 0}", "onClick={openOrders} disabled={readOnly || screen !== 'products'}"),
  ('onClick={() => { refreshSession(); load(); }} className', 'onClick={load} disabled={!!busy} className')) + '\n')
P.append(O('  const modalBox = ', "  if (modal && modal.type === 'customer')"))
P.append(O("  if (modal && modal.type === 'customer')", "  if (modal && modal.type === 'lots')",
  ("modalBox('Customer', (<>\n", "modalBox('Customer', (<>\n    {modal.why && <div className=\"px-4 py-2 text-sm text-amber-800 bg-amber-50\">{modal.why}</div>}\n"),
  ('placeholder="Search name, phone or email"', 'placeholder="Search name, phone, email or tax number"'),
  ("onClick={() => { setCustomer(null); repriceAll(''); setModal(null); }}", 'onClick={() => { noCustomer(); setModal(null); }}'),
  ("{contacts.filter((c) => !modal.q || (c.name + ' ' + c.phone + ' ' + c.email).toLowerCase().includes(modal.q.toLowerCase())).map((c) => (", "{sh.contacts.filter((c) => !modal.q || (c.name + ' ' + c.phone + ' ' + c.email + ' ' + c.vat).toLowerCase().includes(modal.q.toLowerCase())).slice(0, 200).map((c) => ("),
  ("{[c.phone, c.email].filter(Boolean).join(' · ')}", "{[c.phone, c.email, c.vat].filter(Boolean).join(' · ')}")))
P.append(L("  if (modal && modal.type === 'lots')", "  if (modal && modal.type === 'orders')"))
P.append(L("  if (modal && modal.type === 'orders')", "  if (modal && modal.type === 'parked')",
  ("modalBox('Orders', (<>", "modalBox('Refund an order', (<>"),
  ('    <div className="overflow-y-auto">\n', '    {modal.error && <div className="px-4 py-2 text-sm text-rose-600">{modal.error}</div>}\n    <div className="overflow-y-auto">\n'),
  ('            {done && <button onClick={() => reprint(o)} className="px-2 py-1 rounded border">Receipt</button>}\n', '')))
P.append(O("  if (modal && modal.type === 'parked')", '  const pad = ',
  ("{(t.cart || []).length} lines</div>", '{inLines(t.cart || [])}</div>'),
  ("onClick={() => { const list = parked.filter((x) => x.id !== t.id); setParked(list); updateWb([ctl(F.wbParked, 2, list.length ? JSON.stringify(list) : '')]); }}", 'onClick={() => keepParked(parked.filter((x) => x.id !== t.id))}')) + '\n')
P.append(O('  const pad = ', "  if (screen === 'receipt' && result)",
  ('<button key={k[0]} onClick={() => onPress(k[0])}\n', '<button key={k[0]} onClick={() => onPress(k[0])} disabled={!k[0]}\n')))
P.append(L('  const toastEl = ', '  // how the customer asks for an e-invoice') + '\n')
P.append(O("  if (screen === 'receipt' && result)", "  if (screen === 'payment')",
  ('<div key={l.key} className="mb-1">', "<div key={l.key} className={'mb-1 ' + (l.comboParent ? 'pl-3' : '')}>"),
  ("<div className=\"flex justify-between\"><span>{l.qty} x {l.price.toFixed(2)}{l.disc ? ' -' + l.disc + '%' : ''}</span><span>{l.calc.sub.toFixed(2)}</span></div>",
   "{l.note && <div className=\"text-[11px]\">  {l.note}</div>}\n                {l.comboParent ? <div>{l.qty} x</div> : <div className=\"flex justify-between\"><span>{l.qty} x {l.unit.toFixed(2)}{l.disc ? ' -' + l.disc + '%' : ''}</span><span>{l.shown.toFixed(2)}</span></div>}"),
  ("<div className=\"flex justify-between font-bold text-sm\"><span>TOTAL</span><span>{money(result.totals.total)}</span></div>",
   "{result.rounding !== 0 && <div className=\"flex justify-between\"><span>Rounding</span><span>{result.rounding.toFixed(2)}</span></div>}\n            <div className=\"flex justify-between font-bold text-sm\"><span>TOTAL</span><span>{money(R(result.totals.total + result.rounding))}</span></div>"),
  ("The {isRefund ? 'refund' : 'sale'} was not completed", "The {result.isRefund ? 'refund' : 'sale'} was not completed"),
  ("            {result.id && <div className=\"text-sm text-slate-600\">An order was already created{result.name ? ' (' + result.name + ')' : ''}. Open POS Orders to finish or cancel it before trying again.</div>}\n",
   "            {result.undone && <div className=\"text-sm text-slate-600\">{result.undone}</div>}\n"),
  ('          <button onClick={clearOrder} className="py-4', "          {!result.ok && cart.length > 0 && <button onClick={() => { setResult(null); setScreen('products'); }} className=\"py-3 rounded-lg bg-white border font-semibold\">Back to the order</button>}\n          <button onClick={clearOrder} className=\"py-4"),
  ('      {modalEl}\n', '      {toastEl}{modalEl}\n')) + '\n')
P.append(O("  if (screen === 'payment')", '  const selLine = ',
  ('{methods.length === 0 &&', '{sh.methods.length === 0 &&'),
  ('          {methods.map((m) => (\n            <button key={m.id} onClick={() => addPay(m)}', '          {sh.methods.map((pm) => (\n            <button key={pm.id} onClick={() => addPay(pm)}'),
  ("              {m.isCash ? '💵 ' : '💳 '}{m.name}</button>))}\n", "              {pm.isCash ? '💵 ' : pm.onAccount ? '📒 ' : '💳 '}{pm.name}</button>))}\n" + cut(live, '          {customer && sh.methods.some((pm) => pm.onAccount) && (', '        </div>') + '\n'),
  ("{isRefund ? (Math.abs(remaining) < 0.005 ? 'Ready to pay out' : 'Still to pay out') : remaining > 0 ? 'Remaining' : change > 0 ? 'Change' : 'Paid in full'}", "{!st.covered ? (isRefund ? 'Still to pay out' : 'Remaining') : st.change ? 'Change' : isRefund ? 'Ready to pay out' : 'Paid in full'}"),
  ("((isRefund ? Math.abs(remaining) < 0.005 : remaining <= 0) ? 'text-emerald-600' : 'text-slate-900')}>{money(isRefund ? Math.abs(remaining) : remaining > 0 ? remaining : change)}</div>", "(st.covered ? 'text-emerald-600' : 'text-slate-900')}>{money(Math.abs(st.covered ? st.change : st.left))}</div>"),
  ('{money(totals.total)}</div>\n          </div>', "{money(Math.abs(totals.total))}{st.rounding ? ' · Rounding ' + (isRefund ? -st.rounding : st.rounding).toFixed(2) : ''}</div>\n          </div>"),
  ('          {!isRefund && nonCash > totals.total + 0.001 && <div className="text-sm text-rose-600">Card/bank payments can\'t exceed the total. Only cash can give change.</div>}\n          {isRefund && Math.abs(remaining) >= 0.005 && pays.length > 0 && <div className="text-sm text-amber-700">Refund pay-outs must equal the refund total exactly.</div>}\n', '          {payProblem && <div className="text-sm text-rose-600">{payProblem}</div>}\n'),
  ('setPays((prev) => prev.filter((x) => x.key !== p.key)); }} className', 'setPays((prev) => prev.filter((x) => x.key !== p.key)); }} disabled={!!busy} className'),
  ('{!session && <div className="text-xs text-amber-700">Open a session', '{!selling && <div className="text-xs text-amber-700">Open a session'),
  ('      {modalEl}\n', '      {toastEl}{modalEl}\n')) + '\n')
lines = L('            {all.map((l) => { const bad = lotsMissing(l); return (', '          </div>', ("(l.isComboParent && l.qty ? shownFor({ ...l, disc: 0 }) / l.qty : l.price).toFixed(2)", 'unitOf(l).toFixed(2)'))
tiles = L('            {tiles.slice(0, 200).map(', '            {shown.length === 0 &&', ('tiles.slice(0, 200)', 'tiles'), ('flex flex-col h-32', 'flex flex-col h-24'), ('line-clamp-4 break-words">', 'line-clamp-2 flex-1 break-words">'), ('<div className="mt-auto flex justify-between', '<div className="flex justify-between'))
tabs = L('          {tabRows.map((r, i) => (', '          <div className="flex-1 overflow-y-auto grid gap-2')
last = O('  const selLine = ', 'function rel(v) {')
i = last.index('            {allLines.map((l) =>'); j = last.index('          </div>', last.index('</div>); })}', i))
last = last[:i] + lines + '\n' + last[j:]
i = last.index('          <div className="flex gap-1.5 overflow-x-auto pb-2">'); j = last.index('          <div className="flex-1 overflow-y-auto grid grid-cols-4')
last = last[:i] + tabs + '\n' + last[j:]
i = last.index('            {shown.map((p) => { const pr = '); j = last.index('            {shown.length === 0 &&')
last = last[:i] + tiles + '\n' + last[j:]
last = sub(last,
  ('{customer && customer.pricelistName && <div className="text-xs text-slate-500">Pricelist: {customer.pricelistName}</div>}', '{listName && <div className="text-xs text-slate-500">Pricelist: {listName}</div>}'),
  ("<span>{isRefund ? 'Refund' : 'Total'}</span><span>{money(totals.total)}</span></div>\n", "<span>{isRefund ? 'Refund' : 'Total'}</span><span>{money(isRefund ? Math.abs(totals.total) : totals.total)}</span></div>\n            {signsWhy && <div className=\"text-xs text-rose-700\">{signsWhy}</div>}\n"),
  ("isManager ? '% Disc' : '🔒 Disc'", "mayPrice ? '% Disc' : '🔒 Disc'"), ("isManager ? 'Price' : '🔒 Price'", "mayPrice ? 'Price' : '🔒 Price'"),
  ("['+/-', '+/-']", "['', '']"),
  ('<button onClick={clearOrder} disabled={readOnly || cart.length === 0}', '<button onClick={clearOrder} disabled={readOnly || (cart.length === 0 && !customer)}'),
  ('onClick={() => { const p = catalog.find((x) => x.id === selLine.productId); if (p) openLots(p, selLine.key); }}', 'onClick={() => { const p = sh.products[selLine.productId]; if (p) openLots(p, selLine.key); }}'),
  ('>Serials</button>}\n', '>Serials</button>}\n' + cut(live, '            {selLine && selLine.picks &&', '            {selLine && !selLine.refundedLine &&') + '\n'),
  ('''            <button onClick={() => { if (lotProblem) { setToast('Pick the ' + (lotProblem.tracked === 'Serial' ? 'serial numbers' : 'lot') + ' for ' + lotProblem.name.trim()); return; } setScreen('payment'); if (pays.length === 0 && methods.length === 1) addPay(methods[0]); }}
              disabled={readOnly || cart.length === 0 || (isRefund ? totals.total >= 0 : totals.total <= 0)}
              className={'flex-1 py-3 rounded-lg font-bold text-lg ' + (cart.length && !readOnly ?''', '''            <button onClick={goPay} disabled={readOnly || !signsOk}
              className={'flex-1 py-3 rounded-lg font-bold text-lg ' + (signsOk && !readOnly ?'''),
  ('py-10">No products match.</div>', 'py-10">{sh.catalog.length ? \'No products match.\' : \'No product is sold here. Tick "Available in POS" on the products to sell.\'}</div>'),
  ('      {toast && <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-sm px-4 py-2 rounded-lg z-50">{toast}</div>}\n      {modalEl}\n', '      {toastEl}{modalEl}\n'))
P.append(last + '\n')
P.append('''// a shop before it is read
function nothing() { return { name: '', manager: false, methods: [], products: {}, catalog: [], combos: {}, taxes: {}, rules: [], tabs: [], tabUp: {}, lists: [], list: '', position: '', rounding: null, presets: [], contacts: [], stock: '', unread: [] }; }''')
open(S + 'plugin_work/src/POSTerminal.js', 'w', encoding='utf-8', newline='\r\n').write('\n'.join(P) + '\n')   # Windows line endings, as the file had
print('written', len('\n'.join(P)), 'characters', '\n'.join(P).count('\n'), 'lines')
