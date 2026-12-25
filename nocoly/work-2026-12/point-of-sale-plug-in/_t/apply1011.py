"""POS-B11 and POS-B10 into the plug-in's register: the exact replacements that took the real till from version 46 to 47
   (uat/work-pos/r2/edit10.py), made in the plug-in's file. Where the plug-in's own line is another, it stands in OWN with the reason."""
import ast
S='/tmp/claude-0/s/904649822862/scratchpad/'; P=S+'plugin_work/src/POSTerminal.js'
raw=open(P,encoding='utf-8',newline='').read(); T=raw.replace('\r\n','\n')
out=[]
class V(ast.NodeVisitor):
    def visit_Call(self,n):
        if getattr(n.func,'id','')=='rep' and len(n.args)>=2 and all(isinstance(a,ast.Constant) for a in n.args[:2]): out.append((n.args[0].value,n.args[1].value))
        self.generic_visit(n)
V().visit(ast.parse(open(S+'uat/work-pos/r2/edit10.py',encoding='utf-8').read()))
def rep(a,b):
    global T
    assert T.count(a)==1,(T.count(a),a[:110]); T=T.replace(a,b)
OWN={
 "    openOrders(); setToast('To take goods back":("    openOrders(); setToast('To take goods back, find the sale here and press Refund.');\n",   # this view's button is another
"""    setPresetId(id); setTime(''); setCart((prev) => prev.map((l) => (l.isTip || below(l) ? l : turned(l))));
    setToast('Everything on this order comes back. With the receipt, press Refund at the top instead.');
"""),
 "{!isRefund && sh.tipProduct && <button":None,                                                    # no tip in this view
 "pair(isRefund ? 'Refund' : 'Total'":("<span>{isRefund ? 'Refund' : 'Total'}</span><span>{money(isRefund ? Math.abs(totals.total) : totals.total)}</span>","<span>{payOut ? 'Refund' : 'Total'}</span><span>{money(payOut ? Math.abs(totals.total) : totals.total)}</span>"),
 "setResult({ ok: true, isPaid, isRefund, said:":("setResult({ ok: true, isPaid, isRefund, refundOf:","setResult({ ok: true, isPaid, isRefund: payOut, refundOf:"),   # this view's receipt
 "<span>{Math.abs(l.qty)} {l.name}</span>":None, "Math.abs(l.qty) !== 1 && <div":None, "{co.page && s.code && !s.isRefund":None,   # the till's own receipt; this view's shows every quantity with its sign
}
same=own=0
for a,b in out:
    k=[x for x in OWN if a.startswith(x)]
    if k:
        if OWN[k[0]]: rep(*OWN[k[0]]); own+=1
        continue
    rep(a,b); same+=1
# the two lines the till's script cut out and wrote anew
live=open(S+'plugin_work/_t/till_47.js',encoding='utf-8').read()
cut=lambda t:t[t.index("  const signsOk = cart.length > 0"):t.index("  const canValidate = signsOk")]
T=T.replace(cut(T),cut(live))
open(P,'w',encoding='utf-8',newline='').write(T.replace('\n','\r\n') if '\r\n' in raw else T)
n=S+'plugin_work/src/till/names.js'; t=open(n,encoding='utf-8',newline='').read(); assert t.count('version 46')==1; open(n,'w',encoding='utf-8',newline='').write(t.replace('version 46','version 47'))
print('as they are:',same,' adapted:',own)
