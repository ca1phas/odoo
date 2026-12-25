// POS app shell: sidebar + modules, all inside the custom view.
import React, { useState } from 'react';
import { UIProvider } from './ui/kit';
import RecordList from './ui/RecordList';
import Register from './modules/Register';
import { WS } from './modules/ids';
import { currentUser } from './hap';
import Sessions from './modules/Sessions';
import Orders from './modules/Orders';
import Payments from './modules/Payments';
import Customers from './modules/Customers';
import Catalog from './modules/Catalog';
import Pricing from './modules/Pricing';
import Deliveries from './modules/Deliveries';
import Reports from './modules/Reports';
import { NavCtx } from './ui/nav';

// Workflow-managed fields: shown, never edited in the view.
const CONFIG_LOCK = ['6ad9aab2fe0c0b51fb8e2610', '6ad9aae48b55cec05721f25d', '6ad9aab2fe0c0b51fb8e2611', '6ad9aacb8b55cec05721f234'];
const TERMINAL_LOCK = ['6ae057d2cf693fce891b8b49', '6ae057d2cf693fce891b8b4c', '6ae057d2cf693fce891b8b51', '6ae057d2cf693fce891b8b54',
  '6ae057d2cf693fce891b8b55', '6ae057d2cf693fce891b8b56', '6ae057d2cf693fce891b8b57', '6ae057d2cf693fce891b8b58'];

// Modules without a dedicated screen use the generic list + form.
const NAV = [
  { group: 'Sell', items: [{ key: 'register', label: 'Register', icon: '🧾' }] },
  { group: 'Operations', items: [
    { key: 'sessions', label: 'Sessions', icon: '🕘', screen: Sessions },
    { key: 'orders', label: 'Orders', icon: '📦', screen: Orders },
    { key: 'payments', label: 'Payments', icon: '💳', screen: Payments },
    { key: 'deliveries', label: 'Deliveries', icon: '🚚', screen: Deliveries },
    { key: 'reports', label: 'Reports', icon: '📊', screen: Reports },
  ] },
  { group: 'Catalog', items: [
    { key: 'customers', label: 'Customers', icon: '👥', screen: Customers },
    { key: 'catalog', label: 'Products', icon: '🛍️', screen: Catalog },
    { key: 'pricing', label: 'Pricing', icon: '💲', screen: Pricing },
  ] },
  { group: 'Configuration', items: [
    { key: 'terminals', label: 'Terminals', icon: '🖥️', ws: WS.workbench, lock: TERMINAL_LOCK },
    { key: 'configs', label: 'POS Configs', icon: '⚙️', ws: WS.configs, lock: CONFIG_LOCK },
    { key: 'methods', label: 'Payment Methods', icon: '💵', ws: WS.methods },
    { key: 'presets', label: 'Presets', icon: '🏷️', ws: WS.presets },
    { key: 'bills', label: 'Coins & Bills', icon: '🪙', ws: WS.bills },
    { key: 'notes', label: 'POS Notes', icon: '📝', ws: WS.notes },
    { key: 'printers', label: 'Printers', icon: '🖨️', ws: WS.printers },
  ] },
];
const ALL = NAV.flatMap((g) => g.items);
const NAV_KEY = 'pos-view-nav';
const lsGet = (k) => { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };

export default function App() {
  const [nav, setNav] = useState(() => (ALL.some((x) => x.key === lsGet(NAV_KEY)) ? lsGet(NAV_KEY) : 'register'));
  const [collapsed, setCollapsed] = useState(false);
  const [order, setOrder] = useState(null);                                      // handed over to the register by another page
  const go = (k, what) => { setNav(k); lsSet(NAV_KEY, k); setOrder(what || null); };
  const cur = ALL.find((x) => x.key === nav) || ALL[0];
  const me = currentUser();

  return (
    <UIProvider><NavCtx.Provider value={{ go }}>
      <div className="h-screen flex bg-slate-100 text-slate-800 overflow-hidden">
        <aside className={(collapsed ? 'w-14' : 'w-52') + ' shrink-0 bg-[#3b2735] text-white/90 flex flex-col transition-all'}>
          <div className="h-12 flex items-center gap-2 px-3 border-b border-white/10">
            <button onClick={() => setCollapsed(!collapsed)} className="w-8 h-8 rounded hover:bg-white/10 shrink-0" title="Toggle menu">☰</button>
            {!collapsed && <span className="font-bold tracking-wide">Point of Sale</span>}
          </div>
          <nav className="flex-1 overflow-y-auto py-2">
            {NAV.map((g) => (
              <div key={g.group} className="mb-2">
                {!collapsed && <div className="px-4 pt-2 pb-1 text-[10px] uppercase tracking-wider text-white/40">{g.group}</div>}
                {g.items.map((it) => (
                  <button key={it.key} onClick={() => go(it.key)} title={it.label}
                    className={'w-full flex items-center gap-2.5 px-4 py-1.5 text-sm text-left ' + (nav === it.key ? 'bg-white/15 text-white font-semibold' : 'hover:bg-white/5')}>
                    <span className="w-5 text-center">{it.icon}</span>{!collapsed && <span className="truncate">{it.label}</span>}
                  </button>))}
              </div>))}
          </nav>
          {!collapsed && me.fullname && <div className="px-4 py-2 text-xs text-white/50 border-t border-white/10 truncate">{me.fullname}</div>}
        </aside>
        <main className="flex-1 min-w-0 min-h-0 relative">
          {/* Register stays mounted so the open till and cart survive switching modules. */}
          <div className={nav === 'register' ? 'h-full' : 'hidden'}><Register visible={nav === 'register'} order={order} onTaken={() => setOrder(null)} /></div>
          {cur.screen && <cur.screen key={cur.key} />}
          {cur.ws && <RecordList key={cur.key} worksheetId={cur.ws} title={cur.label} subtitle={cur.note} readOnly={cur.readOnly} lock={cur.lock} />}
        </main>
      </div>
    </NavCtx.Provider></UIProvider>);
}
