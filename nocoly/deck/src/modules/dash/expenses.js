// The strip above My Expenses: to submit, waiting approval, waiting reimbursement, each with the amount of my own expenses.
import React from 'react';
import { Bone } from '../../ui/kit.js';
import { Stripped, filtered } from './strip.js';
import { searchAll, sumOf, useLoad } from '../../hap/rows.js';
import { field, getSchema } from '../../hap/schema.js';
import { money } from '../../hap/format.js';

const LIST = 'expenses.mineList'; const STEPS = ['To Submit', 'Waiting Approval', 'Waiting Reimbursement'];
const CSS = `.dk-strip:has(>.dk-flow){padding:0}.dk-flow{display:flex;min-width:560px}.dk-flow button{flex:1;position:relative;border:0;background:none;padding:14px 26px;text-align:center;cursor:pointer;font-size:14px;color:var(--text)}.dk-flow button b{display:block;font-size:22px;font-weight:500;color:var(--brand);line-height:1.35}
.dk-flow button+button::before{content:"";position:absolute;left:-13px;top:50%;width:26px;height:26px;margin-top:-13px;border-top:1px solid var(--g400);border-right:1px solid var(--g400);transform:rotate(45deg)}.dk-flow button:hover span{text-decoration:underline}.dk-flow .dk-bone{margin:0 auto}@media (max-width:767px){.dk-flow{min-width:0}.dk-flow button{padding:10px 14px;font-size:12px}.dk-flow button b{font-size:16px}}`;
export default function MyExpenses() {
  const got = useLoad(async () => { const s = await getSchema('Expenses'); const c = field(s, 'Total'); return Promise.all(STEPS.map(async (l) => { const { rows } = await searchAll({ ...filtered(LIST, ['My Expenses', l]), fields: ['Total'] }); return { n: rows.length, sum: sumOf(c, rows) }; })); }, ['expense-strip']);
  return (
    <Stripped list="mineList">{(show) => <div className="dk-flow"><style>{CSS}</style>{STEPS.map((l, i) => <button type="button" key={l} title={got.data ? `${got.data[i].n} expense${got.data[i].n === 1 ? '' : 's'} of mine` : undefined} onClick={() => show(['My Expenses', l])}><b>{got.data ? money(got.data[i].sum) : got.error ? '–' : <Bone w="90px" h={22} />}</b><span>{l}</span></button>)}</div>}</Stripped>);
}
