// Small helpers: what a record's values hold, dates, waiting.
// Copied as it is from the shop's real till: the script in the field "Terminal Cashier Screen" of POS Terminals (25 December 2026, version 47; the worksheet was called POS System before);
// `inOrder` and `picture` from version 50 of 26 December 2026.
// Change it there first, then copy it here again.

export function json(v, otherwise) { try { const x = JSON.parse(v || 'null'); return x === null ? otherwise : x; } catch (e) { return otherwise; } }
export function rel(v) { const a = Array.isArray(v) ? v : json(v, []); return Array.isArray(a) ? a : []; }
export function ids(v) { return rel(v).map((x) => x.sid).filter(Boolean); }
export function one(v) { return ids(v)[0] || ''; }
export function keys(v) { if (!v) return []; if (Array.isArray(v)) return v; const a = json(v, null); return Array.isArray(a) ? a : [String(v)]; }
export function filled(v) { return v !== undefined && v !== null && v !== ''; }
export function num(v) { const n = parseFloat(v); return isNaN(n) ? 0 : n; }
// by Sequence; with the same one, or without, what was made first stands first, as in the lists of the app (autoid: the place in what was made in one go)
export function inOrder(seq) { return (a, b) => num(a[seq]) - num(b[seq]) || String(a.ctime).localeCompare(String(b.ctime)) || num(a.autoid) - num(b.autoid); }
export function setOf(taxIds) { return (taxIds || []).slice().sort().join(','); }
export function upFrom(id, up) { const out = []; let c = id; while (c && out.length < 20) { out.push(c); c = up[c]; } return out; }
export function ctl(controlId, type, value) { return { controlId, type, value }; }
export function picture(v) { const a = rel(v)[0] || {}; return a.viewUrl || a.previewUrl || a.original_file_full_path || a.DownloadUrl || ''; }
export function kept(key) { try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch (e) { return null; } }
export function keep(key, value) { try { if (value === null) localStorage.removeItem(key); else localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* private window: nothing is kept */ } }
export function pad2(n) { return String(n).padStart(2, '0'); }
export function stamp(d) { return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes()) + ':' + pad2(d.getSeconds()); }
export function initials(s) { return String(s || '?').replace(/\[[^\]]*\]/g, '').trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase(); }
// a list with each entry's own entries right under it, in the order they had
export function underParents(list, id, parent) {
  const own = (x) => list.filter((y) => y[parent] === x[id]), top = list.filter((x) => !x[parent] || !list.some((y) => y[id] === x[parent]));
  return [].concat(...top.map((x) => [x].concat(own(x))));
}
export function pause(ms) { return new Promise((r) => setTimeout(r, ms)); }
export async function waitFor(fn, tries, ms) {
  for (let i = 0; i < tries; i++) { try { if (await fn()) return true; } catch (e) { /* asked again */ } await pause(ms || 1000); }
  return false;
}
