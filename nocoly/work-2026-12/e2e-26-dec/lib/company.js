// One setting of the company on for a few minutes, and back (E2E-NEW-25 to 28, 27 December 2026).
//   const Co = process.mainModule.require(path.join(L.ROOT, 'lib/company.js'))(ems, api, L, log);
//   await Co.keep()              once, before everything: the whole record into tmp/extraf/company-before.json (private data: never print it, never commit it)
//   await Co.stored(field)       what is stored now ('on', 'off', a number, '')
//   await Co.diff()              names of the fields that differ now from that file ([] = the company is as before)
//   await Co.on(field, value)    types this one field, saves only when the form differs from the stored record in this field alone, then compares the whole record
//   await Co.off(field)          puts back what stands in the file (three tries), then compares the whole record with the file
//   await Co.history(since)      the company's own log since 'YYYY-MM-DD HH:MM:SS': [{at, fields}]
// Every change is made in a window of its own, and that window lets one call through: this one field on this one record. Only names of fields are ever returned or printed.
module.exports = (ems, api, L, log) => {
  const fs = require('fs'), path = require('path'), { sleep, norm } = L;
  const FILE = path.join(L.ROOT, 'tmp/extraf/company-before.json'), NAME = 'NOCOLY SDN. BHD.', MAY = ['Purchase Approval Minimum Amount', 'Sales Credit Limit', 'Lock Confirmed Purchases', 'Lock Confirmed Sales'];
  const HOURLY = 'Stock Report Refreshed At (Service)';      // a job of the app writes it at every full hour: no setting, reported but no reason to stop
  const STAMP = ['utime', 'uaid'], COMPUTED = [30, 31, 37, 38, 53];      // who changed the record last and when; fields that nobody types
  const m = L.wsMeta('Companies'), ctl = k => m.controls.find(c => c.controlId === k), nameOf = k => (ctl(k) || {}).controlName || k, J = s => { try { return JSON.parse(s); } catch (e) { return null; } };
  const nameId = L.fieldOf(m, 'Company Name').controlId;
  async function call(p, act, data) {      // reading only
    if (!/^Worksheet\/(GetRowDetail|GetFilterRows|GetWorksheetOperationLogs)$/.test(act)) throw new Error('company.js only reads through here');
    if (!/nocoly\.com/.test(p.url())) await p.goto(L.BASE + '/favicon.ico').catch(() => {});
    const r = await Promise.race([p.evaluate(async ([u, d]) => { const x = await fetch(u, { method: 'POST', headers: { 'content-type': 'application/json', 'x-requested-with': 'XMLHttpRequest' }, body: JSON.stringify(d) }); return x.json().catch(() => ({ status: x.status })); }, ['/wwwapi/' + act, data]), sleep(30000).then(() => ({ slow: true }))]);
    if (!r.data) throw new Error(act + ': no answer' + (r.slow ? ' in 30 s' : '')); return r.data;
  }
  async function read(p = ems.page) {      // the whole record on two paths: neither of them is complete
    const all = await call(p, 'Worksheet/GetFilterRows', { worksheetId: m.id, viewId: m.id, appId: L.APP, searchType: 1, status: 1, pageSize: 50, pageIndex: 1, keyWords: '', filterControls: [], sortControls: [], isGetWorksheet: false });
    const mine = (all.data || all || []).filter(r => norm(r[nameId]) === NAME); if (mine.length !== 1) throw new Error(`${mine.length} companies are called ${NAME}`);
    const d = await call(p, 'Worksheet/GetRowDetail', { worksheetId: m.id, rowId: mine[0].rowid, getType: 1, appId: L.APP, getTemplate: false }), detail = J(d.rowData || '{}');
    if (!detail || detail.rowid !== mine[0].rowid) throw new Error('the company could not be read');
    return { at: new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 19).replace('T', ' '), rowId: mine[0].rowid, detail, list: mine[0] };
  }
  const plain = (k, v) => {      // relations by their ids, files by their names: links to files and copies of the related record change with every reading
    if (v === undefined || v === null) return ''; const c = ctl(k), a = typeof v === 'string' && /^\s*[[{]/.test(v) ? J(v) : v;
    if (Array.isArray(a)) return a.map(x => x && typeof x === 'object' ? x.sid || x.fileID || x.fileId || x.accountId || JSON.stringify(x) : String(x)).sort().join(',');
    if (k === 'uaid' || k === 'caid' || k === 'ownerid') return typeof v === 'string' ? v : JSON.stringify(v); return typeof v === 'string' ? v : JSON.stringify(v);
  };
  const differ = (a, b) => { const out = new Set(); for (const w of ['detail', 'list']) for (const k of new Set([...Object.keys(a[w]), ...Object.keys(b[w])])) if (!STAMP.includes(k) && plain(k, a[w][k]) !== plain(k, b[w][k])) out.add(k); return [...out]; };
  const nice = (c, v) => {      // a stored value as a person reads it
    if (v === undefined || v === null || v === '') return c.type === 36 ? 'off' : ''; const a = typeof v === 'string' ? J(v) : v;
    if ([9, 10, 11].includes(c.type)) return (a || []).map(k => ((c.options || []).find(o => o.key === k) || { value: k }).value).join(', ');
    if (c.type === 36) return String(v) === '1' ? 'on' : 'off'; if (Array.isArray(a)) return a.map(x => x && typeof x === 'object' ? x.name || x.fullname || x.originalFilename || '' : String(x)).join(' ; '); return String(v);
  };
  const file = () => { if (!fs.existsSync(FILE)) throw new Error('The company was not stored yet: Co.keep() first'); return J(fs.readFileSync(FILE, 'utf8')); };
  const own = field => { if (!MAY.includes(field)) throw new Error(`"${field}" is not one of the four settings`); return L.fieldOf(m, field); };
  // the form when it has come to rest: every field a person sees, by its id
  async function form(w) {
    const once = async () => { const sc = await w.scope(), ids = await sc.locator('.customFormItem').evaluateAll(es => es.filter(e => e.offsetWidth > 0).map(e => e.id.split('-').pop())), o = {}; for (const k of ids) { const c = ctl(k); if (c && ![22, 52, 10010].includes(c.type)) o[k] = norm(await w.value(k)); } return o; };
    let last = ''; for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(900)) { const o = await once(), s = JSON.stringify(o); if (s === last && Object.keys(o).length > 40) return o; last = s; } throw new Error('the form of the company did not come to rest');
  }
  const figures = s => (norm(s).replace(/(\d),(?=\d{3})/g, '$1').match(/-?\d+(\.\d+)?/g) || []).map(Number), day = s => { let x = norm(s).match(/(\d{4})-(\d\d)-(\d\d)/); if (x) return x.slice(1).join(''); x = norm(s).match(/(\d\d)\/(\d\d)\/(\d{4})/); return x ? x[3] + x[2] + x[1] : ''; };
  const text = s => norm(String(s).replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&'));
  // the fields whose text on the form is not what is stored
  const apart = (f, rec) => Object.keys(f).filter(k => { const c = ctl(k), a = norm(f[k]), b = nice(c, rec.detail[k] === undefined || rec.detail[k] === '' ? rec.list[k] : rec.detail[k]); if (a === text(b)) return false; if ([6, 8, 31, 37].includes(c.type)) return !(b !== '' && figures(a)[0] === Number(b)); if ([15, 16].includes(c.type)) return !(b && day(a) === day(b)); if (c.type === 14) return !!a !== !!b && false; return !(b && a.includes(text(b))); });
  async function set(field, want) {
    const c = own(field), k = c.controlId, w = await ems.twin(), t0 = Date.now(); let foreign = '', sent = 0;
    try {
      const rec = await read(w.page).catch(() => null) || await read(); await w.open('Companies', rec.rowId, 'Companies'); const f0 = await form(w);
      if (f0[nameId] !== NAME) throw new Error('another record is open'); if (!(k in f0)) throw new Error(`"${field}" is not on the form`); if (await w.editing()) { await w.discard(); throw new Error('the form was in a change already, before anything was typed'); }
      const d0 = apart(f0, rec); if (d0.includes(k)) throw new Error(`"${field}" on the form is not what is stored`);
      await w.fill({ [field]: want }); await sleep(700); const f1 = await form(w);
      const moved = [...new Set([...Object.keys(f0), ...Object.keys(f1)])].filter(x => (f0[x] || '') !== (f1[x] || '')), d1 = apart(f1, rec).filter(x => !d0.includes(x) || x === k);
      const alone = moved.length === 1 && moved[0] === k && d1.length === 1 && d1[0] === k;
      if (!alone) { await w.discard(); throw new Error(`NOT SAVED. Changed on the form: ${moved.map(nameOf).join(', ') || 'nothing'}; not as stored: ${d1.map(nameOf).join(', ') || 'nothing'}`); }
      await w.page.route(/\/wwwapi\/.*(Add|Update|Delete|Save|Edit|Copy|startProcess|Remove|Batch)\w*(\?|$)/i, async r => {      // the last lock: what leaves this window
        const q = r.request(), b = J(q.postData() || '') || {}; if (!/\/UpdateWorksheetRow(\?|$)/.test(q.url())) { if (/Worksheet\/|Process\/|HomeApp\//i.test(q.url())) { foreign += ' ' + q.url().split('/').pop().slice(0, 40); return r.abort(); } return r.continue(); }
        const x = (b.newOldControl || []).filter(y => y.controlId !== k && !COMPUTED.includes((ctl(y.controlId) || {}).type)), me = (b.newOldControl || []).find(y => y.controlId === k);
        if (b.worksheetId !== m.id || b.rowId !== rec.rowId || x.length || !me) { foreign += ` UpdateWorksheetRow with ${x.map(y => nameOf(y.controlId)).join(', ') || (me ? 'another record' : 'not this field')}`; return r.abort(); } sent++; return r.continue();
      });
      const s = await w.save(); if (foreign) { await w.discard().catch(() => {}); throw new Error('STOPPED ON THE WAY OUT:' + foreign); } if (!s.ok) throw new Error('not saved: ' + JSON.stringify([s.messages, s.errors, s.code]).slice(0, 300));
      let now; for (const t1 = Date.now(); ; await sleep(1200)) { now = await read(w.page); if (reads(c, now, want)) break; if (Date.now() - t1 > 25000) throw new Error(`"${field}" does not read as typed after saving`); }
      return { ok: true, compared: Object.keys(f0).length, listing: now.list[k] === undefined || same(c, now.list[k], want) ? 'the same' : 'reads something else', unlike: d0.map(nameOf), changed: differ(rec, now).filter(x => x !== k).map(nameOf), secs: Math.round((Date.now() - t0) / 1000), at: now.at, sent };
    } finally { await w.page.close().catch(() => {}); }
  }
  const same = (c, v, want) => c.type === 6 ? (want === '' || want === null ? v === undefined || v === null || v === '' : Number(v) === Number(want)) : nice(c, v) === (want === 'on' || want === true ? 'on' : 'off');
  const reads = (c, now, want) => { const k = c.controlId, d = now.detail[k]; return same(c, d === undefined ? now.list[k] : d, want); };      // the record itself counts: the list path leaves out about 30 fields of this record and misreads the tick box Lock Confirmed Purchases (seen 27 Dec, 03:12)
  const Co = {
    FILE, MAY, HOURLY,
    async keep(again = false) { if (!again && fs.existsSync(FILE)) return { stored: file().at, again: false }; const r = await read(); fs.mkdirSync(path.dirname(FILE), { recursive: true }); fs.writeFileSync(FILE, JSON.stringify(r), { mode: 0o600 }); return { stored: r.at, fields: Object.keys(r.detail).length, again }; },
    async stored(field) { const c = L.fieldOf(m, field), r = await read(); return nice(c, r.detail[c.controlId] === undefined ? r.list[c.controlId] : r.detail[c.controlId]); },
    before(field) { const c = L.fieldOf(m, field), r = file(); return nice(c, r.detail[c.controlId] === undefined ? r.list[c.controlId] : r.detail[c.controlId]); },
    async diff() { return differ(file(), await read()).map(nameOf); },
    async four() { const o = {}, r = await read(); for (const f of [...MAY, 'Default Credit Limit', 'Email Confirmation']) { const c = L.fieldOf(m, f); o[f] = nice(c, r.detail[c.controlId] === undefined ? r.list[c.controlId] : r.detail[c.controlId]); } return o; },
    async look() { const w = await ems.twin(); try { const rec = await read(w.page); await w.open('Companies', rec.rowId, 'Companies'); const f = await form(w); return { fields: Object.keys(f).length, unlike: apart(f, rec).map(nameOf), four: Object.fromEntries(MAY.map(x => [x, f[L.fieldOf(m, x).controlId]])) }; } finally { await w.page.close().catch(() => {}); } },
    async on(field, value = 'on') { own(field); const d = (await Co.diff()).filter(x => x !== HOURLY); if (d.length) throw new Error('Not switched on: the company is not as in the file: ' + d.join(', ')); return set(field, value); },
    async off(field) {
      const c = own(field), k = c.controlId, want = c.type === 6 ? Co.before(field) : Co.before(field); let why = '';
      for (let i = 0; i < 3; i++) { try { const now = await read(); if (reads(c, now, want)) return { ok: true, tries: i, differs: differ(file(), now).map(nameOf), at: now.at }; await set(field, want); } catch (e) { why = String(e.message || e).slice(0, 400); log(`COMPANY: ${field} is not back yet (try ${i + 1}): ${why}`); await sleep(2500); } }
      const now = await read(); if (reads(c, now, want)) return { ok: true, tries: 3, differs: differ(file(), now).map(nameOf), at: now.at }; log(`COMPANY: ${field} WAS NOT PUT BACK. ${why}`); return { ok: false, why, differs: differ(file(), now).map(nameOf) };
    },
    async screen(field) { const w = await ems.twin(); try { const rec = await read(w.page); await w.open('Companies', rec.rowId, 'Companies'); const f = await form(w); return { value: f[own(field).controlId], limit: f[L.fieldOf(m, 'Default Credit Limit').controlId], unlike: apart(f, rec).map(nameOf) }; } finally { await w.page.close().catch(() => {}); } },
    async history(since, n = 30) { const d = await call(ems.page, 'Worksheet/GetWorksheetOperationLogs', { worksheetId: m.id, rowId: file().rowId, pageIndex: 1, pageSize: n, objectType: 2 }), out = []; const walk = (l, at) => { const o = l.operatContent || {}, t = o.createTime || l.createTime || at; for (const x of o.logData || []) out.push({ at: t, field: x.name || nameOf(x.id) }); for (const x of l.child || []) walk(x, t); }; for (const l of d.logs || []) walk(l); return out.filter(x => !since || String(x.at) >= since); },
  };
  return Co;
};
