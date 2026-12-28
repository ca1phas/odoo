await ems.list('Vehicles', 'Vehicles'); await sleep(5000);
return await ems.page.evaluate(async () => {
  const urls = [...new Set(performance.getEntriesByType('resource').map(r => r.name).filter(u => /\.js(\?|$)/.test(u)))]; const out = {files: urls.length, hits: []};
  for (const u of urls) { let t = ''; try { t = await (await fetch(u)).text(); } catch (e) { continue; }
    if (!/boardDataRecordListWrap|boardListWrapper|BoardView/.test(t)) continue;
    const m = [...t.matchAll(/.{60}(?:fold|collaps)[A-Za-z]*.{60}/gi)].map(x => x[0]).filter(x => /board|group|column|kanban/i.test(x)).slice(0, 12); out.hits.push([u.split('/').pop().slice(0, 50), t.length, m]); }
  const c = document.querySelector('.boardDataRecordListWrap'); out.head = c ? c.outerHTML.slice(0, 500).replace(/style="[^"]*"/g, '') : 'no column'; return out; });
