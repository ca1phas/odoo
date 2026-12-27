for (const [k, id] of [['ops','6ab7b6d9e320fa9d4cd873ec'],['perf','6ab353b77e7f0f2333bec7d2'],['mgr','6abcad28bd1c7ff41152f308'],['ana','6b2abd78234ba14d93ba6d26']]) {
  const got = []; const h = async r => { if (/report\/getData/i.test(r.url())) { const j = await r.json().catch(() => null); if (j?.data?.name) got.push(j.data); } }; page.on('response', h);
  await ems.go('/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9/6b2e398f6f4d484d6cd652b9/' + id, true); await sleep(14000); page.off('response', h);
  log(k, got.map(d => `${d.name} [${L.wsMeta(d.appId)?.name || d.appId}] x=${d.xaxes?.controlName || ''} y=${(d.yaxisList || []).map(y => y.controlName).join(',')}`).join(' ; '));
  await ems.shot('19-' + k); }
