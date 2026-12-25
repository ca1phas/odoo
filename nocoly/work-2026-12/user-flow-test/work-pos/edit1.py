import sys; sys.path.insert(0,'.')
from fixlib import *
src=open('work-pos/live_custom_js.txt').read(); t=src
def rep(a,b):
    global t
    assert t.count(a)==1,(t.count(a),a[:80]); t=t.replace(a,b)
# B16
rep("{sh.manager && !x.move && !x.ask && <button onClick={() => set({ move:","{sh.manager && x.s.state === K.sesInProgress && !x.move && !x.ask && <button onClick={() => set({ move:")
rep("    if (!String(x.move.reason || '').trim()) throw new Error('Give a reason.');\n",
    "    if (!String(x.move.reason || '').trim()) throw new Error('Give a reason.');\n    // the drawer is counted while the session closes: no money goes in or out until it is open again\n    if (keys((await detail(W.sessions, x.s.id))[F.sesState])[0] !== K.sesInProgress) { await readBox(); throw new Error('Session ' + x.s.name + ' is being closed: cash can no longer be moved.'); }\n")
# B11
rep("['+/-', '+/-'], ['0', '0'], ['.', '.'], ['back', '⌫']], pressPad, mode)","['', ''], ['0', '0'], ['.', '.'], ['back', '⌫']], pressPad, mode)")
rep("<button key={k[0]} onClick={() => onPress(k[0])} className={'h-9","<button key={k[0]} onClick={() => onPress(k[0])} disabled={!k[0]} className={'h-9")
rep("""    } else if (k === '+/-') {
      if (mode !== 'qty') return;
      nb = buf.startsWith('-') ? buf.slice(1) : '-' + (buf || String(line.qty));
""","")
# B10
rep("<select value={presetId} onChange={(e) => setPresetId(e.target.value)}","<select value={presetId} onChange={(e) => choosePreset(e.target.value)}")
rep("        <button onClick={() => { setModal({ type: 'orders', q: '', list: [] }); searchOrders(''); }} disabled","        <button onClick={openOrders} disabled")
rep("  function removeLine(key) {","""  function openOrders() { setModal({ type: 'orders', q: '', list: [] }); searchOrders(''); }
  // goods come back through the sale they were sold on: a return preset opens the orders, and Refund puts that preset on the order
  function choosePreset(id) {
    const p = sh.presets.find((x) => x.id === id);
    if (!p || !p.isReturn) { setPresetId(id); return; }
    openOrders(); setToast('To take goods back, find the sale here and press Refund.');
  }
  function removeLine(key) {""")
rep("cart.some((l) => !(l.qty > 0)) ? 'Every quantity in a sale must be above 0. To take goods back,","cart.some((l) => !(l.qty > 0)) ? 'Every quantity in a sale must be above 0. To take goods back,")
open('work-pos/new.jsx','w').write(t)
print(len(src),len(t))
