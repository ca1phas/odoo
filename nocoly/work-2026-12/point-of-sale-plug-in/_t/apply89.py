"""POS-B8 and POS-B9 into the plug-in's register: the exact replacements that changed the real till (uat/work-pos/r1/edit8.py, edit9.py),
   made in the plug-in's files. Where the plug-in's own line is another, the pair stands in OWN below with the reason."""
import ast
S='/tmp/claude-0/s/904649822862/scratchpad/'
P={k:S+'plugin_work/src/'+v for k,v in {'reg':'POSTerminal.js','names':'till/names.js'}.items()}
RAW={k:open(p,encoding='utf-8',newline='').read() for k,p in P.items()}; T={k:v.replace('\r\n','\n') for k,v in RAW.items()}
def pairs(path):
    out=[]
    class V(ast.NodeVisitor):
        def visit_Call(self,n):
            if getattr(n.func,'id','')=='rep' and len(n.args)==2 and all(isinstance(a,ast.Constant) for a in n.args): out.append((n.args[0].value,n.args[1].value))
            self.generic_visit(n)
    V().visit(ast.parse(open(path,encoding='utf-8').read())); return out
def rep(k,a,b):
    assert T[k].count(a)==1,(k,T[k].count(a),a[:100]); T[k]=T[k].replace(a,b)
left=lambda t:'\n'.join(l[2:] if l.startswith('  ') else l for l in t.split('\n'))
asis=[]; own=[]
OWN={ # start of the till's old text -> (file, old text here, new text here)
 'cy Countries, st States':('names','cy Countries, st States\nexport const F = {\n',"cy Countries, st States, pb Packaging Barcodes, un Units & Packagings\nexport const F = {\n  pbCode: '6b29e1503c113f17705ec551', pbUnit: '6b29e1504c38d63d3e7e70d9', pbProduct: '6b29e1504c38d63d3e7e70db', unSize: '6aa8d19a4a22ad87b728cb79', pUnit: '6aa8ea304720c515252be609',\n"),
 # this view reads no coins and notes for the register
 'coinRows, noteRows, valueRows] = await':('reg','rounding, opType, valueRows] = await','rounding, opType, valueRows, packRows, unitRows] = await'),
 # no invoice here; an unpaid order can be open
 "setPaySel(null); setNote(''); setToInvoice(false); }":('reg',"setPaySel(null); setNote(''); setUnpaid(null); }","setPaySel(null); setNote(''); setTime(''); setUnpaid(null); }"),
 # an unpaid order is paid as it stands (it has no preset on the screen): the check comes before both
 '      order = did(W.orders':('reg',"      if (unpaid) await update(W.orders, unpaid.id,","""      // another till may have given the last place of this time away
      const timed = preset && preset.timed && !isRefund && time;
      if (timed && time > at && ((await timesTaken(presetId))[time] || 0) >= preset.slots) { setTime(''); throw new Error(sayTime(time) + ' is full by now. Choose another time.'); }
      if (unpaid) await update(W.orders, unpaid.id,"""),
 # this view's receipt is made from what was saved, in `validate`
 "preset: (rel(o[F.oPreset])[0]":('reg',"shop: sh.name, preset: preset ? preset.name : '' });","shop: sh.name, preset: preset ? preset.name : '', time: String(o[F.oTime] || '').slice(0, 16) });"),
 '{s.preset && <div className="text-center">':('reg','{result.preset && <div>Preset: {result.preset}</div>}',"{result.preset && <div>Preset: {result.preset}{result.time ? ': ' + sayTime(result.time, result.date) : ''}</div>}"),
 # the button with the clock: this view has no `chip`; it is gone on the receipt screen, as in the till's version 46
 "p.feeAmt) + ')' : ''}</option>)}":None,
 "' : 'RM ' + p.feeAmt) + ')' : ''}</option>)}":('reg',"p.feeAmt) + ')' : ''}</option>)}\n          </select>)}\n","""p.feeAmt) + ')' : ''}</option>)}
          </select>)}
        {preset && preset.timed && !isRefund && screen !== 'receipt' && <button onClick={() => openTimes(preset)} disabled={readOnly || !!busy} title="Preset Time" className="bg-white/15 hover:bg-white/25 px-2 py-1 rounded whitespace-nowrap">🕑 {time ? sayTime(time) : '--:--'}</button>}
"""),
 '{preset && preset.timed && !isRefund && <button':None,
}
for f in ('edit8.py','edit9.py'):
    for a,b in pairs(S+'uat/work-pos/r1/'+f):
        hit=[k for k in OWN if a.startswith(k)]
        if hit:
            o=OWN[max(hit,key=len)]
            if o: rep(*o); own.append(o[1][:60])
            continue
        if T['reg'].count(a)==1: rep('reg',a,b)
        elif T['names'].count(left(a))==1: rep('names',left(a),left(b))
        elif T['names'].count(a)==1: rep('names',a,left(b))
        else: raise SystemExit('no place for '+repr(a[:120]))
        asis.append(a[:50])
# this view's windows have no line for an error of their own: the times say theirs as the window Refund an order does
rep('reg',"""bg-amber-50">{modal.why}</div>}
      {modal.loading ? <div""","""bg-amber-50">{modal.why}</div>}
      {modal.error && <div className="px-4 py-2 text-sm text-rose-600">{modal.error}</div>}
      {modal.loading ? <div""")
rep('names',"of POS System (25 December 2026).","of POS System (25 December 2026, version 46).")
for k,p in P.items(): open(p,'w',encoding='utf-8',newline='').write(T[k].replace('\n','\r\n') if '\r\n' in RAW[k] else T[k])
print('as they are:',len(asis),' adapted:',len(own)); [print('   ',x) for x in own]
