src=open('work-pos/r1/live_custom_js.txt').read(); t=src
def rep(a,b):
    global t
    assert t.count(a)==1,(t.count(a),a[:80]); t=t.replace(a,b)
rep("countries: '6aacb572805aef7032869637', states: '6aace374805aef7032869ec9',\n","countries: '6aacb572805aef7032869637', states: '6aace374805aef7032869ec9',\n    packs: '6b29e14f60452c88e554dc77', units: '6aa8d14d4a73a3142152d3f6',\n")
rep("cy Countries, st States\n  const F = {\n","cy Countries, st States, pb Packaging Barcodes, un Units & Packagings\n  const F = {\n    pbCode: '6b29e1503c113f17705ec551', pbUnit: '6b29e1504c38d63d3e7e70d9', pbProduct: '6b29e1504c38d63d3e7e70db', unSize: '6aa8d19a4a22ad87b728cb79', pUnit: '6aa8ea304720c515252be609',\n")
rep("coinRows, noteRows, valueRows] = await","coinRows, noteRows, valueRows, packRows, unitRows] = await")
rep("rows(W.values).catch(none)]);","rows(W.values).catch(none),\n        ...[W.packs, W.units].map((ws) => rows(ws).catch(() => { if (!unread.includes(PACKS)) unread.push(PACKS); return []; }))]);")
rep("      const PLACE = \"this shop's","      const PACKS = 'the barcodes of packs, so a pack cannot be scanned';\n      const PLACE = \"this shop's")
rep("      const allowed = ids(cfg[F.cfgMethods]), offered","""      // the barcode of a pack: its product, and how many of the product's own unit are in it
      const size = {}, packs = {};
      unitRows.forEach((u) => { size[u.rowid] = num(u[F.unSize]); });
      packRows.forEach((b) => { const p = products[one(b[F.pbProduct])], own = p && size[one(tmpl[p.tmplId][F.pUnit])], inPack = size[one(b[F.pbUnit])];
        if (b[F.pbCode] && own && inPack) packs[String(b[F.pbCode]).trim()] = { productId: p.id, qty: Math.round(inPack / own * 1e6) / 1e6 }; });

      const allowed = ids(cfg[F.cfgMethods]), offered""")
rep("        products, catalog, combos, taxes, rules,","        products, catalog, packs, combos, taxes, rules,")
rep("products: {}, catalog: [], combos: {}, taxes: {}","products: {}, catalog: [], packs: {}, combos: {}, taxes: {}")
rep("  function tapProduct(p) {","  function tapProduct(p, n = 1) {")
rep("    if (p.tracked) { openLots(p, null); return; }\n    addLine(p, []);","    if (p.tracked) { openLots(p, null, n); return; }\n    addLine(p, [], n);")
rep("  function addLine(p, lots) {","  function addLine(p, lots, n = 1) {")
rep("{ ...l, qty: l.qty + 1, lots: (l.lots || []).concat(lots) }","{ ...l, qty: R(l.qty + n), lots: (l.lots || []).concat(lots) }")
rep("price: p.price, qty: 1, disc: 0, tracked: p.tracked, lots }]","price: p.price, qty: n, disc: 0, tracked: p.tracked, lots }]")
rep("  async function openLots(p, lineKey) {\n    setModal({ type: 'lots', product: p, lineKey, loading: true","  async function openLots(p, lineKey, n = 1) {\n    setModal({ type: 'lots', product: p, lineKey, qty: n, loading: true")
rep("setModal({ type: 'lots', product: p, lineKey, loading: false","setModal({ type: 'lots', product: p, lineKey, qty: n, loading: false")
rep("if (!m.lineKey) { addLine(m.product, [x]); return; }","if (!m.lineKey) { addLine(m.product, [x], m.qty); return; }")
rep("""          const p = sh.catalog.find((x) => x.barcode === code || x.code === code);
          if (p) { tapProduct(p); setToast('Scanned ' + p.name); } else""","""          const own = sh.catalog.find((x) => x.barcode === code || x.code === code), pack = own ? null : sh.packs[code];
          const p = own || (pack && sh.catalog.find((x) => x.id === pack.productId));
          if (p) { tapProduct(p, pack ? pack.qty : 1); setToast('Scanned ' + (pack ? pack.qty + ' x ' : '') + p.name); } else""")
open('work-pos/r1/new8.jsx','w').write(t); print(len(src),len(t))
