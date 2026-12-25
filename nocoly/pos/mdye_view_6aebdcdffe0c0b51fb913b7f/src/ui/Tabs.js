import React, { useState } from 'react';

// Simple tab strip for a module page; each tab renders its own full-height body.
export default function Tabs({ title, subtitle, tabs, storageKey }) {
  const read = () => { try { return localStorage.getItem(storageKey) || ''; } catch (e) { return ''; } };
  const [cur, setCur] = useState(() => (tabs.some((t) => t.key === read()) ? read() : tabs[0].key));
  const pick = (k) => { setCur(k); try { localStorage.setItem(storageKey, k); } catch (e) {} };
  const tab = tabs.find((t) => t.key === cur) || tabs[0];
  return (
    <div className="h-full flex flex-col min-h-0">
      <div className="px-5 pt-4 flex items-end gap-6 border-b bg-white">
        <div className="pb-2"><div className="text-lg font-semibold">{title}</div>{subtitle && <div className="text-xs text-slate-500">{subtitle}</div>}</div>
        <div className="flex gap-1">{tabs.map((t) => (
          <button key={t.key} onClick={() => pick(t.key)} className={'px-3 py-2 text-sm border-b-2 -mb-px ' + (t.key === cur ? 'border-[#714B67] text-[#714B67] font-semibold' : 'border-transparent text-slate-500 hover:text-slate-800')}>{t.label}</button>))}</div>
      </div>
      <div className="flex-1 min-h-0" key={cur}>{tab.render()}</div>
    </div>);
}
