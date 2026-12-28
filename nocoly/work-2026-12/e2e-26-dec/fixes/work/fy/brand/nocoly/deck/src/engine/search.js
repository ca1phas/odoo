// The state of a search: filters, words, groups, favorites, and the domain they make.
import { useMemo, useState } from 'react';
import { parseRef } from '../hap/schema.js';
import { today, bucket, addMonths, MONTHS } from '../hap/format.js';
import { me } from '../hap/api.js';
import { refsIn } from './actions.js';

export const store = {
  get(k, d) { try { const v = localStorage.getItem('deck:' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { if (v === undefined) localStorage.removeItem('deck:' + k); else localStorage.setItem('deck:' + k, JSON.stringify(v)); } catch (e) { /* full or closed */ } },
};
// The choices under a date filter: three months, four quarters, three years, as Odoo offers them.
export function periods() {
  const t = today(); const y = Number(t.slice(0, 4));
  const months = [0, -1, -2].map((n) => { const b = bucket(addMonths(t, n), 'month'); return { id: b.key, label: MONTHS[Number(b.key.slice(5)) - 1] + (b.key.slice(0, 4) === String(y) ? '' : ' ' + b.key.slice(0, 4)), from: b.from, to: b.to }; });
  const quarters = [4, 3, 2, 1].map((q) => ({ id: `${y}-Q${q}`, label: `Q${q}`, from: `${y}-${String(q * 3 - 2).padStart(2, '0')}-01`, to: bucket(`${y}-${String(q * 3).padStart(2, '0')}-01`, 'month').to }));
  const years = [y, y - 1, y - 2].map((n) => ({ id: String(n), label: String(n), from: `${n}-01-01`, to: `${n}-12-31` }));
  return [months, quarters, years];
}
const allPeriods = () => periods().flat();
// `active: 'Active'` hides what is not active, `active: '!Archived'` what is archived
const activeOf = (action) => ({ f: String(action.active).replace(/^!/, ''), on: String(action.active)[0] !== '!' });
export function filtersOf(action) { // [{id, label, domain|date, group}] with dividers as group changes
  let g = 0; const out = [];
  ((action.search || {}).filters || []).forEach((f) => { if (f === '-') { g += 1; return; } out.push({ ...f, id: f.label, group: f.date ? 'd' + f.label : g }); });
  if (action.active && !out.some((f) => f.id === 'Archived')) out.push({ id: 'Archived', label: 'Archived', group: 'archived', domain: [[activeOf(action).f, '=', !activeOf(action).on]] });
  return out;
}
export const emptySearch = { on: [], words: [], custom: [], groups: [], fav: '' };
export function initial(action) {
  const favs = store.get(`fav:${me.id}:${action.module}.${action.key}`, []); const d = favs.find((f) => f.default);
  if (d) return { ...emptySearch, ...d.state, fav: d.name };
  const s = action.search || {}; return { ...emptySearch, on: s.default || [], groups: s.defaultGroup || [] };
}
export function domainOf(action, st) {
  const all = filtersOf(action); const out = []; const byGroup = {};
  st.on.forEach((id) => {
    const [name, per] = id.split(' / '); const f = all.find((x) => x.id === name); if (!f) return;
    const dom = f.date ? (() => { const p = allPeriods().find((x) => x.id === per); return p && [[f.date, 'between', [p.from, p.to]]]; })() : f.domain;
    if (dom) (byGroup[f.group] = byGroup[f.group] || []).push({ and: dom });
  });
  Object.values(byGroup).forEach((l) => out.push(l.length === 1 ? l[0] : { or: l }));
  const words = {}; st.words.filter((w) => w.field).forEach((w) => { (words[w.field] = words[w.field] || []).push([w.field, 'contains', w.value]); });
  Object.values(words).forEach((l) => out.push(l.length === 1 ? l[0] : { or: l }));
  st.custom.forEach((c) => out.push(c.any ? { or: c.domain } : { and: c.domain }));
  return out;
}
// Archived records stay away until the search itself asks about them, as in Odoo.
export function onlyActive(action, wanted) { if (!action.active) return []; const { f, on } = activeOf(action); return refsIn(wanted).includes(f) ? [] : [[f, '=', on]]; }
export const keywordOf = (st) => (st.words.filter((w) => !w.field).pop() || {}).value || '';
export function facetsOf(action, st) {
  const all = filtersOf(action); const by = new Map();
  st.on.forEach((id) => { const [name, per] = id.split(' / '); const f = all.find((x) => x.id === name); if (!f) return; const p = per && allPeriods().find((x) => x.id === per); const k = 'f' + f.group; if (!by.has(k)) by.set(k, { key: k, type: 'filter', ids: [], labels: [] }); by.get(k).ids.push(id); by.get(k).labels.push(p ? `${f.label}: ${p.label}` : f.label); });
  const out = [...by.values()].map((f) => ({ ...f, drop: (s) => ({ ...s, on: s.on.filter((i) => !f.ids.includes(i)), fav: '' }) }));
  const w = new Map(); st.words.forEach((x) => { const k = x.field || ''; if (!w.has(k)) w.set(k, []); w.get(k).push(x.value); });
  w.forEach((labels, k) => out.push({ key: 'w' + k, type: 'word', name: k ? parseRef(k).label || parseRef(k).name : '', labels, drop: (s) => ({ ...s, words: s.words.filter((x) => (x.field || '') !== k), fav: '' }) }));
  st.custom.forEach((c, i) => out.push({ key: 'c' + i, type: 'filter', labels: [c.label], drop: (s) => ({ ...s, custom: s.custom.filter((x, n) => n !== i), fav: '' }) }));
  if (st.groups.length) out.push({ key: 'g', type: 'group', labels: st.groups.map((g) => { const p = parseRef(g); return (p.label || p.name).trim() + (p.interval ? `: ${p.interval[0].toUpperCase()}${p.interval.slice(1)}` : ''); }), drop: (s) => ({ ...s, groups: [], fav: '' }) });
  return st.fav ? [{ key: 'fav', type: 'fav', labels: [st.fav], drop: () => emptySearch }] : out;
}
// A value that lives with the screen's place in the trail, so that going back finds it as it was.
export function useKept(mem, key, first) {
  const [v, set] = useState(() => (key in mem ? mem[key] : (mem[key] = typeof first === 'function' ? first() : first)));
  return useMemo(() => [v, (n) => set((old) => { const x = typeof n === 'function' ? n(old) : n; mem[key] = x; return x; })], [v]); // eslint-disable-line
}
