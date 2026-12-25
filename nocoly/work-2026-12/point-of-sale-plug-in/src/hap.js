// Data layer over the view-plugin runtime. Everything goes through the mdye
// proxy (window.api.call), which runs as the signed-in user, so Nocoly's own
// permissions apply. Fallback: the parent page's mdyAPI when same-origin.
import { config } from 'mdye';

const lowerFirst = (s) => s.charAt(0).toLowerCase() + s.slice(1);

function parentWin() {
  try {
    const P = window.parent;
    if (P && P !== window && P.document) return P; // throws if cross-origin
  } catch (e) {}
  return null;
}

export function callApi(controller, action, params) {
  if (window.api && typeof window.api.call === 'function') return window.api.call(controller, lowerFirst(action), params);
  const P = parentWin();
  if (P && typeof P.mdyAPI === 'function') return P.mdyAPI(controller.charAt(0).toUpperCase() + controller.slice(1), action, params);
  return Promise.reject(new Error('Open this view inside Nocoly to use the POS.'));
}
export const callWs = (action, params) => callApi('worksheet', action, params);

function mdGlobal() {
  const P = parentWin();
  const md = (P && P.md) || window.md;
  return (md && md.global) || {};
}
export const currentUser = () => mdGlobal().Account || {};
export const pushUniqueId = () => (mdGlobal().Config || {}).pushUniqueId || '';
export const appId = () => config.appId || '6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9';

const fail = (what, r) => new Error(what + ' failed' + (r && r.resultCode !== undefined ? ' (code ' + r.resultCode + ')' : ''));
const ok = (r) => r && (r.resultCode === undefined || r.resultCode === 1);

// ---------- schema ----------
const schemaCache = {};
export function getSchema(worksheetId, force) {
  if (!force && schemaCache[worksheetId]) return schemaCache[worksheetId];
  const p = callWs('GetWorksheetInfo', { worksheetId, getTemplate: true, getViews: true, getRules: true, getSwitchPermit: true }).then((r) => {
    if (!r || !r.template) throw fail('Reading worksheet ' + worksheetId, r);
    const controls = (r.template.controls || []).slice().sort((a, b) => (a.row - b.row) || (a.col - b.col));
    const title = controls.find((c) => c.attribute === 1);
    return {
      id: worksheetId, name: r.name, appId: r.appId, allowAdd: !!r.allowAdd && !(r.switches || []).some((x) => x.type === 10 && !x.state), roleType: r.roleType, // 10: the worksheet's own New button
      rules: (r.rules || []).filter((x) => !x.disabled),
      views: r.views || [], viewId: ((r.views || [])[0] || {}).viewId || '',
      controls, titleId: title ? title.controlId : '', byId: Object.fromEntries(controls.map((c) => [c.controlId, c])),
    };
  });
  schemaCache[worksheetId] = p;
  p.catch(() => { delete schemaCache[worksheetId]; });
  return p;
}

// ---------- rows ----------
export async function listRows({ worksheetId, viewId, keyWords = '', pageIndex = 1, pageSize = 50, filterControls = [], sortId, isAsc, field }) {
  const params = { worksheetId, viewId: viewId || '', pageIndex, pageSize, searchType: 1, status: 1, keyWords, filterControls, notGetTotal: false };
  if (sortId) { params.sortId = sortId; params.isAsc = !!isAsc; }
  // for a relation field: asked as the app's own form does it, which brings every field of the records
  if (field) Object.assign(params, { getType: 7, relationWorksheetId: field.worksheetId, controlId: field.controlId });
  const r = await callWs(field ? 'ChooseRelationRows' : 'GetFilterRows', params);
  if (!ok(r)) throw fail('Loading records', r);
  return { rows: r.data || [], total: r.count != null ? r.count : (r.data || []).length };
}
export async function getRow(worksheetId, rowId) {
  const r = await callWs('GetRowDetail', { appId: appId(), worksheetId, rowId, getType: 1 });
  if (!ok(r) || !r.rowData) throw fail('Opening the record', r);
  let row = {};
  try { row = JSON.parse(r.rowData); } catch (e) {}
  return { row: { ...row, rowid: rowId }, allowEdit: r.allowEdit !== false, allowDelete: r.allowDelete !== false };
}
export async function addRow(worksheetId, receiveControls) {
  const r = await callWs('AddWorksheetRow', { appId: appId(), worksheetId, rowStatus: 1, receiveControls: receiveControls.filter(Boolean), pushUniqueId: pushUniqueId() });
  if (!ok(r) || !r.data || !r.data.rowid) throw fail('Saving', r);
  return r.data;
}
export async function updateRow(worksheetId, rowId, newOldControl) {
  const r = await callWs('UpdateWorksheetRow', { appId: appId(), worksheetId, rowId, newOldControl: newOldControl.filter(Boolean), pushUniqueId: pushUniqueId() });
  if (!ok(r)) throw fail('Saving', r);
  return r.data;
}
export async function deleteRows(worksheetId, rowIds) {
  const r = await callWs('DeleteWorksheetRows', { appId: appId(), worksheetId, rowIds });
  if (!ok(r)) throw fail('Deleting', r);
  return r;
}
export async function relationRows(worksheetId, controlId, rowId, pageSize = 200) {
  const r = await callWs('GetRowRelationRows', { appId: appId(), worksheetId, controlId, rowId, pageIndex: 1, pageSize, getWorksheet: false });
  if (!ok(r)) throw fail('Loading linked records', r);
  return r.data || [];
}
// List-style calls (GetFilterRows without a view, GetRowRelationRows) can omit fields;
// read each row in full, 8 at a time.
export async function fullRows(worksheetId, rows) {
  const out = [];
  for (let i = 0; i < rows.length; i += 8) {
    out.push(...(await Promise.all(rows.slice(i, i + 8).map((r) => getRow(worksheetId, r.rowid).then((x) => x.row).catch(() => r)))));
  }
  return out;
}
export const relationFull = async (worksheetId, controlId, rowId, targetWs) => fullRows(targetWs, await relationRows(worksheetId, controlId, rowId));

// Run a custom button's workflow on one record (same call Nocoly's own button makes).
export async function runButton(worksheetId, rowId, btnId) {
  const r = await callApi('process', 'startProcess', { appId: worksheetId, sources: [rowId], triggerId: btnId, pushUniqueId: pushUniqueId() });
  if (r === false || (r && r.resultCode !== undefined && r.resultCode !== 1)) throw fail('Running the action', r);
  return r;
}
export const relEq = (controlId, rowId) => ({ controlId, dataType: 29, spliceType: 1, filterType: 24, values: [rowId] });
export const optEq = (controlId, key) => ({ controlId, dataType: 11, spliceType: 1, filterType: 2, values: [key] });
export async function waitFor(fn, { tries = 20, ms = 1000 } = {}) {
  for (let i = 0; i < tries; i++) {
    try { const v = await fn(); if (v) return v; } catch (e) { if (e && e.stop) throw e; }
    await new Promise((res) => setTimeout(res, ms));
  }
  return null;
}

export async function setRelation(worksheetId, rowId, controlId, rowIds, isAdd) {
  if (!rowIds.length) return;
  const r = await callWs('UpdateRowRelationRows', { appId: appId(), worksheetId, rowId, controlId, rowIds, isAdd: !!isAdd });
  if (!ok(r)) throw fail(isAdd ? 'Linking records' : 'Unlinking records', r);
}
