// The shell: which module, the trail of open screens, messages, keys.
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import NavBar, { Launcher } from './ui/NavBar.js';
import Screen from './ui/Screen.js';
import FormScreen from './ui/Form.js';
import { Boundary, Deck, useMessages } from './ui/kit.js';
import { MODULES } from './modules/index.js';
import { getAction } from './engine/actions.js';
import { store } from './engine/search.js';
import { TILES } from './engine/targets.js';
import { config, env } from './hap/api.js';
import { canOpen, missing, wsId } from './hap/schema.js';

const plain = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
// The module of this view: its setting, else the name of the view ("Time Off", "CRM"), else none: the launcher opens.
export function moduleOfView() {
  let v = env.module; if (Array.isArray(v)) [v] = v; if (typeof v === 'string' && v[0] === '[') { try { [v] = JSON.parse(v); } catch (e) { v = ''; } }
  if (v && MODULES[v]) return v;
  const n = plain((config.view || {}).name); const t = n && TILES.find((x) => plain(x.name) === n || x.key === n); return t && MODULES[t.key] ? t.key : '';
}
const placeKey = `last:${config.viewId || 'page'}`;
let count = 0;
const make = (e) => ({ id: ++count, mem: {}, title: '', ...e });
function first(module) {
  const last = store.get(placeKey, null); const m = MODULES[module]; if (!m) return []; const own = m.start && m.start(); // a module may begin elsewhere: the address names a till
  if (own) return [getAction(m.home, module), getAction(own.action, module)].map((a, i) => make({ kind: 'action', module: a.module, action: a.key, title: a.title, mem: i ? { from: own.from } : {} }));
  const a = (last && last.module === module && getAction(last.action, module)) || getAction(m.home, module);
  return [make({ kind: 'action', module: a.module, action: a.key, title: a.title, mem: last && last.view && last.module === module && last.action === `${a.module}.${a.key}` && a.views.includes(last.view) ? { view: last.view } : {} })];
}
export default function App() {
  const start = useMemo(moduleOfView, []); const [module, setModule] = useState(start); const [stack, setStack] = useState(() => first(start)); const [home, setHome] = useState(!start); const msg = useMessages(); const now = useRef(); now.current = { stack, module, home };
  const push = useCallback((e) => setStack((s) => s.concat(make(e))), []);
  const openMenu = useCallback((ref, o = {}) => { const a = getAction(ref, now.current.module); if (!a) return; setHome(false); setStack([make({ kind: 'action', module: a.module, action: a.key, title: o.title || a.title, domain: o.domain })]); }, []);
  const openModule = useCallback((k) => { setModule(k); setHome(false); setStack(first(k)); }, []);
  const deck = useMemo(() => ({
    openMenu, openModule,
    openAction: (target, o = {}) => { const a = typeof target === 'string' ? getAction(target, now.current.module) : target; if (!a) return; push({ kind: 'action', module: a.module, action: a.key, ws: a.ws, title: o.title || a.title, domain: o.domain, only: o.only, values: o.values, rows: o.rows, groups: o.groups, mem: { ...(o.view ? { view: o.view } : {}), ...(o.from ? { from: o.from } : {}) } }); },
    openRecord: (ws, rowId, title = '', o = {}) => push({ kind: 'form', module: now.current.module, ws: wsId(ws), rowId, title, ids: o.ids, action: o.action }),
    back: (i) => setStack((s) => s.slice(0, Math.max(1, i + 1))),
    setTitle: (id, title) => setStack((s) => s.map((e) => (e.id === id ? { ...e, title } : e))),
    replace: (id, p) => setStack((s) => s.map((e) => (e.id === id ? { ...e, ...p } : e))),
    touch: (e, view) => { if (now.current.stack.length === 1 && now.current.stack[0].id === e.id) store.set(placeKey, { module: now.current.module, action: `${e.module}.${e.action}`, view }); },
    notify: msg.notify, confirm: msg.confirm,
  }), [push, openMenu, openModule, msg.notify, msg.confirm]);
  const value = useMemo(() => ({ ...deck, module, stack }), [deck, module, stack]);
  useEffect(() => {
    const f = (e) => {
      if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('.dk-shade,.dk-menu')) return; const top = now.current.stack[now.current.stack.length - 1];
      if (e.key === '/') { const i = document.querySelector('[data-search]'); if (i) { e.preventDefault(); i.focus(); } } else if (e.key === 'Escape' && now.current.home && now.current.module) setHome(false);
      else if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && top && top.kind === 'action') { const b = document.querySelector(`[data-pager=${e.key === 'ArrowLeft' ? 'prev' : 'next'}]:not(:disabled)`); if (b) b.click(); }
    };
    document.addEventListener('keydown', f); return () => document.removeEventListener('keydown', f);
  }, []);
  // for tools/check.mjs: open any action and see what the screen says
  useEffect(() => { window.__deck = { modules: MODULES, openModule, openMenu, get stack() { return now.current.stack; }, get module() { return now.current.module; }, record: (ws, id) => deck.openRecord(ws, id), missing: () => [...missing], canOpen }; }, [deck, openModule, openMenu]);
  const top = stack[stack.length - 1];
  return (
    <Deck.Provider value={value}>
      <div className="dk">
        <NavBar home={home} onApps={() => setHome((h) => (h && module ? false : true))} />
        <main className="dk-main">{home || !top ? <Launcher /> : <Boundary id={top.id}>{top.kind === 'form' ? <FormScreen key={top.id} entry={top} /> : <Screen key={top.id} entry={top} />}</Boundary>}</main>
        {msg.view}
      </div>
    </Deck.Provider>);
}
