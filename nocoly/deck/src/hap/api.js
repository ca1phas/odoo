// The one door to the server. window.api.call runs as the signed-in user, so the app's own permissions hold.
import { config, env, utils } from 'mdye';

export { config, env, utils };
// The app this view stands in. Every worksheet brings the id of its own app with its schema: that one goes into the calls.
export const HOST_APP = config.appId || '';
const acc = config.currentAccount || {};
export const me = { id: acc.accountId || '', name: acc.fullname || '', avatar: acc.avatar || '' };

// The page around this one. It is on the same address today; when it is not, everything still works without it.
export function parentWin() {
  try { const p = window.parent; if (p && p !== window && p.document) return p; } catch (e) { /* another address */ }
  return null;
}
const pushId = () => { try { return parentWin().md.global.Config.pushUniqueId || ''; } catch (e) { return ''; } };

export class AppError extends Error {
  constructor(message, code) { super(message); this.name = 'AppError'; this.code = code; }
}
const CODES = {
  4: 'This record does not exist any more.',
  7: 'You are not allowed to access these records. Ask an administrator of the app if you need them.',
  10: 'You are not allowed to change this field.',
  11: 'Another record has the same value already, and it must be unique.',
  14: 'This record is locked.',
  32: 'A rule of the app is not met, so nothing was saved.',
};
export function check(r, what) {
  const code = r && r.resultCode;
  if (r === undefined || r === null) throw new AppError(`${what} did not work. Try again.`);
  if (code === undefined || code === 1) return r;
  throw new AppError(CODES[code] || `${what} did not work (code ${code}).`, code);
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
export const sleep = wait;
export const stats = { calls: 0, errors: [] };

export async function call(controller, action, params, { retry = /^(get|Get)/.test(action) } = {}) {
  if (!window.api || typeof window.api.call !== 'function') throw new AppError('Open this page inside the app.');
  for (let n = 0; ; n++) {
    stats.calls += 1;
    try { return await window.api.call(controller, action, params); } catch (e) {
      const text = String((e && (e.errorMessage || e.message)) || 'The server did not answer.');
      if (retry && n < 1) { await wait(700); continue; }
      stats.errors.push(`${controller}/${action}: ${text}`);
      throw new AppError(text === 'Service exception' ? 'The server could not answer this request.' : text, e && e.errorCode);
    }
  }
}
export const ws = (action, params, opt) => call('worksheet', action, params, opt);

// ---------- something changed: every screen that is open reads again ----------
const ears = new Set();
export const onChange = (fn) => { ears.add(fn); return () => ears.delete(fn); };
export const changed = (worksheetId) => ears.forEach((fn) => fn(worksheetId));

// ---------- HAP's own windows ----------
const OPEN = '.workSheetNewRecord, .workSheetRecordInfo, .workSheetNewRecordWrap, .recordInfoModal, .fillRecordControls';
const anyOpen = (doc) => [...doc.querySelectorAll(OPEN)].some((e) => e.offsetHeight > 0);
function whenClosed(done) {
  const p = parentWin();
  if (!p) { const f = () => { window.removeEventListener('focus', f); done(); }; window.addEventListener('focus', f); return; }
  const t0 = Date.now(); let seen = false;
  const tick = () => {
    if (anyOpen(p.document)) seen = true;
    else if (seen || Date.now() - t0 > 25000) { done(); return; }
    setTimeout(tick, 250);
  };
  setTimeout(tick, 250);
}
const firstView = (schema) => (!schema.admin && schema.eye) || (schema.views[0] || {}).id || ''; // a role: the view it reads this record through
export function openRecordWindow(schema, rowId, done = () => {}) {
  const ready = () => changed(schema.id);
  Promise.resolve(utils.openRecordInfo({ appId: schema.app, worksheetId: schema.id, viewId: firstView(schema), recordId: rowId })).then(ready, () => {});
  whenClosed(() => { ready(); done(); });
}
// values: {fieldId: value as stored}. The form opens with them filled in and everything else as the app sets it.
export function openNewWindow(schema, values, done = () => {}) {
  const extra = values && Object.keys(values).length ? { defaultFormData: values, defaultFormDataEditable: true } : {};
  let row = null;
  Promise.resolve(utils.openNewRecord({ appId: schema.app, worksheetId: schema.id, viewId: firstView(schema), ...extra })).then((r) => { row = r; changed(schema.id); done(r); }, () => {});
  whenClosed(() => { if (!row) changed(schema.id); });
}
// Open the record window and press one of its buttons there: HAP's own window for the button then checks everything.
export function pressInWindow(schema, rowId, button, done) {
  openRecordWindow(schema, rowId, done);
  const p = parentWin(); if (!p) return; const doc = p.document; const seen = (e) => e.offsetHeight > 0; const t0 = Date.now();
  const windows = () => [...doc.querySelectorAll('.hap-modal, .ant-modal, [role=dialog]')].filter(seen).length;
  const lookup = () => { const box = [...doc.querySelectorAll('.workSheetRecordInfo, .recordInfoModal')].filter(seen).pop(); return box && [...box.querySelectorAll('.customButtons button, button')].find((e) => seen(e) && (e.textContent || '').trim() === button); };
  // the window draws its buttons more than once while it loads: press again until the button's own window stands there
  const press = (n) => { const b = lookup(); if (!b) { if (Date.now() - t0 < 15000) setTimeout(() => press(n), 300); return; } const before = windows(); b.click(); setTimeout(() => { if (windows() <= before && n < 4 && lookup()) press(n + 1); }, 1500); };
  setTimeout(() => press(1), 1500);
}

// ---------- buttons ----------
export const startButton = (worksheetId, rowIds, btnId) => call('process', 'startProcess', { appId: worksheetId, sources: rowIds, triggerId: btnId, pushUniqueId: pushId() }, { retry: false });
export const pushUniqueId = pushId;
