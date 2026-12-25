src=open('work-pos/r1/live_custom_js.txt').read(); t=src
def rep(a,b,n=1):
    global t
    assert t.count(a)==n,(t.count(a),a[:110]); t=t.replace(a,b)
# goods that come back stand below zero on the order
rep("  function tapProduct(p, n = 1) {","  const takesBack = !!preset && preset.isReturn && !isRefund;                    // Return Mode: everything on the order comes back\n  const below = (l) => l.qty < 0 || Object.is(l.qty, -0);\n  function tapProduct(p, n = 1) {")
rep("    if (p.isCombo) { openCombo(p, null); return; }\n    if (p.tracked) { openLots(p, null, n); return; }","    if (p.isCombo) { openCombo(p, null); return; }\n    if (takesBack) n = -n;\n    if (p.tracked) { openLots(p, null, n); return; }")
rep("!l.isComboParent && !l.note && p.tracked !== 'Lot');","!l.isComboParent && !l.note && p.tracked !== 'Lot' && below(l) === n < 0);")
rep("qty = line ? line.qty : 1;","qty = line ? line.qty : takesBack ? -1 : 1;")
# lots: goods that come back are not in the shop
rep("      cart.forEach((l) => { if (l.key !== lineKey || l.tracked === 'Serial') (l.lots","      const own = cart.find((l) => l.key === lineKey), back = own ? below(own) : n < 0;\n      cart.forEach((l) => { if (below(l) === back && (l.key !== lineKey || l.tracked === 'Serial')) (l.lots")
rep("name: x[F.lotName] || x.rowid, onHand: R((here[x.rowid] || 0) - (used[x.rowid] || 0)),","name: x[F.lotName] || x.rowid, onHand: R((here[x.rowid] || 0) - (back ? 0 : used[x.rowid] || 0)),")
rep(".filter((x) => x.onHand > 0)\n",".filter((x) => (back ? p.tracked === 'Lot' || (x.onHand <= 0 && !used[x.id]) : x.onHand > 0))\n")
rep("setModal({ type: 'lots', product: p, lineKey, qty: n, loading: false, q: '', list });","setModal({ type: 'lots', product: p, lineKey, qty: n, loading: false, q: '', list, back });")
rep("      return { ...l, lots, qty: Math.max(l.qty, lots.length) };","      return { ...l, lots, qty: below(l) ? Math.min(l.qty, -lots.length) : Math.max(l.qty, lots.length) };")
rep("'lot'} of this product is on hand{sh.stock ? ' in ' + sh.stock : ''}.</div>}","'lot'} of this product {modal.back ? 'is known that could come back' : 'is on hand' + (sh.stock ? ' in ' + sh.stock : '')}.</div>}")
rep('<span className="text-emerald-700">On hand {x.onHand}</span>','{!(modal.back && x.onHand <= 0) && <span className="text-emerald-700">On hand {x.onHand}</span>}')
# the key +/- and typing
rep("    if (line.comboParent && cart.some((l) => l.key === line.comboParent)) { setToast('Change the combo itself: it is one line.'); return; }\n    let nb = buf;\n",
"""    if (line.comboParent && cart.some((l) => l.key === line.comboParent)) { setToast('Change the combo itself: it is one line.'); return; }
    if (k === 'sign') {
      if (line.refundedLine) { setToast('A refund only gives back goods.'); return; }
      if (line.isTip) { setToast('A tip cannot come back.'); return; }
      if (takesBack) { setToast('With ' + preset.name + ' everything on the order comes back.'); return; }
      setCart((prev) => prev.map((l) => (l.key === line.key || l.comboParent === line.key ? turned(l) : l))); setBuf(''); setMode('qty'); return;
    }
    let nb = buf;
""")
rep("  function applyLine(line, n) {","  // goods handed over become goods that come back, and the other way round; their serial numbers are picked again\n  const turned = (l) => ({ ...l, qty: -l.qty, lots: [] });\n  function applyLine(line, n) {")
rep("-Math.min(Math.abs(qty) || 0, l.maxRefund) : qty };","-Math.min(Math.abs(qty) || 0, l.maxRefund) : takesBack || below(l) ? -Math.abs(qty) : qty };")
rep("""  // goods come back through the sale they were sold on: a return preset opens the orders, and Refund puts that preset on the order
""","""  // a preset with Return Mode turns every quantity on the order below zero, and those that follow
""")
rep("""    openOrders(); setToast('To take goods back, find the sale here and press Refund.');
""","""    setPresetId(id); setTime(''); setCart((prev) => prev.map((l) => (l.isTip || below(l) ? l : turned(l))));
    setToast('Everything on this order comes back. With the receipt, open Orders and press Refund instead.');
""")
rep("['', ''], ['0', '0'], ['.', '.'], ['back', '⌫']], pressPad, mode)","[isRefund ? '' : 'sign', isRefund ? '' : '+/-'], ['0', '0'], ['.', '.'], ['back', '⌫']], pressPad, mode)")
# an order may give back more than it sells
a=t.index("  const signsOk = cart.length > 0"); b=t.index("  const canValidate = signsOk"); 
t=t[:a]+"""  const signsOk = cart.length > 0 && cart.every((l) => (isRefund ? l.qty < 0 : l.qty)) && (!isRefund || totals.total <= 0);
  const signsWhy = signsOk || !cart.length ? '' : isRefund ? 'A refund gives back goods: every quantity must be below 0.' : 'A quantity is 0. Change it or remove the line.';
"""+t[b:]
rep("  const nonCash = R(","  const payOut = isRefund || totals.total < 0;                                   // the shop pays: a refund, or goods back for more than what is sold\n  const nonCash = R(")
rep(": !isRefund && nonCash > st.due",": !payOut && nonCash > st.due")
rep(": isRefund && (st.change || tenders.some(",": payOut && (st.change || tenders.some(")
rep("? '0' : (isRefund ? '-' : '') + nb }","? '0' : (payOut ? '-' : '') + nb }")
rep("{isRefund ? 'Pay out with' : 'Payment methods'}","{payOut ? 'Pay out with' : 'Payment methods'}")
rep("(isRefund ? 'Still to pay out' : 'Remaining') : st.change ? 'Change' : isRefund ? 'Ready to pay out'","(payOut ? 'Still to pay out' : 'Remaining') : st.change ? 'Change' : payOut ? 'Ready to pay out'")
rep("{isRefund ? 'Refund total ' : 'Total due '}","{payOut ? 'Refund total ' : 'Total due '}")
rep("(isRefund ? -st.rounding : st.rounding)","(payOut ? -st.rounding : st.rounding)")
rep("{!isRefund && sh.tipProduct && <button","{!payOut && sh.tipProduct && <button")
rep("(isRefund ? 'Validate refund' : 'Validate')","(payOut ? 'Validate refund' : 'Validate')")
rep("pair(isRefund ? 'Refund' : 'Total', money(isRefund ? Math.abs(totals.total) : totals.total)","pair(payOut ? 'Refund' : 'Total', money(payOut ? Math.abs(totals.total) : totals.total)")
rep("{isRefund ? 'Refund' : 'Payment'}</button>","{payOut ? 'Refund' : 'Payment'}</button>")
rep("setResult({ ok: true, isPaid, isRefund, said:","setResult({ ok: true, isPaid, isRefund: payOut, said:")
rep("setResult({ ok: false, isRefund, error:","setResult({ ok: false, isRefund: payOut, error:")
rep("'Nothing was ' + (isRefund ? 'refunded' : 'sold')","'Nothing was ' + (payOut ? 'refunded' : 'sold')")
# receipt
rep("<span>{Math.abs(l.qty)} {l.name}</span>","<span>{l.qty * up} {l.name}</span>")
rep("Math.abs(l.qty) !== 1 && <div","Math.abs(l.qty) !== 1 && <div")
rep("{co.page && s.code && !s.isRefund && !s.invoice","{co.page && s.code && !s.isRefund && s.total >= 0 && !s.invoice")
open('work-pos/r2/new10.jsx','w').write(t); print(len(src),len(t))
