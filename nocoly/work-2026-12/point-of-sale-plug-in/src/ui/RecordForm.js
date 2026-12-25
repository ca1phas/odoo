// Generic in-view record form built from the worksheet's own field definitions.
import React, { useEffect, useState } from 'react';
import { getSchema, getRow, addRow, updateRow, deleteRows, relationRows, setRelation } from '../hap';
import { T, canShow, isVisible, isEditable, isHeading, isMultiRelation, showOnCreate, options, displayText, toEdit,
  toWrite, validate, sameEdit, isEmptyEdit } from '../lib/fields';
import { newValues, valueNow, offered, rulesNow } from '../lib/form';
import { Modal, Btn, Spinner, ErrorBox, useUI } from './kit';
import RelationPicker from './RelationPicker';

const SPAN = { 3: 'sm:col-span-3', 4: 'sm:col-span-4', 6: 'sm:col-span-6', 8: 'sm:col-span-8', 9: 'sm:col-span-9', 12: 'sm:col-span-12' };

export default function RecordForm({ worksheetId, rowId, readOnly, title, defaults, hide = [], lock = [], only, extra, onClose, onSaved, onDeleted, canDelete = true }) {
  const { toast, confirm } = useUI();
  const isNew = !rowId;
  const [schema, setSchema] = useState(null);
  const [orig, setOrig] = useState({});
  const [edit, setEdit] = useState({});
  const [meta, setMeta] = useState({ allowEdit: true, allowDelete: true });
  const [load, setLoad] = useState({ loading: true, error: '' });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState('');
  const [picker, setPicker] = useState(null);
  const [missed, setMissed] = useState([]);

  async function init() {
    setLoad({ loading: true, error: '' });
    try {
      const s = await getSchema(worksheetId);
      setSchema(s);
      const e = {};
      if (isNew) {
        const start = await newValues(s);
        Object.assign(e, start.values, defaults || {});
        setMissed(start.missed); setOrig(e); setEdit(e); setMeta({ allowEdit: true, allowDelete: false });
      } else {
        const r = await getRow(worksheetId, rowId);
        const raw = r.row;
        s.controls.forEach((c) => { e[c.controlId] = toEdit(c, raw[c.controlId]); });
        // Multi-record relations come back as a count; read the linked rows.
        await Promise.all(s.controls.filter((c) => isMultiRelation(c) && isVisible(c) && !hide.includes(c.controlId)).map(async (c) => {
          try {
            const [rows, ts] = await Promise.all([relationRows(worksheetId, c.controlId, rowId), getSchema(c.dataSource)]);
            e[c.controlId] = rows.map((x) => ({ sid: x.rowid, name: (ts.titleId && x[ts.titleId]) || '(untitled)' }));
          } catch (err) { e[c.controlId] = null; }
        }));
        setOrig({ ...e, __raw: raw }); setEdit(e); setMeta({ allowEdit: r.allowEdit, allowDelete: r.allowDelete });
      }
      setLoad({ loading: false, error: '' });
    } catch (err) { setLoad({ loading: false, error: err.message || String(err) }); }
  }
  useEffect(() => { init(); }, [worksheetId, rowId]);

  const ro = readOnly || !meta.allowEdit;
  // Fields the view treats as system-managed (set by workflows) are shown but never edited.
  const typed = (c) => isEditable(c) && !lock.includes(c.controlId);
  const valueOf = schema && valueNow(schema, edit, orig.__raw || {});
  const rules = schema ? rulesNow(schema, valueOf) : { say: {}, missed: [] }, ruled = (c) => rules.say[c.controlId] || {};
  const canEdit = (c) => typed(c) && !ruled(c).lock, must = (c) => c.required || !!ruled(c).must;
  const isShown = (c) => (ruled(c).show ? canShow(c) : isVisible(c)) && !ruled(c).hide && !(rules.say[c.sectionId] || {}).hide;
  // a field that must be filled in and starts empty is asked for even where the page leaves it out
  const inWindow = (c) => !only || only.includes(c.controlId) || (isHeading(c) && !only.length) || (isNew && must(c) && isEmptyEdit(c, orig[c.controlId]));
  const shown = schema ? schema.controls.filter((c) => isShown(c) && !hide.includes(c.controlId) && inWindow(c) && (!isNew || (showOnCreate(c) && (typed(c) || isHeading(c))))) : [];
  // Drop headings with nothing under them.
  const items = shown.filter((c, i) => !isHeading(c) || (shown[i + 1] && !isHeading(shown[i + 1])));
  const dirty = schema ? schema.controls.filter((c) => (isNew || canEdit(c)) && edit[c.controlId] !== null && !sameEdit(edit[c.controlId], isNew ? undefined : orig[c.controlId])
    && !(isNew && (edit[c.controlId] === '' || (Array.isArray(edit[c.controlId]) && !edit[c.controlId].length)))) : [];
  const set = (id, v) => { setEdit((e) => ({ ...e, [id]: v })); setErrors((x) => ({ ...x, [id]: '' })); };

  async function save() {
    const errs = {};
    items.forEach((c) => { if (canEdit(c) && !ro) { const m = validate({ ...c, required: must(c) }, edit[c.controlId]) || ruled(c).error; if (m) errs[c.controlId] = m; } });
    const elsewhere = Object.keys(rules.say).find((id) => rules.say[id].error && !items.some((c) => c.controlId === id));
    setErrors(errs);
    if (elsewhere || Object.keys(errs).length) { toast(elsewhere ? rules.say[elsewhere].error : 'Check the highlighted fields', 'error'); return; }
    if (!isNew && !dirty.length) { onClose(); return; }
    setBusy('Saving…');
    try {
      let id = rowId;
      if (isNew) {
        const row = await addRow(worksheetId, dirty.map((c) => toWrite(c, edit[c.controlId])));
        id = row.rowid;
      } else {
        const single = dirty.filter((c) => !isMultiRelation(c));
        if (single.length) await updateRow(worksheetId, rowId, single.map((c) => toWrite(c, edit[c.controlId])));
        for (const c of dirty.filter(isMultiRelation)) {
          const before = (orig[c.controlId] || []).map((x) => x.sid), after = (edit[c.controlId] || []).map((x) => x.sid);
          await setRelation(worksheetId, rowId, c.controlId, after.filter((x) => !before.includes(x)), true);
          await setRelation(worksheetId, rowId, c.controlId, before.filter((x) => !after.includes(x)), false);
        }
      }
      toast(isNew ? 'Created' : 'Saved', 'success');
      onSaved && onSaved(id);
    } catch (err) { toast(err.message || String(err), 'error'); }
    finally { setBusy(''); }
  }
  async function remove() {
    const name = (schema.titleId && orig.__raw && orig.__raw[schema.titleId]) || 'this record';
    if (!(await confirm({ title: 'Delete record', message: 'Delete "' + name + '"? It moves to the worksheet recycle bin.', okText: 'Delete', danger: true }))) return;
    setBusy('Deleting…');
    try { await deleteRows(worksheetId, [rowId]); toast('Deleted', 'success'); onDeleted && onDeleted(rowId); }
    catch (err) { toast(err.message || String(err), 'error'); }
    finally { setBusy(''); }
  }

  const heading = title || (schema ? (isNew ? 'New ' : '') + ((!isNew && schema.titleId && orig.__raw && orig.__raw[schema.titleId]) || schema.name) : 'Record');
  return (
    <Modal title={heading} onClose={busy ? null : onClose} width="max-w-3xl"
      footer={load.loading || load.error ? null : <>
        {!isNew && canDelete && meta.allowDelete && !readOnly && <Btn kind="ghost" className="mr-auto text-rose-600" onClick={remove} disabled={!!busy}>Delete</Btn>}
        <Btn onClick={onClose} disabled={!!busy}>{ro ? 'Close' : 'Cancel'}</Btn>
        {!ro && <Btn kind="primary" onClick={save} disabled={!!busy}>{busy || (isNew ? 'Create' : 'Save')}</Btn>}
      </>}>
      {load.error ? <ErrorBox error={load.error} onRetry={init} /> : load.loading ? <Spinner /> : (
        <div className="p-4 grid grid-cols-1 sm:grid-cols-12 gap-x-4 gap-y-3">
          {ro && !readOnly && <div className="sm:col-span-12 text-xs text-amber-700 bg-amber-50 rounded px-3 py-2">You can view this record but not edit it.</div>}
          {!ro && missed.concat(rules.missed).length > 0 && <div className="sm:col-span-12 text-xs text-amber-700 bg-amber-50 rounded px-3 py-2">This window does not know {missed.concat(rules.missed).join(', ')}. Use the worksheet's own form where it matters.</div>}
          {items.map((c) => isHeading(c)
            ? <div key={c.controlId} className="sm:col-span-12 pt-2 text-xs font-semibold uppercase tracking-wide text-slate-500 border-b pb-1">{c.controlName}</div>
            : (
              <div key={c.controlId} className={SPAN[c.size] || 'sm:col-span-6'}>
                <label className="block text-xs font-medium text-slate-600 mb-1">{c.controlName}{must(c) && !ro && canEdit(c) ? <span className="text-rose-500"> *</span> : ''}</label>
                <Field c={c} value={edit[c.controlId]} raw={orig.__raw ? orig.__raw[c.controlId] : undefined} ro={ro || !canEdit(c)} onChange={(v) => set(c.controlId, v)} onPick={() => setPicker(c)} />
                {errors[c.controlId] && <div className="text-xs text-rose-600 mt-0.5">{errors[c.controlId]}</div>}
                {c.desc && !ro && <div className="text-[11px] text-slate-400 mt-0.5">{c.desc}</div>}
              </div>))}
        </div>)}
      {extra && !isNew && !load.loading && !load.error && <div className="px-4 pb-4">{extra(rowId, orig.__raw || {})}</div>}
      {picker && <RelationPicker control={picker} from={worksheetId} filter={offered(picker, valueOf, (id) => (Array.isArray(edit[id]) ? edit[id].map((x) => x.name).join(', ') : valueOf(id)), rowId)} multiple={isMultiRelation(picker)} selected={edit[picker.controlId] || []} onClose={() => setPicker(null)}
        onDone={(list) => { set(picker.controlId, list); setPicker(null); }} />}
    </Modal>);
}

const inp = 'w-full border border-slate-300 rounded-lg px-3 py-1.5 text-sm bg-white focus:outline-none focus:border-[#714B67]';

function Field({ c, value, raw, ro, onChange, onPick }) {
  if (ro) {
    if (c.type === T.RICH) return <div className="text-sm min-h-[30px] py-1 prose-sm" dangerouslySetInnerHTML={{ __html: raw || '' }} />;
    const text = c.type === T.RELATION && Array.isArray(value) ? value.map((x) => x.name).join(', ') : displayText(c, raw !== undefined ? raw : value);
    return <div className="text-sm min-h-[30px] py-1.5 px-0.5 text-slate-800 break-words">{text || <span className="text-slate-300">—</span>}</div>;
  }
  switch (c.type) {
    case T.SINGLE: case T.DROPDOWN: {
      const os = options(c); const cur = (value || [])[0] || '';
      if (os.length <= 4 && c.type === T.SINGLE) return (
        <div className="flex flex-wrap gap-1.5">{os.map((o) => (
          <button key={o.key} type="button" onClick={() => onChange(cur === o.key ? [] : [o.key])}
            className={'px-3 py-1 rounded-full border text-sm ' + (cur === o.key ? 'bg-[#714B67] text-white border-[#714B67]' : 'bg-white border-slate-300')}>{o.value}</button>))}</div>);
      return (
        <select value={cur} onChange={(e) => onChange(e.target.value ? [e.target.value] : [])} className={inp}>
          <option value="">—</option>{os.map((o) => <option key={o.key} value={o.key}>{o.value}</option>)}
        </select>);
    }
    case T.MULTI: {
      const cur = value || [];
      return (
        <div className="flex flex-wrap gap-1.5">{options(c).map((o) => { const on = cur.includes(o.key); return (
          <button key={o.key} type="button" onClick={() => onChange(on ? cur.filter((k) => k !== o.key) : cur.concat([o.key]))}
            className={'px-3 py-1 rounded-full border text-sm ' + (on ? 'bg-[#714B67] text-white border-[#714B67]' : 'bg-white border-slate-300')}>{o.value}</button>); })}</div>);
    }
    case T.CHECK: return (
      <button type="button" onClick={() => onChange(!value)} className="flex items-center gap-2 py-1">
        <span className={'w-10 h-6 rounded-full relative transition ' + (value ? 'bg-[#714B67]' : 'bg-slate-300')}><span className={'absolute top-0.5 w-5 h-5 rounded-full bg-white transition ' + (value ? 'left-[18px]' : 'left-0.5')}></span></span>
        <span className="text-sm text-slate-600">{value ? 'Yes' : 'No'}</span>
      </button>);
    case T.RELATION: {
      if (value === null) return <div className="text-sm text-slate-400 py-1.5">Could not load the linked records.</div>;
      const list = value || [];
      return (
        <div className="flex flex-wrap gap-1.5 items-center min-h-[34px]">
          {list.map((x) => (
            <span key={x.sid} className="inline-flex items-center gap-1 bg-slate-100 rounded-full pl-3 pr-1 py-0.5 text-sm">
              {x.name || '(untitled)'}<button type="button" onClick={() => onChange(list.filter((y) => y.sid !== x.sid))} className="w-5 h-5 rounded-full hover:bg-slate-300 text-slate-500">×</button>
            </span>))}
          <button type="button" onClick={onPick} className="px-3 py-1 rounded-full border border-dashed border-slate-400 text-sm text-slate-600 hover:bg-slate-50">
            {list.length && !isMultiRelation(c) ? 'Change' : '+ Choose'}</button>
        </div>);
    }
    case T.DATE: return <input type="date" value={value || ''} onChange={(e) => onChange(e.target.value)} className={inp} />;
    case T.DATETIME: return <input type="datetime-local" value={value || ''} onChange={(e) => onChange(e.target.value)} className={inp} />;
    case T.TIME: return <input type="time" value={value || ''} onChange={(e) => onChange(e.target.value)} className={inp} />;
    case T.NUMBER: case T.CURRENCY: return <input inputMode="decimal" value={value || ''} onChange={(e) => onChange(e.target.value.replace(/[^\d.\-]/g, ''))} className={inp + ' font-mono'} />;
    case T.RATING: {
      const max = (c.advancedSetting && Number(c.advancedSetting.max)) || 5;
      return <select value={value || ''} onChange={(e) => onChange(e.target.value)} className={inp}><option value="">—</option>{Array.from({ length: max }, (_, i) => <option key={i + 1} value={i + 1}>{i + 1}</option>)}</select>;
    }
    case T.RICH: return <textarea value={value || ''} onChange={(e) => onChange(e.target.value)} rows={4} className={inp} />;
    default:
      if (c.type === T.TEXT && c.enumDefault === 1) return <textarea value={value || ''} onChange={(e) => onChange(e.target.value)} rows={3} className={inp} />;
      return <input type={c.type === T.EMAIL ? 'email' : c.type === T.PHONE || c.type === T.LANDLINE ? 'tel' : 'text'} value={value || ''} onChange={(e) => onChange(e.target.value)} className={inp} />;
  }
}
