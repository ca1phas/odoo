// Pricing: pricelists with their rules, every rule, and a price checker that uses the
// same rule order as the register (variant > product > category chain > all).
import React, { useState } from 'react';
import { getSchema, listRows, getRow, relEq, fullRows } from '../hap';
import { rel, keysOf, stamp } from '../lib/fields';
import RecordList from '../ui/RecordList';
import RelationPicker from '../ui/RelationPicker';
import Tabs from '../ui/Tabs';
import { Btn } from '../ui/kit';
import { VARIANTS } from './Catalog';
import { CONTACTS } from './Customers';

export const PRICELISTS = '6abd1f7791143e1169ec64d0';
export const RULES = '6abd1f790e590eb436fdd8af';
const R = {
  compute: '6abd21b591143e1169ec64db', fixed: '6abd21b591143e1169ec64dc', disc: '6abd21b591143e1169ec64dd', markup: '6abd21b591143e1169ec64de',
  base: '6abd21b591143e1169ec64df', round: '6abd21b591143e1169ec64e0', extra: '6abd21b591143e1169ec64e1', minQty: '6abd21b591143e1169ec64e4',
  start: '6abd21b591143e1169ec64e5', end: '6abd21b591143e1169ec64e6', no: '6abd21b591143e1169ec64e7', categ: '6abd21b90e590eb436fdd8b9',
  tmpl: '6abd21b90e590eb436fdd8bb', variant: '6abd21b90e590eb436fdd8bd', basePl: '6abd21b90e590eb436fdd8bf', pricelist: '6abd220d5e337edf2bf15940',
};
const PL = { name: '6abd1f7791143e1169ec64d1', seq: '6abd210b5e337edf2bf15931', active: '6abd210b5e337edf2bf15932', status: '6abfae235e337edf2bf19c48', reason: '6abfae235e337edf2bf19c49' };
const K = { fixed: 'ddd0ab60-6b1e-4546-ba03-fc5842f68b7d', surcharge: '40d29df9-471d-447e-bc9b-720a58438316', baseCost: '728a7720-b1c1-494f-a4c7-54fc0c4e6d0f', baseOther: '79ae8927-49f8-4a4f-9cc0-4dccd166fd71' };
const RULE_FIELDS = [R.pricelist, R.compute, R.fixed, R.disc, R.markup, R.base, R.basePl, R.round, R.extra, R.minQty, R.start, R.end, R.categ, R.tmpl, R.variant];

export default function Pricing() {
  return (
    <Tabs title="Pricing" subtitle="Pricelists are given to customers; the register applies them automatically" storageKey="pos-view-pricing-tab" tabs={[
      { key: 'pricelists', label: 'Pricelists', render: () => (
        <RecordList worksheetId={PRICELISTS} title="Pricelists" columns={[PL.name, PL.seq, PL.active, PL.status]} only={[PL.name, PL.seq, PL.active, PL.status, PL.reason]}
          formExtra={(id, raw) => (
            <div className="border-t pt-2">
              <RecordList embedded worksheetId={RULES} title="Rules of this pricelist" filterControls={[relEq(R.pricelist, id)]}
                columns={[R.no, R.compute, R.fixed, R.disc, R.markup, R.categ, R.tmpl, R.variant, R.minQty]} only={RULE_FIELDS}
                defaults={{ [R.pricelist]: [{ sid: id, name: raw[PL.name] || 'this pricelist' }] }} />
            </div>)} />) },
      { key: 'rules', label: 'All rules', render: () => (
        <RecordList worksheetId={RULES} title="Price rules" columns={[R.no, R.pricelist, R.compute, R.fixed, R.disc, R.categ, R.tmpl, R.variant, R.minQty]} only={RULE_FIELDS} />) },
      { key: 'checker', label: 'Price checker', render: () => <Checker /> },
    ]} />);
}

const num = (v) => { const n = parseFloat(v); return isNaN(n) ? 0 : n; };
const r2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
const money = (n) => 'RM ' + (Number(n) || 0).toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function Checker() {
  const [variant, setVariant] = useState(null);
  const [pricelist, setPricelist] = useState(null);
  const [customer, setCustomer] = useState(null);
  const [qty, setQty] = useState('1');
  const [picker, setPicker] = useState(null);
  const [res, setRes] = useState(null);
  const [busy, setBusy] = useState(false);

  async function pickCustomer(c) {
    setCustomer(c);
    try { const d = (await getRow(CONTACTS, c.sid)).row; const pl = rel(d['6abd23f80e590eb436fdd8de'])[0]; if (pl) setPricelist({ sid: pl.sid, name: pl.name }); } catch (e) {}
  }
  async function check() {
    setBusy(true); setRes(null);
    try {
      const v = (await getRow(VARIANTS, variant.sid)).row;
      const tmplId = (rel(v['6aa90c7d4a22ad87b728e9f0'])[0] || {}).sid;
      const t = tmplId ? (await getRow('6aa8ea0c4a22ad87b728cf0b', tmplId)).row : {};
      const p = { id: variant.sid, tmplId, price: num(t['6aa8ea161204328eb1af1018']), cost: num(v['6aa90c69f363582dd37a6229']) || num(t['6aa8ea161204328eb1af1019']), categId: (rel(t['6aaa612ee43d174ab374a1e5'])[0] || {}).sid || '' };
      const chain = []; let c = p.categId, n = 0;
      while (c && n++ < 20) { chain.push(c); try { c = (rel((await getRow('6aaa60e17d58b0f44930f052', c)).row['6aaa62f67d58b0f44930f094'])[0] || {}).sid || ''; } catch (e) { c = ''; } }
      const s = await getSchema(RULES);
      const rulesOf = {};
      const load = async (pl) => { if (!rulesOf[pl]) rulesOf[pl] = await fullRows(RULES, (await listRows({ worksheetId: RULES, viewId: s.viewId, filterControls: [relEq(R.pricelist, pl)], pageSize: 500 })).rows); return rulesOf[pl]; };
      const q = num(qty) || 1, today = stamp(new Date()).slice(0, 10), steps = [];
      async function price(pl, depth) {
        if (!pl || depth > 5) return null;
        const rs = (await load(pl)).filter((r) => Math.abs(q) >= num(r[R.minQty]) && (!r[R.start] || String(r[R.start]).slice(0, 10) <= today) && (!r[R.end] || String(r[R.end]).slice(0, 10) >= today));
        const sid = (r, f) => (rel(r[f])[0] || {}).sid || '';
        const cands = rs.filter((r) => (sid(r, R.variant) ? sid(r, R.variant) === p.id : sid(r, R.tmpl) ? sid(r, R.tmpl) === p.tmplId : sid(r, R.categ) ? chain.includes(sid(r, R.categ)) : true));
        if (!cands.length) { steps.push('No rule matches on this pricelist'); return null; }
        const rank = (r) => (sid(r, R.variant) ? 0 : sid(r, R.tmpl) ? 1 : sid(r, R.categ) ? 2 + chain.indexOf(sid(r, R.categ)) / 100 : 3);
        cands.sort((a, b) => rank(a) - rank(b) || num(b[R.minQty]) - num(a[R.minQty]));
        const r = cands[0], comp = keysOf(r[R.compute])[0], base = keysOf(r[R.base])[0];
        const scope = sid(r, R.variant) ? 'this variant' : sid(r, R.tmpl) ? 'this product' : sid(r, R.categ) ? 'category ' + (rel(r[R.categ])[0] || {}).name : 'all products';
        steps.push('Rule ' + (r[R.no] || '') + ' for ' + scope + (num(r[R.minQty]) ? ' (min qty ' + num(r[R.minQty]) + ')' : ''));
        if (comp === K.fixed) return num(r[R.fixed]);
        let b = base === K.baseCost ? p.cost : p.price;
        if (base === K.baseOther && sid(r, R.basePl)) { const o = await price(sid(r, R.basePl), depth + 1); b = o === null ? p.price : o; }
        let out = comp === K.surcharge ? b * (1 + num(r[R.markup]) / 100) : b * (1 - num(r[R.disc]) / 100);
        if (num(r[R.round])) out = Math.round(out / num(r[R.round])) * num(r[R.round]);
        return r2(out + num(r[R.extra]));
      }
      const v2 = pricelist ? await price(pricelist.sid, 0) : null;
      setRes({ list: p.price, price: v2 === null ? p.price : v2, steps: pricelist ? steps : ['No pricelist: sales price applies'] });
    } catch (e) { setRes({ error: e.message || String(e) }); } finally { setBusy(false); }
  }
  const field = (label, val, onPick, onClear) => (
    <div><div className="text-xs text-slate-600 mb-1">{label}</div>
      <div className="flex gap-2 items-center"><button onClick={onPick} className="flex-1 text-left border rounded-lg px-3 py-1.5 text-sm bg-white hover:bg-slate-50 truncate">{val ? val.name : <span className="text-slate-400">Choose…</span>}</button>
        {val && onClear && <button onClick={onClear} className="text-slate-400">✕</button>}</div></div>);
  return (
    <div className="p-5 max-w-xl flex flex-col gap-3">
      {field('Product variant', variant, () => setPicker({ controlName: 'product', dataSource: VARIANTS, set: setVariant }))}
      {field('Customer (uses their pricelist)', customer, () => setPicker({ controlName: 'customer', dataSource: CONTACTS, set: pickCustomer }), () => setCustomer(null))}
      {field('Pricelist', pricelist, () => setPicker({ controlName: 'pricelist', dataSource: PRICELISTS, set: setPricelist }), () => setPricelist(null))}
      <label><div className="text-xs text-slate-600 mb-1">Quantity</div><input value={qty} onChange={(e) => setQty(e.target.value.replace(/[^\d.]/g, ''))} className="w-32 border rounded-lg px-3 py-1.5 text-sm font-mono" /></label>
      <div><Btn kind="primary" disabled={!variant || busy} onClick={check}>{busy ? 'Checking…' : 'Check price'}</Btn></div>
      {res && (res.error ? <div className="text-rose-600 text-sm">{res.error}</div> : (
        <div className="bg-white border rounded-xl p-4">
          <div className="flex items-baseline gap-3"><div className="text-3xl font-bold font-mono">{money(res.price)}</div>
            {res.price !== res.list && <div className="text-slate-400 line-through font-mono">{money(res.list)}</div>}<div className="text-xs text-slate-500">per unit, before tax</div></div>
          <ul className="mt-2 text-sm text-slate-600 list-disc pl-5">{res.steps.map((s, i) => <li key={i}>{s}</li>)}</ul>
        </div>))}
      {picker && <RelationPicker control={picker} onClose={() => setPicker(null)} onDone={(l) => { picker.set(l[0]); setPicker(null); setRes(null); }} />}
    </div>);
}
