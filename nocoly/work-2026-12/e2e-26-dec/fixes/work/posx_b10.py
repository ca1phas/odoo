"""E2E-POS-B9 and -B10 in the code of the till and in the register of the deck, which carries the same functions.   posx_b10.py <file> <file to write> [back]
back: takes exactly these changes out of the code again and leaves what others changed since."""
import sys
src,out=sys.argv[1:3]; BACK=sys.argv[3:]==['back']; t=open(src,encoding='utf-8',newline='').read()
def put(old,new,n=1):
    global t
    if BACK: old,new=new,old
    if t.count(old)!=n: sys.exit(f'STOPPED: found {t.count(old)} times, not {n}: {old[:90]}')
    t=t.replace(old,new)
# B9: a search for more than five words
put("""  async function rows(worksheetId, filterControls, keyWords, most) {
    let out = [], page = 1;
""","""  async function rows(worksheetId, filterControls, keyWords, most) {
    // the word search looks at five words at most: the words after them are looked for among the records that the first five bring
    const words = String(keyWords || '').split(/\\s+/).filter(Boolean);
    if (words.length > 5) {
      const first = await rows(worksheetId, filterControls, words.slice(0, 5).join(' '));
      return first.length ? rows(worksheetId, [{ controlId: 'rowid', dataType: 2, spliceType: 1, filterType: 2, values: first.map((r) => r.rowid) }], words.slice(5).join(' '), most) : [];
    }
    let out = [], page = 1;
""")
# B10: every line of a receipt shown the same way
put("""    const lines = underParents(ls.map((l) => ({ id: l.rowid, of: one(l[F.lComboParent]), ...asSold(l), child: ids(l[F.lComboParent]).length > 0, parent: l[F.lIsComboParent] === '1', shown: R(asSold(l).sums.gross + ls.filter((x) => one(x[F.lComboParent]) === l.rowid).reduce((a, x) => a + asSold(x).sums.gross, 0)),""",
"""    // Whoever adds the lines up comes to a figure below them: with a price that has its tax in it on the receipt every line is shown with its
    // taxes, as Odoo does, and they make the total; without one no line is, and they make the subtotal.
    const taxed = ls.some((l) => asSold(l).rates.included), seen = (l, qty = l.qty, disc = l.disc) => lineSums(l.price, qty, disc, l.rates)[taxed ? 'total' : 'gross'];
    const lines = underParents(ls.map((l) => ({ id: l.rowid, of: one(l[F.lComboParent]), ...asSold(l), child: ids(l[F.lComboParent]).length > 0, parent: l[F.lIsComboParent] === '1', each: seen(asSold(l), 1, 0), shown: R(seen(asSold(l)) + ls.filter((x) => one(x[F.lComboParent]) === l.rowid).reduce((a, x) => a + seen(asSold(x)), 0)),""")
put("""      sub: sum((l) => l.sums.sub), total:""","""      taxed, sub: sum((l) => l.sums.sub), total:""")
put("""      off: R(sum((l) => (l.price < 0 ? -l.sums.gross : lineSums(l.price, l.qty, 0, l.rates).gross - l.sums.gross))),""","""      off: R(sum((l) => (l.price < 0 ? -seen(l) : seen(l, l.qty, 0) - seen(l)))),""")
put("""{l.price.toFixed(2)} / unit</div>""","""{l.each.toFixed(2)} / unit</div>""")
put("""% discount off{l.parent ? '' : ' on ' + l.price.toFixed(2)}</div>""","""% discount off{l.parent ? '' : ' on ' + l.each.toFixed(2)}</div>""")
put("""{pair('Subtotal', n(s.sub))}""","""{pair(s.taxed ? 'Subtotal without tax' : 'Subtotal', n(s.sub))}""")
open(out,'w',encoding='utf-8',newline='').write(t); print('written',out,len(t))
