"""Makes register/ (for the deck) out of src/POSTerminal.js and src/till: the same functions and screens; only what ties them to the old plug-in is another."""
import re
S='/tmp/claude-0/s/904649822862/scratchpad/plugin_work/'
t=open(S+'src/POSTerminal.js',encoding='utf-8',newline='').read().replace('\r\n','\n')
def rep(a,b):
    global t
    assert t.count(a)==1,(t.count(a),a[:100]); t=t.replace(a,b)
rep("import { useNav } from './ui/nav';\n","")
rep("from './till/basics';\n","from './till/basics';\nimport './till.css';\n")
rep("export default function POSTerminal({ terminal, onBack, visible, readOnly: ro, order: handed, onTaken }) {\n  const { go } = useNav();\n","function Till({ terminal, onBack, visible, readOnly: ro, order: handed, onTaken, go }) {\n")
rep("// between \"reading and writing\" and \"UI\" are that script's own, copied as they are (its names, sums and helpers are in src/till), so that","// between \"reading and writing\" and \"UI\" are that script's own, copied as they are (its names, sums and helpers are in ./till), so that")
rep("// a shop before it is read\n","""// Printed from the receipt, only the receipt comes out, whatever page the register stands on: a copy of it stands alone on the paper.
function printReceiptOnly() {
  const all = document.documentElement; let copy = null;
  const off = () => { if (copy) copy.remove(); copy = null; all.classList.remove('pos-till-prints'); };
  const on = () => {
    off();
    const receipt = document.getElementById('pos-receipt');
    if (!receipt || !receipt.getClientRects().length) return;                      // another page is on the screen: it prints as it is
    copy = document.createElement('div'); copy.className = 'pos-till pos-till-paper'; copy.appendChild(receipt.cloneNode(true));
    document.body.appendChild(copy); all.classList.add('pos-till-prints');
  };
  window.addEventListener('beforeprint', on); window.addEventListener('afterprint', off);
  return () => { off(); window.removeEventListener('beforeprint', on); window.removeEventListener('afterprint', off); };
}
// Every rule of till.css stands under .pos-till, so the register brings its own look and touches nothing around it.
export default function Register(props) {
  useEffect(printReceiptOnly, []);
  return <div className="pos-till"><Till {...props} /></div>;
}

// a shop before it is read
""")
open(S+'register/index.js','w',encoding='utf-8').write(t)
for f in ('names.js','sums.js','basics.js'):
    open(S+'register/till/'+f,'w',encoding='utf-8').write(open(S+'src/till/'+f,encoding='utf-8').read())
h=open(S+'src/hap.js',encoding='utf-8').read()
a=h.index('const lowerFirst'); b=h.index('export const appId')
open(S+'register/hap.js','w',encoding='utf-8').write("// The way to the server: window.api.call runs as the signed-in user, so the app's own permissions hold.\n"+h[a:b].rstrip()+'\n')
