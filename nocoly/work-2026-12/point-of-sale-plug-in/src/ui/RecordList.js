// Generic in-view list for any worksheet: search, paging, open/create/edit/delete in RecordForm.
import React, { useEffect, useState } from 'react';
import { getSchema, listRows, fullRows } from '../hap';
import { listable, displayText, T } from '../lib/fields';
import { Btn, Spinner, ErrorBox } from './kit';
import RecordForm from './RecordForm';

const PAGE = 50;

export default function RecordList({ worksheetId, title, subtitle, columns, readOnly, canCreate = true, hide, lock, only, filterControls, defaults, formExtra, embedded, rowActions, extraHeader, reloadKey }) {
  const [schema, setSchema] = useState(null);
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ loading: true, error: '', rows: [], total: 0 });
  const [open, setOpen] = useState(null); // {rowId} or {rowId:null} for new
  const [tick, setTick] = useState(0);

  const colsOf = (sc) => (columns ? columns.map((id) => sc.byId[id]).filter(Boolean)
    : [sc.byId[sc.titleId]].filter(Boolean).concat(sc.controls.filter((c) => listable(c) && c.controlId !== sc.titleId && !(hide || []).includes(c.controlId) && (!only || only.includes(c.controlId))).slice(0, 5)));
  useEffect(() => { setSchema(null); getSchema(worksheetId).then(setSchema).catch((e) => setData({ loading: false, error: e.message, rows: [], total: 0 })); }, [worksheetId]);
  useEffect(() => {
    if (!schema) return;
    let live = true;
    const t = setTimeout(async () => {
      setData((d) => ({ ...d, loading: true, error: '' }));
      try {
        const r = await listRows({ worksheetId, viewId: schema.viewId, keyWords: q, pageIndex: page, pageSize: PAGE, filterControls: filterControls || [] });
        // The worksheet view may not include every column we show (and reports checkboxes as 0):
        // read those rows in full so the table is right.
        const cs = colsOf(schema);
        const partial = r.rows.length && cs.some((c) => c.type === T.CHECK || r.rows.every((x) => x[c.controlId] === undefined));
        const rows = partial ? await fullRows(worksheetId, r.rows) : r.rows;
        if (live) setData({ loading: false, error: '', rows, total: r.total });
      } catch (e) { if (live) setData({ loading: false, error: e.message, rows: [], total: 0 }); }
    }, q ? 300 : 0);
    return () => { live = false; clearTimeout(t); };
  }, [schema, q, page, tick, reloadKey, JSON.stringify(filterControls || [])]);
  useEffect(() => { setPage(1); }, [q]);

  const reload = () => setTick((t) => t + 1);
  const cols = schema ? colsOf(schema) : [];
  const pages = Math.max(1, Math.ceil(data.total / PAGE));
  const numeric = (c) => [T.NUMBER, T.CURRENCY, T.FORMULA, T.ROLLUP].includes(c.type);

  return (
    <div className={embedded ? '' : 'h-full flex flex-col min-h-0'}>
      <div className={(embedded ? 'px-0 pt-1 pb-2' : 'px-5 pt-4 pb-3') + ' flex items-center gap-3 flex-wrap'}>
        <div className="mr-auto min-w-0">
          <div className={(embedded ? 'text-sm' : 'text-lg') + ' font-semibold truncate'}>{title || (schema && schema.name) || ''}</div>
          {subtitle && <div className="text-xs text-slate-500">{subtitle}</div>}
        </div>
        {extraHeader}
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" className="border rounded-lg px-3 py-1.5 text-sm w-56 bg-white" />
        <Btn onClick={reload} title="Reload">⟳</Btn>
        {!readOnly && canCreate && schema && schema.allowAdd && <Btn kind="primary" onClick={() => setOpen({ rowId: null })}>+ New</Btn>}
      </div>
      <div className={embedded ? '' : 'flex-1 overflow-auto min-h-0 px-5 pb-4'}>
        {data.error ? <ErrorBox error={data.error} onRetry={reload} /> : !schema || (data.loading && !data.rows.length) ? <Spinner /> : (
          <div className="bg-white border rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wide">
                <tr>{cols.map((c) => <th key={c.controlId} className={'px-3 py-2 font-semibold whitespace-nowrap ' + (numeric(c) ? 'text-right' : 'text-left')}>{c.controlName}</th>)}
                  {rowActions && <th className="px-3 py-2"></th>}</tr>
              </thead>
              <tbody className={data.loading ? 'opacity-50' : ''}>
                {data.rows.length === 0 && <tr><td colSpan={cols.length + 1} className="px-3 py-10 text-center text-slate-400">{q ? 'Nothing matches.' : 'No records yet.'}</td></tr>}
                {data.rows.map((r) => (
                  <tr key={r.rowid} onClick={() => setOpen({ rowId: r.rowid })} className="border-t hover:bg-slate-50 cursor-pointer">
                    {cols.map((c, i) => (
                      <td key={c.controlId} className={'px-3 py-2 max-w-[280px] truncate ' + (numeric(c) ? 'text-right font-mono' : '') + (i === 0 ? ' font-medium' : ' text-slate-600')}>
                        {displayText(c, r[c.controlId]) || <span className="text-slate-300">—</span>}</td>))}
                    {rowActions && <td className="px-3 py-1.5 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>{rowActions(r, reload)}</td>}
                  </tr>))}
              </tbody>
            </table>
          </div>)}
        {pages > 1 && (
          <div className="flex items-center justify-end gap-2 pt-3 text-sm text-slate-500">
            <span>{data.total} records</span>
            <Btn disabled={page <= 1} onClick={() => setPage(page - 1)}>‹</Btn><span>{page} / {pages}</span><Btn disabled={page >= pages} onClick={() => setPage(page + 1)}>›</Btn>
          </div>)}
      </div>
      {open && <RecordForm worksheetId={worksheetId} rowId={open.rowId} readOnly={readOnly} hide={hide} lock={lock} only={only} defaults={defaults} extra={formExtra} onClose={() => setOpen(null)}
        onSaved={(id) => { setOpen(open.rowId ? null : { rowId: id }); reload(); }} onDeleted={() => { setOpen(null); reload(); }} />}
    </div>);
}
