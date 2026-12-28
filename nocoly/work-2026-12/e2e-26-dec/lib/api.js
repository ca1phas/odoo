// READ-ONLY calls, made from the open page with the same session the screen uses.
module.exports = (getEms, L) => {
  const { wsMeta, fieldOf, APP, norm } = L;
  const ALLOW = /^(Worksheet\/(GetRowDetail|GetRowByID|GetFilterRows|GetFilterRowsTotalNum|GetRowRelationRows|GetWorksheetInfo|GetWorksheetBtns|GetControlRules|GetWorksheetControls|GetWorksheetOperationLogs)|HomeApp\/Get\w+)$/;
  async function call(ctlAct, data) {
    if (!ALLOW.test(ctlAct)) throw new Error('api.call only reads; ' + ctlAct + ' is not on its list');
    const p = getEms().page;
    if (!/nocoly\.com/.test(p.url())) await p.goto(L.BASE + '/favicon.ico').catch(() => {});
    if (!p.url().startsWith('https://www.nocoly.com')) { await p.goto('https://www.nocoly.com/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9', { waitUntil: 'domcontentloaded', timeout: 60000 }); getEms().hops = -1; }      // a new page has no address yet. The app then goes to its own first page a moment later: the next ems.list or ems.open has to load anew, or that late jump wins ("Journal Name" is not on this form now)
    const r = await p.evaluate(async ([u, d]) => { const x = await fetch(u, { method: 'POST', headers: { 'content-type': 'application/json', 'x-requested-with': 'XMLHttpRequest' }, body: JSON.stringify(d) }); const t = await x.text(); try { return JSON.parse(t); } catch (e) { return { status: x.status, text: t.slice(0, 300) }; } }, ['/wwwapi/' + ctlAct, data]);
    if (r.state !== 1 && !r.data) throw new Error(ctlAct + ': ' + JSON.stringify(r).slice(0, 300));
    return r.data;
  }
  // a stored value as text: relations and members by name, options by label
  function nice(c, v) {
    if (v === undefined || v === null || v === '') return '';
    const J = s => { try { return JSON.parse(s); } catch (e) { return null; } };
    if ([9, 10, 11].includes(c.type) || (c.type === 30 && /^\["/.test(v) && (c.options || []).length)) { const a = J(v) || []; return a.map(k => (c.options.find(o => o.key === k) || { value: k }).value).join(', '); }
    if ([29, 34].includes(c.type)) { const a = J(v); return Array.isArray(a) ? a.map(x => x.name).join(' ; ') : String(v); }
    if ([26, 27, 48].includes(c.type)) { const a = J(v); return Array.isArray(a) ? a.map(x => x.fullname || x.departmentName || x.organizeName).join(', ') : String(v); }
    if (c.type === 30 && /^\[/.test(v)) { const a = J(v); if (Array.isArray(a)) return a.map(x => x && typeof x === 'object' ? (x.name || x.fullname || JSON.stringify(x)) : x).join(' ; '); }
    if (c.type === 36) return v === '1' ? 'on' : 'off';
    return String(v);
  }
  // one record, by field name.  api.get('Orders', rowId, ['Status','Total'])
  async function get(ws, rowId, fields) {
    const m = wsMeta(ws); const d = await call('Worksheet/GetRowDetail', { worksheetId: m.id, rowId, getType: 1, appId: APP, getTemplate: false });
    if (!d || d.resultCode && d.resultCode !== 1) return { missing: true, resultCode: d && d.resultCode };
    const row = JSON.parse(d.rowData || '{}'); const cs = fields ? fields.map(f => fieldOf(m, f)) : m.controls; const o = {};
    for (const c of cs) { let n = fields ? fields[cs.indexOf(c)] : c.controlName; if (!fields) { while (n in o) n += '′'; } const v = nice(c, row[c.controlId]); if (fields || v !== '') o[n] = v; }
    o._rowid = row.rowid; if (!fields) { o._created = row.ctime; o._updated = row.utime; } return o;
  }
  // related record ids of a relation field:  api.related('Orders', rowId, 'Deliveries')
  async function related(ws, rowId, field, show, pageSize = 100) {
    const m = wsMeta(ws), c = fieldOf(m, field); const d = await call('Worksheet/GetRowRelationRows', { worksheetId: m.id, rowId, controlId: c.controlId, pageIndex: 1, pageSize, getWorksheet: false });
    const t = wsMeta(c.dataSource); return (d.data || []).map(r => rowOut(t, r, show));
  }
  function rowOut(m, r, show) { const o = { _rowid: r.rowid }; const cs = show ? show.map(f => fieldOf(m, f)) : [m.controls.find(c => c.attribute === 1)].filter(Boolean); cs.forEach((c, i) => { o[show ? show[i] : c.controlName] = nice(c, r[c.controlId]); }); return o; }
  // find records.  api.find('Contacts', 'TEST UAT', ['Name','Email'])  — a word search over the whole worksheet, newest first
  // where: {Field: value}  exact match on text, number, option label, or relation (row id)
  async function find(ws, word, show, { where = {}, pageSize = 50, status = 1, page = 1 } = {}) {
    const m = wsMeta(ws);
    const fc = Object.entries(where).map(([k, v]) => { const c = fieldOf(m, k); const base = { controlId: c.controlId, dataType: c.type, spliceType: 1, dynamicSource: [] };
      if ([9, 10, 11].includes(c.type)) { const o = c.options.find(x => x.value === v || x.key === v); if (!o) throw new Error(`No option "${v}" in ${k}`); return { ...base, filterType: 2, values: [o.key] }; }
      if (c.type === 29) return { ...base, filterType: 24, values: [v] };
      if (c.type === 36) return { ...base, filterType: 2, value: v ? 1 : 0, values: [v ? '1' : '0'] };
      return { ...base, filterType: 2, value: String(v), values: [String(v)] }; });
    const d = await call('Worksheet/GetFilterRows', { worksheetId: m.id, viewId: m.id, appId: APP, searchType: 1, status, pageSize, pageIndex: page, keyWords: word || '', filterControls: fc, sortControls: [{ controlId: 'ctime', datatype: 16, isAsc: false }], isGetWorksheet: false });
    return (d.data || []).map(r => ({ ...rowOut(m, r, show), _created: r.ctime }));
  }
  // all records that fit, page after page (find gives one page, 1,000 at most).   api.every('Invoices', ['Number','Total'], {Type: 'Customer Invoice', Status: 'Posted'})
  async function every(ws, show, where = {}, pageSize = 500) { const out = new Map(); for (let page = 1; page <= 60; page++) { const l = await find(ws, '', show, { where, pageSize, page }); for (const r of l) out.set(r._rowid, r); if (l.length < pageSize) break; } return [...out.values()]; }
  // the record's own change log, newest first
  async function log(ws, rowId, n = 12) {
    const m = wsMeta(ws); const d = await call('Worksheet/GetWorksheetOperationLogs', { worksheetId: m.id, rowId, pageIndex: 1, pageSize: n, objectType: 2 });
    return (d.logs || []).map(l => ({ at: l.createTime || (l.child && l.child[0] && l.child[0].operatContent && l.child[0].operatContent.createTime), by: l.accountName || (l.operatContent && l.operatContent.createAccountInfo || {}).fullname, what: JSON.stringify(l).slice(0, 900) }));
  }
  // wait until a stored field has a value:  await api.wait('Orders', id, 'Status', 'Sales Order')   (value or function)
  async function wait(ws, rowId, field, want, secs = 45) {
    const t0 = Date.now(); let v;
    while (Date.now() - t0 < secs * 1000) { const r = await get(ws, rowId, [field]).catch(() => ({})); v = r[field]; if (typeof want === 'function' ? want(v) : norm(v) === norm(want)) return { ok: true, value: v, after: ((Date.now() - t0) / 1000).toFixed(1) + ' s' }; await L.sleep(1500); }
    return { ok: false, value: v, after: secs + ' s' };
  }
  return { call, get, find, every, related, log, wait };
};
