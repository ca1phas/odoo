// What the hand-written dashboards share: the bar with the real search, and reading several worksheets at once, sorted by the card they belong to.
import React from 'react';
import Icon from '../../ui/Icon.js';
import ControlPanel, { SearchBar } from '../../ui/ControlPanel.js';
import { Bone, Drop, Empty, Item, Problem, isPhone } from '../../ui/kit.js';
import { emptySearch } from '../../engine/search.js';
import { searchAll } from '../../hap/rows.js';
import { field, getSchema } from '../../hap/schema.js';
import { links } from '../../hap/format.js';

const CSS = `.dk-cp:has(+ .dk-dash){display:none}.dk-dash{flex:1;min-height:0;display:flex;flex-direction:column}.dk-dash>.dk-dash-b{flex:1;min-height:0;overflow:auto;background:var(--page);padding-bottom:16px}.dk-dash .dk-board{grid-template-columns:repeat(auto-fill,minmax(min(100%,312px),1fr));gap:12px}
.dk-dash .dk-bsub{min-height:18px}.dk-dash .dk-bcounts button{justify-content:space-between}.dk-dash .danger b{color:var(--danger)}.dk-dash h4{display:flex;align-items:center;gap:8px;margin:14px 16px 0;font-size:15px;font-weight:600;cursor:pointer;user-select:none}.dk-dash h4 em{font-style:normal;font-weight:400;color:var(--muted);font-size:13px}.dk-dash h4 em.late{color:var(--danger)}.dk-dash section .dk-board{padding-top:8px;padding-bottom:8px}`;

export function DashFrame({ action, schema, st, setSt, onRefresh, menu, error, none, children }) {
  const gear = <Drop className="dk-btn ghost icon" title="Actions" button={<Icon name="gear" size={14} />}><Item icon="refresh" onClick={onRefresh}>Refresh</Item>{menu}</Drop>;
  return (
    <div className="dk-dash"><style>{CSS}</style><ControlPanel gear={gear} centre={!isPhone() && (schema ? <SearchBar action={action} schema={schema} st={st} set={setSt} /> : <Bone h={32} />)} />
      {error ? <Problem error={error} onRetry={onRefresh} /> : <div className="dk-dash-b">{none ? <Empty title={none} help="Remove a filter or search for something else." action={<button type="button" className="dk-btn second" onClick={() => setSt(emptySearch)}>Clear the search</button>} /> : children}</div>}
    </div>);
}
export const Waiting = ({ n = 8 }) => <div className="dk-board">{Array.from({ length: n }, (_, i) => <article key={i} className="dk-bcard"><Bone w="50%" h={16} /><Bone h={76} /></article>)}</div>;
// { name: {ws, domain, fields, by, sort} } -> { name: {s, rows, by: {id of the card: rows}} }; null where this user may not read
export async function readAll(defs) {
  const out = {};
  await Promise.all(Object.entries(defs).map(async ([name, d]) => {
    try {
      const s = await getSchema(d.ws); const { rows } = await searchAll({ ws: d.ws, domain: d.domain, sort: d.sort, fields: d.fields }); const f = d.by && field(s, d.by); const by = {};
      if (f) rows.forEach((r) => links(r[f.id]).forEach((l) => { (by[l.id] = by[l.id] || []).push(r); })); out[name] = { s, rows, by };
    } catch (e) { out[name] = null; }
  }));
  return out;
}
