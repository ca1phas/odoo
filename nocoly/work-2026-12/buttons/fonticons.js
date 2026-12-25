const l = await api.find('Leads', 'TEST UAT CRM', ['Opportunity']);
await openRow('6ab0cfb1805aef703286d929', l[0]._rowid);
const names = await page.evaluate(() => {
  const o = new Set();
  for (const s of document.styleSheets) {
    let r;
    try { r = s.cssRules; } catch (e) { continue; }
    for (const x of r || []) {
      const t = x.selectorText || '';
      for (const m of t.matchAll(/\.icon-([\w-]+)::?before/g)) o.add(m[1]);
    }
  }
  return [...o];
});
log(names.length);
log(names.filter((n) => /close|cancel|block|undo|play|pause|stop|delete|trash|restore|remove|wrong|clear|forbid|reject|archive|return|back|revert|box|package/i.test(n)).join(' '));
await page.screenshot({ path: '/tmp/claude-0/s/904649822862/scratchpad/buttons/lead.jpg', type: 'jpeg', quality: 80, clip: { x: 40, y: 70, width: 1320, height: 120 } });
