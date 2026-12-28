// A strip of counters between the control panel and an ordinary list, as Odoo has it in Purchase and Expenses.
// The list is an action of its own; a counter sets the list's filters by their labels, so its number is the list's number.
import React, { useMemo, useState } from 'react';
import Screen from '../../ui/Screen.js';
import { useDeck } from '../../ui/kit.js';
import { getAction } from '../../engine/actions.js';
import { emptySearch, filtersOf } from '../../engine/search.js';
import { count } from '../../hap/rows.js';

const CSS = `.dk-cp:has(+ .dk-striphost){display:none}.dk-striphost{flex:1;min-height:0;display:flex;flex-direction:column}.dk-striphost>.dk-cp{order:0}.dk-striphost>.dk-strip{order:1;flex:none}.dk-striphost>.dk-body{order:2}
.dk-striphost:has(>.v-graph,>.v-pivot,>.v-calendar)>.dk-strip{display:none}.dk-strip{background:var(--view);border-bottom:1px solid var(--line);padding:16px 16px;overflow-x:auto}
.dk-strip .dk-kpi{display:block;width:100%;min-width:0;border:0;padding:8px 8px;text-align:center;font-size:14px;line-height:1.35;background:var(--g200);color:var(--g700);cursor:pointer;white-space:nowrap}.dk-strip .dk-kpi b{display:block;font-size:20px;font-weight:500;line-height:1.3}.dk-strip .dk-kpi i{font-style:normal;margin-left:16px;color:var(--warning-text)}
.dk-strip .dk-kpi:hover:not(:disabled) span{text-decoration:underline}.dk-strip .dk-kpi:disabled{cursor:default;background:var(--g100)}.dk-strip .dk-kpi.info{background:var(--brand-100);color:var(--action-dark)}.dk-strip .dk-kpi.warning{background:var(--warning-soft);color:var(--warning-text)}.dk-strip .dk-kpi.danger{background:var(--danger-soft);color:var(--danger-text)}.dk-strip .dk-kpi.top{border-radius:4px 4px 0 0}.dk-strip .dk-kpi.low{border-radius:0 0 4px 4px}.dk-strip .dk-kpi:focus-visible{outline:2px solid var(--action)}`;

export function Stripped({ list, children }) {
  const { stack } = useDeck(); const top = stack[stack.length - 1]; const [turn, setTurn] = useState(0); const mem = top.mem.list || (top.mem.list = {});
  const entry = useMemo(() => ({ ...top, id: `${top.id}/${turn}`, action: list, mem }), [top.id, turn]); // eslint-disable-line
  const show = (on) => { mem.search = { ...emptySearch, on }; mem.page = 1; if (!['list', 'kanban'].includes(mem.view)) delete mem.view; setTurn((n) => n + 1); };
  return <div className="dk-striphost"><style>{CSS}</style>{!top.only && !top.domain && <div className="dk-strip">{children(show)}</div>}<Screen key={entry.id} entry={entry} /></div>;
}
// the domain of an action with some of its own filters switched on
export function filtered(ref, labels) { const a = getAction(ref); const all = filtersOf(a); return { ws: a.ws, domain: [...(a.domain || []), ...labels.flatMap((l) => all.find((f) => f.label === l).domain)] }; }
export const countOf = (ref, labels) => count(filtered(ref, labels));
