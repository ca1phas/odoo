await ems.list('Vehicles', 'Vehicles'); await sleep(5000);
return await ems.page.evaluate(async () => {
  const col = document.querySelector('.boardDataRecordListWrap'); let e = col, names = []; for (let i = 0; e && i < 5; i++, e = e.parentElement) names.push(String(e.className).split(' ')[0]);
  const urls = [...new Set(performance.getEntriesByType('resource').map(r => r.name).filter(u => /\.js(\?|$)/.test(u)))]; const out = [];
  for (const u of urls) { let t = ''; try { t = await (await fetch(u)).text(); } catch (e) { continue; } for (const n of ['boardDataRecordListWrap', 'boardDataRecordItemWrap']) { const i = t.indexOf(n); if (i >= 0) { const a = t.slice(Math.max(0, i - 15000), i + 15000); out.push([n, (a.match(/[A-Za-z]*(?:fold|collaps|shrink|narrow)[A-Za-z]*/gi) || []).slice(0, 12)]); } } }
  return {names, files: urls.length, out}; });
