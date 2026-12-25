import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
def new(c):
    def rep(a,b):
        nonlocal c; assert c.count(a)==1,(c.count(a),a[:70]); c=c.replace(a,b)
    rep("(group_payment); money in and money out are separate payments.","(group_payment). Documents of one holder that go opposite ways, as an invoice and a credit note, share one payment\n// of what is left between them, when the bank account of each way is one and the same (_compute_batches): first the credit notes are matched\n// with the invoices (pairs), then the payment pays what is left.")
    rep("count, count2, say\n","count, count2, say; pairs (doc, with: two documents to match before\n//               the payments are made), pcount\n")
    rep("return {first: [], second: [], count: '0', count2: '0', say: 'No payment was made. ' + why};","return {first: [], second: [], count: '0', count2: '0', pairs: [], pcount: '0', say: 'No payment was made. ' + why};")
    rep("""  open.forEach(function (d) {
    var way = IN.indexOf(d.type) >= 0 ? 'Receive' : 'Send';
    if (!method[way]) lacks = way;
    var alone = each || d.early === '1' || d.part === '1' || !d.holder;
    var key = alone ? d.id : [d.holder, d.acc, d.curkey, way, way === 'Send' ? d.bank : ''].join('|');
    if (!at[key]) { at[key] = {way: way, docs: []}; groups.push(at[key]); }
    at[key].docs.push(d);
  });
""","""  function wayOf(d) { return IN.indexOf(d.type) >= 0 ? 'Receive' : 'Send'; }
  function alone(d) { return each || d.early === '1' || d.part === '1' || !d.holder; }
  var banks = {};                                  // of each holder and way: the bank accounts its documents name
  open.forEach(function (d) { if (!alone(d)) { var b = banks[d.holder] = banks[d.holder] || {Receive: {}, Send: {}}; b[wayOf(d)][str(d.bank)] = 1; } });
  function one_(o) { return Object.keys(o).length === 1; }
  open.forEach(function (d) {
    var way = wayOf(d), own = alone(d), both = !own && one_(banks[d.holder].Receive) && one_(banks[d.holder].Send);
    var key = own ? d.id : both ? [d.holder, d.acc, d.curkey].join('|') : [d.holder, d.acc, d.curkey, way, way === 'Send' ? d.bank : ''].join('|');
    if (!at[key]) { at[key] = {way: way, docs: [], all: []}; groups.push(at[key]); }
    at[key].docs.push(d); at[key].all.push(d);
  });
  // opposite ways in one group: match them with each other, the payment is for what is left
  var pairs = [], off = {}, offs = [], nothing = 0;
  groups.forEach(function (g) {
    var cents = function (d) { return Math.round(num(d.amount) * 1000); };
    var ins = g.all.filter(function (d) { return wayOf(d) === 'Receive'; }), outs = g.all.filter(function (d) { return wayOf(d) === 'Send'; });
    g.all.forEach(function (d) { d.left = cents(d); });
    if (!ins.length || !outs.length) return;
    var i = 0, o = 0, c = g.docs[0].cur, dec = g.docs[0].dec > 1 ? g.docs[0].dec : 2;
    if (!off[c]) { off[c] = {x: 0, dec: dec}; offs.push(c); }
    while (i < ins.length && o < outs.length) {
      var x = Math.min(ins[i].left, outs[o].left);
      pairs.push({doc: ins[i].id, with: outs[o].id, item: '', mode: 'match'});
      ins[i].left -= x; outs[o].left -= x; off[c].x += x / 1000;
      if (!ins[i].left) i++;
      if (!outs[o].left) o++;
    }
    g.docs = g.all.filter(function (d) { return d.left > 0; });
    if (g.docs.length) g.way = wayOf(g.docs[0]); else nothing++;
  });
  if (pairs.length > 100) return no('More than 100 invoices and credit notes would have to be matched with each other first. Select fewer.');
  groups = groups.filter(function (g) { return g.docs.length; });
  groups.forEach(function (g) { if (!method[g.way]) lacks = g.way; });
""")
    rep("total += num(x.amount); if (x.partner","total += x.left / 1000; if (x.partner")
    rep("one = false; if (x.ref || x.no) refs[x.ref || x.no] = 1; });","one = false; });\n    g.all.forEach(function (x) { if (x.ref || x.no) refs[x.ref || x.no] = 1; });")
    rep("""  var say = (pays""","""  var used = !pairs.length ? '' : 'Invoices and credit notes were matched with each other first, for ' + offs.map(function (c) { return c + ' ' + show(off[c].x, off[c].dec); }).join(' and ') + '.';
  if (!pays.length) return {first: [], second: [], count: '0', count2: '0', pairs: pairs, pcount: String(pairs.length), say: used + ' Nothing was left to pay, so no payment was made.'};
  var say = (pays""")
    rep("  if (out.length) say +=","  if (used) say += '\\n' + used;\n  if (out.length) say +=")
    rep("count2: String(Math.max(pays.length - 100, 0)), say: say};","count2: String(Math.max(pays.length - 100, 0)), pairs: pairs, pcount: String(pairs.length), say: say};")
    c=c.replace(", nothing = 0;",";").replace(" else nothing++;","")
    return c
if __name__=='__main__':
    import json,glob,base64,subprocess
    b=json.load(open(sorted(glob.glob('/tmp/claude-0/s/904649822862/scratchpad/uat/fixes/backup/6b2ac40cf628c04aa3d1ba51.*.json'))[-1]))
    old=b['details']['6b2ac4a9ffa867db91989654']['code']; n=new(old)
    open('b8old.js','w').write(old); open('b8new.js','w').write(n)
