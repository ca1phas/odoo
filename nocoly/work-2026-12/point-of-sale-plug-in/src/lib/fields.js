// How each Nocoly control type is shown, edited and written back.

export const T = {
  TEXT: 2, PHONE: 3, LANDLINE: 4, EMAIL: 5, NUMBER: 6, CERT: 7, CURRENCY: 8, SINGLE: 9, MULTI: 10, DROPDOWN: 11,
  ATTACH: 14, DATE: 15, DATETIME: 16, DIVIDER: 22, MONEYWORDS: 25, MEMBER: 26, DEPT: 27, RATING: 28, RELATION: 29,
  LOOKUP: 30, FORMULA: 31, CONCAT: 32, AUTONUM: 33, SUBTABLE: 34, CASCADE: 35, CHECK: 36, ROLLUP: 37, DATEFORMULA: 38,
  LOCATION: 40, RICH: 41, SIGNATURE: 42, ROLE: 44, TIME: 46, ORGROLE: 48, SECTION: 52, CUSTOM: 54,
};
const EDITABLE = new Set([T.TEXT, T.PHONE, T.LANDLINE, T.EMAIL, T.NUMBER, T.CERT, T.CURRENCY, T.SINGLE, T.MULTI, T.DROPDOWN,
  T.DATE, T.DATETIME, T.RATING, T.RELATION, T.CHECK, T.TIME, T.RICH]);
const NEVER_SHOWN = new Set([T.CUSTOM, T.SUBTABLE, 45, 47, 49, 50, 51, 43]);
const SYSTEM = new Set(['rowid', 'ownerid', 'caid', 'ctime', 'utime', 'uaid', 'wfname', 'wfcuaids', 'wfcaid', 'wfctime', 'wfrtime',
  'wfcotime', 'wfdtime', 'wfftime', 'wfstatus', 'daid', 'autoid', 'sharerange']);

export const isTyped = (c) => EDITABLE.has(c.type);
export const isSystem = (c) => SYSTEM.has(c.controlId) || c.controlId.length !== 24;
export const isHeading = (c) => c.type === T.DIVIDER || c.type === T.SECTION;
const perm = (c, i) => String(c.fieldPermission || '111').charAt(i) !== '0';
export const canShow = (c) => !isSystem(c) && !NEVER_SHOWN.has(c.type);
export const isVisible = (c) => canShow(c) && perm(c, 0) && !c.hidden;
export const isEditable = (c) => EDITABLE.has(c.type) && perm(c, 1) && !c.disabled;
export const isMultiRelation = (c) => c.type === T.RELATION && (c.enumDefault === 2 || String(c.subType) === '2');
export const showOnCreate = (c) => perm(c, 2);
export const options = (c) => (c.options || []).filter((o) => !o.isDeleted).sort((a, b) => (a.index || 0) - (b.index || 0));
export const listable = (c) => isVisible(c) && !isHeading(c) && ![T.RICH, T.ATTACH, T.SIGNATURE, T.LOCATION].includes(c.type);

export function parseJSON(v, fallback) {
  if (v === null || v === undefined || v === '') return fallback;
  if (typeof v !== 'string') return v;
  try { return JSON.parse(v); } catch (e) { return fallback; }
}
export const rel = (v) => { const a = parseJSON(v, []); return Array.isArray(a) ? a : []; };
export const keysOf = (v) => { if (!v) return []; const a = parseJSON(v, [v]); return Array.isArray(a) ? a.map(String) : [String(a)]; };
const pad = (n) => String(n).padStart(2, '0');
export function stamp(d, withTime = true) {
  const s = d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  return withTime ? s + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds()) : s;
}
const stripHtml = (s) => String(s || '').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();

// ---------- display ----------
export function displayText(c, v) {
  if (v === undefined || v === null || v === '') return '';
  switch (c.type) {
    case T.SINGLE: case T.MULTI: case T.DROPDOWN: {
      const ks = keysOf(v); const os = options(c).concat(c.options || []);
      return ks.map((k) => (os.find((o) => o.key === k) || {}).value || (k.startsWith('other:') ? k.slice(6) : '')).filter(Boolean).join(', ');
    }
    case T.CHECK: return v === '1' || v === 1 || v === true ? 'Yes' : 'No';
    case T.RELATION: {
      if (typeof v === 'number' || /^\d+$/.test(String(v))) return Number(v) ? Number(v) + ' linked' : '';
      return rel(v).map((x) => x.name || '(untitled)').join(', ');
    }
    case T.MEMBER: case T.DEPT: case T.ROLE: case T.ORGROLE:
      return rel(v).map((x) => x.fullname || x.departmentName || x.organizeName || x.name || '').filter(Boolean).join(', ');
    case T.ATTACH: return rel(v).map((x) => x.originalFilename || x.originalFileName || x.name || 'file').join(', ');
    case T.NUMBER: case T.CURRENCY: case T.FORMULA: case T.ROLLUP: {
      const n = parseFloat(v); if (isNaN(n)) return String(v);
      const dot = c.dot != null ? c.dot : 2;
      const s = n.toLocaleString('en-MY', { minimumFractionDigits: dot, maximumFractionDigits: dot });
      return c.type === T.CURRENCY ? ((c.unit || '') ? c.unit + ' ' : '') + s : s;
    }
    case T.RICH: return stripHtml(v);
    case T.LOCATION: { const l = parseJSON(v, {}); return l.title || l.address || ''; }
    case T.CASCADE: return rel(v).map((x) => x.name).join(' / ') || String(v);
    case T.SUBTABLE: return Number(v) ? v + ' rows' : '';
    default: return Array.isArray(v) ? v.join(', ') : String(v);
  }
}

// ---------- editing ----------
// Edit value shape: text -> string; options -> [keys]; relation -> [{sid,name}]; check -> bool.
export function toEdit(c, v) {
  switch (c.type) {
    case T.SINGLE: case T.MULTI: case T.DROPDOWN: return keysOf(v);
    case T.CHECK: return v === '1' || v === 1 || v === true;
    case T.RELATION: return isMultiRelation(c) && (typeof v === 'number' || /^\d+$/.test(String(v || ''))) ? null : rel(v).map((x) => ({ sid: x.sid, name: x.name }));
    case T.DATE: return v ? String(v).slice(0, 10) : '';
    case T.DATETIME: return v ? String(v).slice(0, 16).replace(' ', 'T') : '';
    case T.RICH: return v || '';
    default: return v === undefined || v === null ? '' : String(v);
  }
}
// The fixed default of a field. One that has to be worked out is made in form.js.
export function defaultEdit(c) {
  const set = parseJSON((c.advancedSetting || {}).defsource, []).map((x) => x.staticValue).filter(Boolean);
  if (c.type === T.CHECK) return set[0] === '1';
  if ([T.SINGLE, T.MULTI, T.DROPDOWN].includes(c.type)) return set.flatMap(keysOf).filter((k) => options(c).some((o) => o.key === k));
  if (c.type === T.RELATION) return [];
  if ([T.DATE, T.DATETIME, T.TIME].includes(c.type)) return '';
  return set.join('');
}
export function isEmptyEdit(c, e) {
  if (e === null || e === undefined) return true;
  if (Array.isArray(e)) return e.length === 0;
  if (c.type === T.CHECK) return false;
  return String(e).trim() === '';
}
export function sameEdit(a, b) { return JSON.stringify(a) === JSON.stringify(b); }

// Value in the format AddWorksheetRow / UpdateWorksheetRow expect.
export function toWrite(c, e) {
  let value;
  switch (c.type) {
    case T.SINGLE: case T.MULTI: case T.DROPDOWN: value = e && e.length ? JSON.stringify(e) : ''; break;
    case T.CHECK: value = e ? '1' : '0'; break;
    case T.RELATION: value = JSON.stringify((e || []).map((x) => ({ sid: x.sid }))); break;
    case T.DATE: value = e || ''; break;
    case T.DATETIME: value = e ? e.replace('T', ' ') + (e.length === 16 ? ':00' : '') : ''; break;
    default: value = e === undefined || e === null ? '' : String(e);
  }
  return { controlId: c.controlId, type: c.type, value };
}

export function validate(c, e) {
  if (c.required && isEmptyEdit(c, e)) return 'Required';
  if ((c.type === T.NUMBER || c.type === T.CURRENCY) && e !== '' && e !== null) {
    const { checkrange, min, max } = c.advancedSetting || {};
    if (isNaN(Number(e))) return 'Enter a number';
    if (checkrange === '1' && ((min && Number(e) < Number(min)) || (max && Number(e) > Number(max)))) return min && max ? 'Between ' + min + ' and ' + max : min ? 'Not below ' + min : 'Not above ' + max;
  }
  if (c.type === T.EMAIL && e && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)) return 'Enter a valid email';
  return '';
}
