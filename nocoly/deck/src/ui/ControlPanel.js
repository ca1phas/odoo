// The bar under the menu: New, the trail, the search box with its facets, pager, view switcher.
import React, { useEffect, useRef, useState } from 'react';
import Icon from './Icon.js';
import { Drop, Item, Divider, Dialog, cx, useDeck } from './kit.js';
import { filtersOf, facetsOf, periods, emptySearch, store } from '../engine/search.js';
import { refsIn } from '../engine/actions.js';
import { parseRef, field, isSystem, mayRead } from '../hap/schema.js';
import { kind } from '../hap/format.js';
import { me } from '../hap/api.js';

const VIEWS = { list: ['list', 'List'], kanban: ['kanban', 'Kanban'], calendar: ['calendar', 'Calendar'], graph: ['bar', 'Graph'], pivot: ['pivot', 'Pivot'], cards: ['cards', 'Overview'], dash: ['cards', 'Overview'] };
export function Trail({ gear }) {
  const { stack, back } = useDeck(); const last = stack[stack.length - 1]; const before = stack.slice(0, -1);
  return (
    <div className="dk-trail">
      {before.length > 0 && <button type="button" className="dk-btn ghost icon dk-backbtn" onClick={() => back(stack.length - 2)} title="Back"><Icon name="back" /></button>}
      <div className="dk-crumbs">
        {before.length > 0 && <ol>{before.length > 3 && <li>…</li>}{before.slice(-3).map((e) => <li key={e.id}><button type="button" onClick={() => back(stack.indexOf(e))}>{e.title || '…'}</button></li>)}</ol>}
        <div className="dk-here"><span className="dk-title" title={last.title}>{last.title || '\u00a0'}</span>{gear}</div>
      </div>
    </div>);
}
export function Switcher({ views, view, setView }) {
  if (views.length < 2) return null;
  return <div className="dk-switch" role="group">{views.map((v) => <button type="button" key={v} className={cx('dk-btn', v === view && 'on')} title={VIEWS[v][1]} aria-label={VIEWS[v][1]} onClick={() => setView(v)}><Icon name={VIEWS[v][0]} /></button>)}</div>;
}
export function Pager({ from, to, total, onPrev, onNext, busy }) {
  if (!total && total !== 0) return null;
  return (
    <div className={cx('dk-pager', busy && 'busy')}><span><b>{to ? (from === to ? from : `${from}-${to}`) : 0}</b> / {total}</span>
      <span className="dk-pair"><button type="button" className="dk-btn" onClick={onPrev} disabled={!onPrev} title="Previous" data-pager="prev"><Icon name="left" size={14} /></button><button type="button" className="dk-btn" onClick={onNext} disabled={!onNext} title="Next" data-pager="next"><Icon name="right" size={14} /></button></span>
    </div>);
}
export default function ControlPanel({ onNew, newLabel = 'New', left, centre, right, gear, phoneSearch, fit }) {
  return (
    <div className={cx('dk-cp', phoneSearch && 'searching', fit && 'fit')}>
      <div className="dk-cp-l">{onNew && <button type="button" className="dk-btn primary dk-new" onClick={onNew}>{newLabel}</button>}{left}<Trail gear={gear} /></div>
      <div className="dk-cp-c">{centre}</div>
      <div className="dk-cp-r">{right}</div>
    </div>);
}

// ---------- search ----------
const OPS = { text: [['contains', 'contains'], ['not contains', 'does not contain'], ['=', 'is equal to'], ['set', 'is set'], ['not set', 'is not set']], num: [['=', '='], ['!=', '!='], ['>', '>'], ['>=', '>='], ['<', '<'], ['<=', '<='], ['set', 'is set'], ['not set', 'is not set']], date: [['=', 'is'], ['>=', 'is on or after'], ['<=', 'is on or before'], ['set', 'is set'], ['not set', 'is not set']], opt: [['=', 'is'], ['!=', 'is not'], ['set', 'is set'], ['not set', 'is not set']], rel: [['contains', 'contains'], ['set', 'is set'], ['not set', 'is not set']], bool: [['=', 'is']] };
const opsOf = (k) => OPS[{ num: 'num', money: 'num', star: 'num', date: 'date', datetime: 'date', opt: 'opt', opts: 'opt', rel: 'rel', rels: 'rel', user: 'rel', bool: 'bool' }[k] || 'text'];
const usable = (c) => c.fp[0] !== '0' && mayRead(c) && !isSystem(c) && !['heading', 'tab', 'other', 'query', 'lines', 'file', 'place', 'none'].includes(kind(c));
function CustomFilter({ schema, onClose, onAdd }) {
  const fields = schema.fields.filter(usable).sort((a, b) => a.name.localeCompare(b.name)); const [any, setAny] = useState(false);
  const blank = () => ({ f: schema.titleField.id, op: 'contains', v: '' }); const [rows, set] = useState([blank()]);
  const put = (i, p) => set((l) => l.map((r, n) => (n === i ? { ...r, ...p } : r)));
  const done = () => {
    const good = rows.filter((r) => ['set', 'not set'].includes(r.op) || r.v !== ''); if (!good.length) { onClose(); return; }
    const label = good.map((r) => `${schema.byId[r.f].name.trim()} ${opsOf(kind(schema.byId[r.f])).find((o) => o[0] === r.op)[1]}${['set', 'not set'].includes(r.op) ? '' : ' ' + (((schema.byId[r.f].options || []).find((o) => o.key === r.v) || {}).value || (kind(schema.byId[r.f]) === 'bool' ? (r.v === '1' ? 'Yes' : 'No') : r.v))}`).join(any ? ' or ' : ' and ');
    onAdd({ label, any, domain: good.map((r) => [r.f, r.op, kind(schema.byId[r.f]) === 'bool' ? r.v === '1' : r.v]) }); onClose();
  };
  return (
    <Dialog title="Modify Condition" size="lg" onClose={onClose} footer={<><button type="button" className="dk-btn primary" onClick={done}>Search</button><button type="button" className="dk-btn" onClick={onClose}>Discard</button></>}>
      <p>Match <select className="dk-in inline" value={any ? 'any' : 'all'} onChange={(e) => setAny(e.target.value === 'any')}><option value="all">all</option><option value="any">any</option></select> of the following rules:</p>
      {rows.map((r, i) => { const c = schema.byId[r.f]; const k = kind(c); return (
        <div className="dk-rule" key={i}>
          <select className="dk-in" value={r.f} onChange={(e) => { const nk = kind(schema.byId[e.target.value]); put(i, { f: e.target.value, op: opsOf(nk)[0][0], v: nk === 'bool' ? '1' : '' }); }}>{fields.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}</select>
          <select className="dk-in" value={r.op} onChange={(e) => put(i, { op: e.target.value })}>{opsOf(k).map((o) => <option key={o[0]} value={o[0]}>{o[1]}</option>)}</select>
          {['set', 'not set'].includes(r.op) ? <span /> : (k === 'opt' || k === 'opts') ? <select className="dk-in" value={r.v} onChange={(e) => put(i, { v: e.target.value })}><option value="" />{(c.options || []).map((o) => <option key={o.key} value={o.key}>{o.value}</option>)}</select>
            : k === 'bool' ? <select className="dk-in" value={r.v} onChange={(e) => put(i, { v: e.target.value })}><option value="1">Yes</option><option value="0">No</option></select>
              : <input className="dk-in" type={k === 'date' || k === 'datetime' ? 'date' : ['num', 'money', 'star'].includes(k) ? 'number' : 'text'} value={r.v} onChange={(e) => put(i, { v: e.target.value })} onKeyDown={(e) => e.key === 'Enter' && done()} />}
          <button type="button" className="dk-btn ghost icon" title="Remove" onClick={() => set((l) => (l.length > 1 ? l.filter((x, n) => n !== i) : [blank()]))}><Icon name="x" size={14} /></button>
        </div>); })}
      <button type="button" className="dk-link" onClick={() => set((l) => l.concat(blank()))}>New Rule</button>
    </Dialog>);
}
const INTERVALS = ['year', 'quarter', 'month', 'week', 'day'];
export function SearchBar({ action, schema, st, set, autoFocus }) {
  const [q, setQ] = useState(''); const [at, setAt] = useState(0); const [dlg, setDlg] = useState(false); const [fold, setFold] = useState(''); const [name, setName] = useState(''); const [def, setDef] = useState(false); const [tick, setTick] = useState(0);
  const input = useRef(null); const box = useRef(null); const s = action.search || {}; const filters = filtersOf(action).filter((f) => (f.date ? [f.date] : refsIn(f.domain)).every((r) => field(schema, r))); const facets = facetsOf(action, st);
  const favKey = `fav:${me.id}:${action.module}.${action.key}`; const favs = store.get(favKey, []);
  useEffect(() => { if (autoFocus && input.current) input.current.focus(); }, [autoFocus]);
  const put = (p) => set({ ...st, fav: '', ...p });
  const names = (s.fields || [schema.titleField.name]).filter((r) => field(schema, r));
  const picks = q.trim() ? [{ field: null, label: null }].concat(names.map((r) => ({ field: parseRef(r).name, label: (parseRef(r).label || parseRef(r).name).trim(), ref: r }))) : [];
  const pick = (p) => { put({ words: (p.field ? st.words : st.words.filter((w) => w.field)).concat({ field: p.field ? p.ref : null, value: q.trim() }) }); setQ(''); setAt(0); };
  const toggle = (id) => put({ on: st.on.includes(id) ? st.on.filter((i) => i !== id) : st.on.concat(id) });
  const group = (g) => put({ groups: st.groups.includes(g) ? st.groups.filter((x) => x !== g) : st.groups.filter((x) => parseRef(x).name !== parseRef(g).name).concat(g) });
  const key = (e) => {
    if (e.key === 'Enter' && picks.length) { pick(picks[at] || picks[0]); } else if (e.key === 'ArrowDown') { e.preventDefault(); setAt((n) => Math.min(n + 1, picks.length - 1)); } else if (e.key === 'ArrowUp') { e.preventDefault(); setAt((n) => Math.max(n - 1, 0)); } else if (e.key === 'Escape') { setQ(''); input.current.blur(); } else if (e.key === 'Backspace' && !q && facets.length) set(facets[facets.length - 1].drop(st));
  };
  const groupRefs = (s.groupBy || []).map((r) => ({ r, p: parseRef(r), c: field(schema, r) })).filter((x) => x.c);
  const save = () => { const n = name.trim(); if (!n) return; const { fav, ...state } = st; store.set(favKey, favs.filter((f) => f.name !== n).map((f) => (def ? { ...f, default: false } : f)).concat({ name: n, default: def, state })); set({ ...st, fav: n }); setName(''); setDef(false); };
  return (
    <div className="dk-search" ref={box}>
      <div className="dk-searchbox" onClick={(e) => { if (e.target === e.currentTarget) input.current.focus(); }}>
        <Icon name="search" className="dk-search-i" size={15} />
        {facets.map((f) => (
          <span key={f.key} className={'dk-facet ' + f.type}><span className="dk-facet-k">{f.type === 'word' ? (f.name || 'Search') : <Icon name={{ filter: 'filter', group: 'layers', fav: 'starOn' }[f.type]} size={12} />}</span>
            <span className="dk-facet-v" title={f.labels.join(f.type === 'group' ? ' > ' : ' or ')}>{f.labels.map((l, i) => <React.Fragment key={i}>{i > 0 && <em>{f.type === 'group' ? '>' : 'or'}</em>}<span>{l}</span></React.Fragment>)}</span>
            <button type="button" title="Remove" onClick={() => set(f.drop(st))}><Icon name="x" size={12} /></button></span>))}
        <input ref={input} value={q} placeholder="Search..." onChange={(e) => { setQ(e.target.value); setAt(0); }} onKeyDown={key} data-search="" aria-label="Search" />
        {picks.length > 0 && <div className="dk-menu dk-suggest">{picks.map((p, i) => <button type="button" key={i} className={cx('dk-item', i === at && 'hover')} onMouseEnter={() => setAt(i)} onMouseDown={(e) => { e.preventDefault(); pick(p); }}><span className="dk-item-t">Search <b>{p.label || 'everything'}</b> for: <i>{q.trim()}</i></span></button>)}</div>}
      </div>
      <Drop className="dk-search-more" title="Filters, groups, favorites" align="end" menuClass="dk-searchmenu" button={<Icon name="caret" size={13} />}>
        <div className="dk-sm-col"><h6><Icon name="filter" size={13} className="c-filter" />Filters</h6>
          {filters.map((f, i) => (
            <React.Fragment key={f.id}>{i > 0 && f.group !== filters[i - 1].group && <Divider />}
              {f.date ? (<><button type="button" className="dk-item more" onClick={() => setFold(fold === f.id ? '' : f.id)}><span className="dk-tick" /><span className="dk-item-t">{f.label}</span><Icon name={fold === f.id ? 'caret' : 'caretRight'} size={12} /></button>
                {(fold === f.id || st.on.some((x) => x.startsWith(f.id + ' / '))) && <div className="dk-sub">{periods().map((g, n) => <React.Fragment key={n}>{n > 0 && <Divider />}{g.map((p) => <Item key={p.id} keep on={st.on.includes(`${f.id} / ${p.id}`)} onClick={() => toggle(`${f.id} / ${p.id}`)}>{p.label}</Item>)}</React.Fragment>)}</div>}</>)
                : <Item keep on={st.on.includes(f.id)} onClick={() => toggle(f.id)}>{f.label}</Item>}
            </React.Fragment>))}
          {filters.length > 0 && <Divider />}<Item onClick={() => setDlg(true)} on={false}>Custom Filter...</Item></div>
        <div className="dk-sm-col"><h6><Icon name="layers" size={14} className="c-group" />Group By</h6>
          {groupRefs.map(({ r, p, c }) => { const label = (p.label || p.name).trim(); const isDay = ['date', 'datetime'].includes(kind(c)); const nm = (iv) => `${p.name}:${iv}${p.label ? '|' + p.label : ''}`; return isDay
            ? (<React.Fragment key={r}><button type="button" className="dk-item more" onClick={() => setFold(fold === 'g' + r ? '' : 'g' + r)}><span className="dk-tick" /><span className="dk-item-t">{label}</span><Icon name={fold === 'g' + r ? 'caret' : 'caretRight'} size={12} /></button>
              {(fold === 'g' + r || st.groups.some((g) => parseRef(g).name === p.name)) && <div className="dk-sub">{INTERVALS.map((iv) => <Item key={iv} keep on={st.groups.some((g) => parseRef(g).name === p.name && (parseRef(g).interval || 'month') === iv)} onClick={() => group(st.groups.find((g) => parseRef(g).name === p.name && parseRef(g).interval === iv) || nm(iv))}>{iv[0].toUpperCase() + iv.slice(1)}</Item>)}</div>}</React.Fragment>)
            : <Item key={r} keep on={st.groups.includes(r)} onClick={() => group(r)}>{label}</Item>; })}
          {groupRefs.length > 0 && <Divider />}
          <select className="dk-in small" value="" aria-label="Custom Group" onChange={(e) => e.target.value && group(e.target.value)}><option value="">Custom Group</option>{schema.fields.filter((c) => usable(c) && !['rich', 'num', 'money'].includes(kind(c))).sort((a, b) => a.name.localeCompare(b.name)).map((c) => <option key={c.id} value={c.id + '|' + c.name.replace(/[|:]/g, ' ')}>{c.name}</option>)}</select></div>
        <div className="dk-sm-col"><h6><Icon name="starOn" size={13} className="c-fav" />Favorites</h6>
          {favs.map((f) => <div key={f.name + tick} className="dk-favrow"><Item on={st.fav === f.name} onClick={() => set(st.fav === f.name ? emptySearch : { ...emptySearch, ...f.state, fav: f.name })}>{f.name}</Item><button type="button" className="dk-btn ghost icon" title="Remove this search" onClick={() => { store.set(favKey, favs.filter((x) => x.name !== f.name)); setTick(tick + 1); }}><Icon name="x" size={12} /></button></div>)}
          {favs.length > 0 && <Divider />}
          <div className="dk-savefav"><label>Save current search</label><input className="dk-in small" value={name} placeholder={schema.name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && save()} /><label className="dk-radio"><input type="checkbox" checked={def} onChange={(e) => setDef(e.target.checked)} />Default filter</label><button type="button" className="dk-btn primary small" onClick={save} disabled={!name.trim()}>Save</button></div></div>
      </Drop>
      {dlg && <CustomFilter schema={schema} onClose={() => setDlg(false)} onAdd={(c) => put({ custom: st.custom.concat(c) })} />}
    </div>);
}
