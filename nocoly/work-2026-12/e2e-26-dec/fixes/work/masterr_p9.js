await ems.list('Vehicles', 'Vehicles'); await sleep(4000);
return await ems.page.evaluate(async () => {
  const urls = [...new Set(performance.getEntriesByType('resource').map(r => r.name).filter(u => /\.js(\?|$)/.test(u)))]; const out = [];
  for (const u of urls) { let t = ''; try { t = await (await fetch(u)).text(); } catch (e) { continue; }
    for (const m of t.matchAll(/boardDataRecordListWrap|boardListWrapper|boardTitleWrapper|board-title-item/g)) { const a = t.slice(Math.max(0, m.index - 6000), m.index + 6000); out.push([m[0], m.index, (a.match(/fold|collaps|shrink|narrow|minimi/gi) || []).join(',').slice(0, 100)]); } }
  return out.slice(0, 12); });
