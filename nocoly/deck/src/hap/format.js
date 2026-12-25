// Values as people read them: Odoo's way of writing numbers, money, dates and names.
import { parse } from './schema.js';

export function kind(c) {
  if (!c) return 'none';
  const t = c.type === 30 ? c.base : c.type;
  switch (t) {
    case 3: case 4: return 'phone';
    case 5: return 'mail';
    case 6: case 31: case 38: return 'num';
    case 8: return 'money';
    case 9: case 11: return 'opt';
    case 10: return 'opts';
    case 14: case 42: return 'file';
    case 15: return 'date';
    case 16: return 'datetime';
    case 22: return 'heading';
    case 26: return 'user';
    case 27: case 48: return 'dept';
    case 28: return 'star';
    case 29: return c.multi ? 'rels' : 'rel';
    case 34: return 'lines';
    case 36: return 'bool';
    case 37: case 53: return c.out === 15 ? 'date' : c.out === 16 ? 'datetime' : c.out === 36 ? 'bool' : (c.out === 6 || c.out === 8 || (t === 37 && c.out !== 2)) ? 'num' : 'text';
    case 40: return 'place';
    case 41: return 'rich';
    case 51: return 'query';
    case 52: return 'tab';
    case 43: case 45: case 47: case 49: case 50: case 54: case 10010: return 'other';
    default: return 'text';
  }
}
const MONEY = /(amount|total|price|revenue|cost|balance|due$|debit|credit|subtotal|^tax$|invoiced|value|salary|wage|budget|margin|\((?:myr|rm)\))/i;
const NOT_MONEY = /(count|quantity|qty|number|days|hours|time|rate|percent|share|%|weight|volume|odometer|score|duration|key|lines)/i;
export const isMoney = (c) => kind(c) === 'money' || (kind(c) === 'num' && c.dot === 2 && !c.percent && c.suffix !== '%' && MONEY.test(c.name) && !NOT_MONEY.test(c.name));
export const isNumber = (c) => ['num', 'money'].includes(kind(c));

export const num = (v) => { const n = parseFloat(v); return Number.isFinite(n) ? n : 0; };
export const has = (v) => !(v === undefined || v === null || v === '' || v === '[]' || v === '{}');
const nf = {};
export function number(v, dot = 2) {
  const n = num(v); const k = dot; // more than two decimals only where they say something: 15.00, 0.333333
  nf[k] = nf[k] || new Intl.NumberFormat('en-US', { minimumFractionDigits: Math.min(dot, 2), maximumFractionDigits: dot });
  return nf[k].format(Object.is(n, -0) ? 0 : n);
}
export const money = (v, symbol = 'RM', dot = 2) => `${symbol || 'RM'}\u00a0${number(v, dot)}`;
export function short(v) {
  const n = num(v); const a = Math.abs(n);
  const f = (x, u) => (Math.round(x * 10) / 10).toLocaleString('en-US') + u;
  return a >= 1e9 ? f(n / 1e9, 'G') : a >= 1e6 ? f(n / 1e6, 'M') : a >= 1e4 ? f(n / 1e3, 'k') : Math.round(n).toLocaleString('en-US');
}

// ---------- dates: the app stores Malaysian time without a zone ----------
const pad = (n) => String(n).padStart(2, '0');
export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const nowIso = () => new Date(Date.now() + 8 * 36e5).toISOString().slice(0, 19).replace('T', ' ');
export const today = () => nowIso().slice(0, 10);
const utc = (iso) => { const [y, m, d] = String(iso).slice(0, 10).split('-').map(Number); return new Date(Date.UTC(y, (m || 1) - 1, d || 1)); };
export const isoOf = (d) => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
export const addDays = (iso, n) => { const d = utc(iso); d.setUTCDate(d.getUTCDate() + n); return isoOf(d); };
export const addMonths = (iso, n) => { const d = utc(iso); const day = d.getUTCDate(); d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth() + n); const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate(); d.setUTCDate(Math.min(day, last)); return isoOf(d); };
export const dayDiff = (a, b) => Math.round((utc(a) - utc(b)) / 864e5);
export const weekday = (iso) => utc(iso).getUTCDay();
export const isDate = (v) => /^\d{4}-\d{2}-\d{2}/.test(String(v || ''));
export function date(v) {
  if (!isDate(v)) return '';
  const [y, m, d] = String(v).slice(0, 10).split('-'); return `${d}/${m}/${y}`;
}
export const dayMonth = (v) => date(v).slice(0, 5); // 25/12, where the year stands beside it or has no room
export function clock(v) { const m = String(v || '').match(/(\d{2}):(\d{2})/); if (!m) return ''; const h = Number(m[1]); return `${h % 12 || 12}:${m[2]} ${h < 12 ? 'AM' : 'PM'}`; }
export function time(v) { const m = String(v || '').match(/(\d{2}):(\d{2})(?::(\d{2}))?/); if (!m) return ''; const h = Number(m[1]); return `${pad(h % 12 || 12)}:${m[2]}:${m[3] || '00'} ${h < 12 ? 'AM' : 'PM'}`; }
// The owner's format for every date and time of EMS: DD/MM/YYYY hh:mm:ss AM/PM. `clock` is the short label in the grid of a calendar.
export const datetime = (v) => (isDate(v) ? [date(v), time(String(v).slice(10))].filter(Boolean).join(' ') : '');
// What a person typed: 25/12/2026, 25-12-26 6:30 pm, 25/12/2026 18:30:15. Gives 2026-12-25 or 2026-12-25T18:30:15, or '' when it is no date.
export function readDate(s, withTime) {
  const m = String(s || '').trim().match(/^(\d{1,2})[/.\- ](\d{1,2})[/.\- ](\d{2}|\d{4})(?:[ ,T]+(\d{1,2})(?::(\d{2}))?(?::(\d{2}))?\s*([ap])?\.?m?\.?)?$/i); if (!m) return '';
  const y = m[3].length === 2 ? `20${m[3]}` : m[3]; const iso = `${y}-${pad(m[2])}-${pad(m[1])}`; if (isoOf(utc(iso)) !== iso) return ''; if (!withTime) return iso;
  let h = Number(m[4] || 0); const half = (m[7] || '').toLowerCase(); if (half && (h < 1 || h > 12)) return ''; if (half) h = (h % 12) + (half === 'p' ? 12 : 0); if (h > 23 || Number(m[5] || 0) > 59 || Number(m[6] || 0) > 59) return '';
  return `${iso}T${pad(h)}:${m[5] || '00'}:${m[6] || '00'}`;
}
export function remaining(v) {
  if (!isDate(v)) return null;
  const n = dayDiff(String(v).slice(0, 10), today());
  const text = n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : n === -1 ? 'Yesterday' : n > 0 ? (n < 100 ? `In ${n} days` : date(v)) : (n > -100 ? `${-n} days ago` : date(v));
  return { n, text, tone: n < 0 ? 'late' : n === 0 ? 'today' : '' };
}
export function ago(v) {
  if (!isDate(v)) return '';
  const s = (new Date(nowIso().replace(' ', 'T') + 'Z') - new Date(String(v).slice(0, 19).replace(' ', 'T') + 'Z')) / 1000;
  if (s < 60) return 'now'; if (s < 3600) return `${Math.floor(s / 60)} min ago`; if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  const d = Math.floor(s / 86400); return d < 31 ? `${d} day${d > 1 ? 's' : ''} ago` : date(v);
}
export function weekNo(iso) { const d = utc(iso); d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7)); const y0 = new Date(Date.UTC(d.getUTCFullYear(), 0, 1)); return { w: Math.ceil(((d - y0) / 864e5 + 1) / 7), y: d.getUTCFullYear() }; }
export function bucket(v, by = 'month') {
  if (!isDate(v)) return { key: '', label: 'None' };
  const iso = String(v).slice(0, 10); const [y, m] = iso.split('-').map(Number);
  if (by === 'year') return { key: String(y), label: String(y), from: `${y}-01-01`, to: `${y}-12-31` };
  if (by === 'quarter') { const q = Math.ceil(m / 3); return { key: `${y}-Q${q}`, label: `Q${q} ${y}`, from: `${y}-${pad(q * 3 - 2)}-01`, to: addDays(addMonths(`${y}-${pad(q * 3 - 2)}-01`, 3), -1) }; }
  if (by === 'week') { const k = weekNo(iso); const mon = addDays(iso, -((weekday(iso) + 6) % 7)); return { key: `${k.y}-W${pad(k.w)}`, label: `W${k.w} ${k.y}`, from: mon, to: addDays(mon, 6) }; }
  if (by === 'day') return { key: iso, label: date(iso), from: iso, to: iso };
  return { key: iso.slice(0, 7), label: `${MONTHS[m - 1]} ${y}`, from: `${iso.slice(0, 7)}-01`, to: addDays(addMonths(`${iso.slice(0, 7)}-01`, 1), -1) };
}

// ---------- values of a row ----------
export const strip = (s) => String(s || '').replace(/<br\s*\/?>|<\/p>|<\/div>|<\/li>/gi, '\n').replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\n{3,}/g, '\n\n').trim();
export function links(v) { // relations: [{id, name}]
  const a = typeof v === 'string' ? parse(v, []) : v;
  return Array.isArray(a) ? a.filter((x) => x && (x.sid || x.rowid)).map((x) => ({ id: x.sid || x.rowid, name: x.name || 'Unnamed', src: x.sourcevalue })) : [];
}
export const linkCount = (v) => { if (typeof v === 'number') return v; if (/^\d+$/.test(String(v || ''))) return Number(v); return links(v).length; };
export const PEOPLE = new Map(); // everybody met so far, for the search by name
export function people(v) {
  const a = typeof v === 'string' ? parse(v, []) : v;
  return Array.isArray(a) ? a.filter(Boolean).map((x) => { const p = { id: x.accountId || x.departmentId || x.organizeId || '', name: strip(x.fullname || x.departmentName || x.organizeName || x.name || ''), avatar: x.avatar || '' }; if (x.accountId) PEOPLE.set(p.id, p); return p; }) : [];
}
export const keys = (v) => { if (!has(v)) return []; const a = typeof v === 'string' && v[0] === '[' ? parse(v, []) : v; return (Array.isArray(a) ? a : [a]).map(String); };
export function choices(c, v) { return keys(v).map((k) => (c.options || []).find((o) => o.key === k || o.value === k) || (k.startsWith('other:') ? { key: k, value: k.slice(6), color: '' } : null)).filter(Boolean); }
export function files(v) { const a = typeof v === 'string' ? parse(v, []) : v; return (Array.isArray(a) ? a : a && typeof a === 'object' ? [a] : []).filter(Boolean).map((x) => ({ name: x.originalFilename ? x.originalFilename + (x.ext || '') : x.name || 'File', url: x.previewUrl || x.viewUrl || x.thumbnail_path || x.DownloadUrl || (x.filepath ? (x.filepath + x.filename + (x.ext || '')) : '') || x.url || '', thumb: x.thumbnail_path || x.previewUrl || x.viewUrl || '', ext: x.ext || '' })); }
export const isOn = (v) => v === '1' || v === 1 || v === true || v === 'true';
// Stars: a rating, or a drop-down whose options stand in order (Low, Medium, High = no, one, two stars).
export const starsOf = (c, v) => (kind(c) === 'opt' ? { value: Math.max(0, (c.options || []).findIndex((o) => o.key === keys(v)[0])), max: (c.options || []).length - 1 } : { value: num(v), max: Number(c.max) || 0 });
export const starCell = (c, n) => ({ controlId: c.id, type: c.type, value: kind(c) === 'opt' ? JSON.stringify([c.options[n].key]) : String(n) });
export const picture = (c, v) => (kind(c) === 'user' ? (people(v)[0] || {}).avatar : (files(v)[0] || {}).thumb) || ''; // of an attachment or of a person
export const place = (v) => { const o = typeof v === 'string' ? parse(v, null) : v; return o && (o.title || o.address) ? [o.title, o.address].filter(Boolean).join(', ') : ''; };

// Lookups bring their source value in the source's own form; some arrive wrapped in a list.
export function unwrap(c, v) {
  if (c.type !== 30 || typeof v !== 'string' || v[0] !== '[') return v;
  const k = kind(c); if (['opt', 'opts', 'user', 'dept', 'rel', 'rels', 'file'].includes(k)) return v;
  const a = parse(v, null); if (!Array.isArray(a)) return v;
  return a.length ? (typeof a[0] === 'object' && a[0] ? (a[0].name || a[0].fullname || '') : a[0]) : '';
}
export function text(c, value, { symbol, money: asMoney } = {}) {
  const v = unwrap(c, value); if (!has(v)) return '';
  switch (kind(c)) {
    case 'opt': case 'opts': return choices(c, v).map((o) => o.value).join(', ');
    case 'user': case 'dept': return people(v).map((p) => p.name).join(', ');
    case 'rel': case 'rels': { const l = links(v); return l.length ? l.map((x) => x.name).join(', ') : (linkCount(v) ? `${linkCount(v)} records` : ''); }
    case 'lines': return linkCount(v) ? `${linkCount(v)} lines` : '';
    case 'bool': return isOn(v) ? 'Yes' : 'No';
    case 'date': return date(v);
    case 'datetime': return datetime(v);
    case 'money': return money(v, symbol, c.dot == null ? 2 : c.dot);
    case 'num': {
      if (Number.isNaN(parseFloat(v))) return String(v);
      if (asMoney || (asMoney === undefined && isMoney(c))) return money(v, symbol);
      if (c.percent) return `${number(num(v) * 100, Math.max(0, (c.dot || 0) - 2))}%`;
      return `${c.prefix ? c.prefix + ' ' : ''}${number(v, c.dot || 0)}${c.suffix ? (c.suffix === '%' ? '%' : ' ' + c.suffix) : ''}`;
    }
    case 'star': return `${num(v)} / ${c.max || 5}`;
    case 'rich': return strip(v);
    case 'file': return files(v).map((f) => f.name).join(', ');
    case 'place': return place(v);
    default: return typeof v === 'object' ? '' : String(v);
  }
}
// Something two rows can be sorted by.
export function sortValue(c, value) {
  const v = unwrap(c, value); const k = kind(c);
  if (k === 'num' || k === 'money' || k === 'star' || k === 'bool') return has(v) ? num(v) : null;
  if (k === 'opt') { const i = (c.options || []).findIndex((o) => o.key === keys(v)[0]); return i < 0 ? null : i; }
  if (k === 'date' || k === 'datetime') return has(v) ? String(v) : null;
  const t = text(c, v); return t ? t.toLowerCase() : null;
}
