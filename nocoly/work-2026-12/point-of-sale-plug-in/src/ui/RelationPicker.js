// In-view picker for a relation field: searches the linked worksheet.
import React, { useEffect, useState } from 'react';
import { getSchema, listRows } from '../hap';
import { displayText, listable } from '../lib/fields';
import { Modal, Btn, Spinner, ErrorBox } from './kit';

// `from` and `filter`: the worksheet the field is on and what the field offers there (form.js). null: nothing yet.
export default function RelationPicker({ control, from, filter, multiple, selected = [], onDone, onClose }) {
  const [schema, setSchema] = useState(null);
  const [q, setQ] = useState('');
  const [state, setState] = useState({ loading: true, error: '', rows: [] });
  const [picked, setPicked] = useState(selected);

  useEffect(() => { getSchema(control.dataSource).then(setSchema).catch((e) => setState({ loading: false, error: e.message, rows: [] })); }, [control.dataSource]);
  async function search(text) {
    if (!schema) return;
    setState((s) => ({ ...s, loading: true, error: '' }));
    try {
      const r = filter === null ? { rows: [] } : await listRows({ worksheetId: schema.id, viewId: from ? control.viewId : schema.viewId, keyWords: text, pageSize: 50, filterControls: filter, field: from && { worksheetId: from, controlId: control.controlId } });
      setState({ loading: false, error: '', rows: r.rows });
    }
    catch (e) { setState({ loading: false, error: e.message, rows: [] }); }
  }
  useEffect(() => { search(''); }, [schema]);
  useEffect(() => { const t = setTimeout(() => search(q), 300); return () => clearTimeout(t); }, [q]);

  const titleOf = (r) => (schema && schema.titleId && r[schema.titleId]) || '(untitled)';
  const sub = schema ? schema.controls.filter((c) => listable(c) && c.controlId !== schema.titleId).slice(0, 2) : [];
  const toggle = (r) => {
    const item = { sid: r.rowid, name: titleOf(r), row: r };
    if (!multiple) { onDone([item]); return; }
    setPicked((p) => (p.some((x) => x.sid === r.rowid) ? p.filter((x) => x.sid !== r.rowid) : p.concat([item])));
  };

  return (
    <Modal title={'Choose ' + control.controlName} onClose={onClose} width="max-w-lg" z="z-[60]"
      footer={multiple ? <><span className="mr-auto text-sm text-slate-500 self-center">{picked.length} selected</span><Btn onClick={onClose}>Cancel</Btn><Btn kind="primary" onClick={() => onDone(picked)}>Done</Btn></> : null}>
      <div className="p-3 border-b sticky top-0 bg-white">
        <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder={'Search ' + ((schema && schema.name) || '')} className="w-full border rounded-lg px-3 py-2 text-sm" />
      </div>
      {state.error ? <ErrorBox error={state.error} onRetry={() => search(q)} /> : state.loading && !state.rows.length ? <Spinner /> : (
        <div>
          {state.rows.length === 0 && <div className="p-6 text-center text-sm text-slate-400">Nothing found.</div>}
          {state.rows.map((r) => {
            const on = picked.some((x) => x.sid === r.rowid);
            return (
              <div key={r.rowid} onClick={() => toggle(r)} className={'px-4 py-2.5 border-b cursor-pointer hover:bg-slate-50 flex items-center gap-3 ' + (on ? 'bg-[#714B67]/10' : '')}>
                {multiple && <input type="checkbox" readOnly checked={on} />}
                <div className="min-w-0">
                  <div className="text-sm font-medium truncate">{titleOf(r)}</div>
                  {sub.length > 0 && <div className="text-xs text-slate-500 truncate">{sub.map((c) => displayText(c, r[c.controlId])).filter(Boolean).join(' · ')}</div>}
                </div>
              </div>);
          })}
        </div>)}
    </Modal>);
}
