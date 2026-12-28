// The app's own buttons of a record: only what is allowed now, run the way the app's page runs them.
import { ws, check, startButton, openNewWindow, openRecordWindow, pressInWindow, changed, sleep } from './api.js';
import { getSchema } from './schema.js';
import { kind } from './format.js';
import { record } from './rows.js';

export async function buttonsOf(schema, rowId) {
  const r = await ws('getWorksheetBtns', { appId: schema.app, worksheetId: schema.id, viewId: '', rowId });
  return (Array.isArray(r) ? r : []).filter((b) => !b.disabled && b.status !== 9 && b.status !== 0).map((b) => ({
    id: b.btnId, name: b.name, color: b.color || '', click: b.clickType, desc: b.desc || '', batch: !!b.isBatch,
    ask: !!b.enableConfirm || b.clickType === 2, question: b.confirmMsg || '', more: (b.advancedSetting || {}).confirmcontent || '', ok: b.sureName || 'Confirm', no: b.cancelName || 'Cancel',
    remark: !!(b.advancedSetting || {}).enableremark, password: !!b.verifyPwd,
    target: b.writeObject, writes: b.writeType, fields: b.writeControls || [], link: b.addRelationControl || b.addRelationControlId || '',
  }));
}
const PLAIN = new Set(['text', 'phone', 'mail', 'num', 'money', 'opt', 'opts', 'date', 'datetime', 'bool', 'star']);
const dynamic = (f) => { try { return JSON.parse(f.defsource || '[]').some((d) => d.rcid || /^\{|^\[\{/.test(String(d.staticValue || ''))); } catch (e) { return true; } };
// run: at once or after a question · wizard: a small form here · create: the new-record window of a linked worksheet · window: the record window, the button pressed in it
export const mails = (b) => /\b(send|e-?mail)\b/i.test(b.name); // nothing is sent from this page: the app's own window does it
export function way(b, schema) {
  if (b.password || b.remark || mails(b)) return 'window';
  if (b.click !== 3) return 'run';
  if (b.writes === 2) { const c = b.target === 1 && schema.byId[b.link]; return c && c.to && c.back ? 'create' : 'window'; }
  if (b.target !== 1 || !b.fields.length) return 'window';
  const plain = b.fields.every((f) => { const c = schema.byId[f.controlId]; return c && PLAIN.has(kind(c)) && c.type !== 30 && !dynamic(f) && !schema.ruled.includes(c.id); });
  return plain ? 'wizard' : 'window';
}
export async function run(b, schema, rowId) {
  const r = await startButton(schema.id, [rowId], b.id);
  if (r === false || r === undefined || r === null) check(null, `“${b.name}”`);
  return r;
}
export async function saveWizard(b, schema, rowId, cells) {
  const r = await ws('updateWorksheetRow', { appId: schema.app, worksheetId: schema.id, rowId, newOldControl: cells, btnId: b.id, btnRemark: '', btnWorksheetId: schema.id, btnRowId: rowId }, { retry: false });
  check(r, `“${b.name}”`); return r;
}
export async function create(b, schema, rowId, title, done) {
  const c = schema.byId[b.link]; const target = await getSchema(c.to);
  openNewWindow(target, { [c.back]: JSON.stringify([{ sid: rowId, name: title }]) }, done);
}
export const inWindow = (b, schema, rowId, done) => (mails(b) && b.click !== 3 && !b.ask ? openRecordWindow(schema, rowId, done) : pressInWindow(schema, rowId, b.name, done));
// The workflows behind a button start some seconds later, and often the first of them writes only a hidden note (Requested action, Requested by,
// Selection) before the next one does the work. So a new time on the record is no answer yet: look until something the page may show has changed
// (`shown` says what that is), then once more. It ends 20 seconds after the last news, and after 40 when nothing came at all. `onCalm`: only hidden
// notes for some seconds, so the buttons may come back while the looking goes on.
export async function settle(schema, rowId, old, { secs = 40, quiet = 20, calm = 8, shown = (r) => r.utime, onChange = () => {}, onCalm = () => {} } = {}) {
  const t0 = Date.now(); const was = shown(old); let last = old.utime; let news = t0; let moved = false; let real = false; let told = false;
  while (Date.now() - t0 < (moved ? 60 : secs) * 1000) {
    await sleep(real ? 2500 : 1300);
    let now = null; try { now = await record(schema.id, rowId); } catch (e) { return e.code === 4 ? 'gone' : moved; } // 4: the button has deleted it
    if (now.utime !== last) { moved = true; last = now.utime; news = Date.now(); real = real || shown(now) !== was; onChange(now); continue; }
    if (real || (moved && Date.now() - news > quiet * 1000)) break;
    if (moved && !told && Date.now() - news > calm * 1000) { told = true; onCalm(); }
  }
  changed(schema.id); return moved;
}
