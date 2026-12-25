// What a worksheet says about its own form, worked out here for this view's windows: what a new record starts with, which records a
// field offers, and the business rules for the values on the screen. The app's own form works it out in the browser too; the server does
// it for nobody. What cannot be worked out here is not left out in silence: its name comes back in `missed`, and the window says it.
import { callWs } from '../hap';
import { T, isSystem, isTyped, parseJSON, stamp, toEdit, toWrite, defaultEdit } from './fields';

const adv = (c) => c.advancedSetting || {};
const otherField = (f) => (f.dynamicSource || [])[0];
// the ids, keys or text of a stored value, as a list
const many = (v) => { const a = parseJSON(v, null); return Array.isArray(a) ? a.map((x) => (x && x.sid) || x) : v === undefined || v === null || v === '' ? [] : [String(v)]; };

// ---------- what a new record starts with ----------
// the functions the defaults of this app use
const FN = {
  DATENOW: () => stamp(new Date()),
  DAY: (d) => new Date(d.replace(/-/g, '/')).getDate(),
  CONCAT: (...x) => x.join(''),
  DATEADD: (from, steps, as = 1) => {                                             // steps: '+1M-1d'; as 2: with the time
    const d = new Date(from.replace(/-/g, '/'));
    (steps.match(/[+-]?\d+[YMdhm]/g) || []).forEach((s) => {
      const n = parseInt(s, 10), unit = s.slice(-1), day = d.getDate();
      if (unit === 'd') d.setDate(day + n); else if (unit === 'h') d.setHours(d.getHours() + n); else if (unit === 'm') d.setMinutes(d.getMinutes() + n);
      else { d.setDate(1); d.setMonth(d.getMonth() + (unit === 'Y' ? 12 * n : n)); d.setDate(Math.min(day, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate())); }
    });
    return stamp(d, as === 2);
  },
};
const runDefault = (c) => new Function(...Object.keys(FN), 'return ' + parseJSON(adv(c).defaultfunc, {}).expression)(...Object.values(FN));

export async function newValues(schema) {
  const values = {}, missed = [], cs = schema.controls.filter((c) => !isSystem(c) && isTyped(c));
  cs.forEach((c) => {
    values[c.controlId] = defaultEdit(c);
    if (adv(c).defaulttype === '1') try { values[c.controlId] = toEdit(c, runDefault(c)); } catch (e) { missed.push('the default of ' + c.controlName); }
  });
  // the first record of a search; one that looks for what is typed in another field finds nothing yet
  const asked = cs.filter((c) => c.type === T.RELATION && adv(c).defaulttype === '2');
  const { queries } = asked.length ? await callWs('GetQueryBySheetId', { worksheetId: schema.id }) : {};
  await Promise.all(asked.map(async (c) => {
    const q = (queries || []).find((x) => x.id === parseJSON(adv(c).dynamicsrc, {}).id);
    if (!q || q.items.some(otherField)) return;
    const r = await callWs('GetFilterRowsByQueryDefault', { worksheetId: q.sourceId, id: q.id, filterControls: q.items, sortControls: q.moreSort, getAllControls: true, getType: 7, searchType: 1, status: 1, pageIndex: 1, pageSize: 1 });
    const title = (c.relationControls || []).find((x) => x.attribute === 1) || {};
    values[c.controlId] = ((r && r.data) || []).map((row) => ({ sid: row.rowid, name: row[title.controlId], row }));
  }));
  // a field of a record that is linked by now
  cs.forEach((c) => {
    const from = parseJSON(adv(c).defsource, []).find((x) => x.rcid), row = from && ((values[from.rcid] || [])[0] || {}).row;
    if (row) values[c.controlId] = toEdit(c, row[from.cid]);
  });
  return { values, missed };
}

// ---------- the values on the screen ----------
// What stands in a field now, written as the server stores it. A field looked up from a linked record follows the record chosen here.
export const valueNow = (schema, edit, raw) => (id) => {
  const c = schema.byId[id] || {}, link = c.type === T.LOOKUP && (edit[String(c.dataSource).replace(/\$/g, '')] || [])[0];
  if (link && link.row) return link.row[c.sourceControlId];
  return c.type === T.LOOKUP || edit[id] === undefined || edit[id] === null ? raw[id] : toWrite(c, edit[id]).value;
};

// ---------- which records a field offers ----------
// The conditions the worksheet gives the field; one on another field is filled in with what stands there. null: nothing is offered yet.
export function offered(c, valueOf, nameOf, rowId) {
  const all = parseJSON(adv(c).filters, []), first = all[0] || {}, strict = [first, (first.groupFilters || [])[0] || {}].some((f) => f.emptyRule === 3);
  let stop = false;
  const fill = (f) => {
    const from = otherField(f);
    if (!from) return f;
    const v = from.cid === 'rowid' ? many(rowId) : many(valueOf(from.cid));
    if (!v.length && strict) stop = true;
    if (!v.length) return from.cid === 'rowid' ? null : f;                        // the server knows what to do with an empty one (emptyRule)
    return { ...f, values: f.dataType === T.RELATION || f.controlId === 'rowid' || from.cid === 'rowid' ? v : [nameOf(from.cid)] };
  };
  const out = all.map((f) => (f.isGroup ? { ...f, groupFilters: f.groupFilters.map(fill).filter(Boolean) } : fill(f))).filter(Boolean);
  return stop ? null : out;
}

// ---------- business rules ----------
function holds(f, valueOf) {
  const op = f.filterType, from = otherField(f), mine = valueOf(f.controlId), have = many(mine), number = [T.NUMBER, T.CURRENCY].includes(f.dataType);
  if (op === 7) return !have.length;
  if (op === 8) return have.length > 0;
  const want = from ? many(valueOf(from.cid)) : number ? many(f.value) : (f.values || []).map((v) => (parseJSON(v, null) || {}).id || v);
  const none = !have.length && !want.length, same = f.dataType === T.CHECK ? String(mine) === '1' : none || (number ? parseFloat(have[0]) === parseFloat(want[0]) : have.some((x) => want.includes(x)));
  if ([2, 24, 51].includes(op)) return same;
  if ([6, 25, 52].includes(op)) return number ? Number(have[0] || 0) !== Number(want[0] || 0) : !same;
  const at = { 13: '>', 33: '>', 14: '>=', 34: '>=', 15: '<', 35: '<', 16: '<=', 36: '<=' }[op];
  if (!at || !(number || [T.DATE, T.DATETIME, T.TIME].includes(f.dataType)) || (!number && !from)) throw new Error('condition ' + op + ' on type ' + f.dataType);
  if (!have.length || !want.length) return false;
  const short = Math.min(String(have[0]).length, String(want[0]).length), [a, b] = [have[0], want[0]].map((x) => (number ? parseFloat(x) : String(x).slice(0, short)));
  return at === '>' ? a > b : at === '>=' ? a >= b : at === '<' ? a < b : a <= b;
}
// {say: {field id: {hide, show, lock, must, error}}, missed}. Show and hide turn round when the condition does not hold; the others just stop.
export function rulesNow(schema, valueOf) {
  const say = {}, missed = [];
  const joined = (list, test) => list.reduce((yes, x, i) => (!i ? test(x) : list[i - 1].spliceType === 1 ? yes && test(x) : yes || test(x)), true);
  schema.rules.forEach((r) => {
    let yes;
    try { yes = joined(r.filters, (g) => joined(g.isGroup ? g.groupFilters : [g], (f) => holds(f, valueOf))); } catch (e) { missed.push('the rule "' + r.name + '"'); return; }
    r.ruleItems.forEach((it) => it.controls.forEach(({ controlId: id }) => {
      const x = say[id] = say[id] || {};
      if (it.type === 1 || it.type === 2) x[(it.type === 1) === yes ? 'show' : 'hide'] = true;
      if (yes && it.type === 4) x.lock = true;
      if (yes && it.type === 5) x.must = true;
      if (yes && it.type === 6) x.error = it.message;
    }));
  });
  return { say, missed };
}
