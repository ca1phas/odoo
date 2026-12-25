// Customers: POS view of Contacts (shared with CRM/Sales), with purchase history.
import React, { useEffect, useState } from 'react';
import { getSchema, listRows, relEq } from '../hap';
import { rel, keysOf } from '../lib/fields';
import RecordList from '../ui/RecordList';
import { OrderDetail } from './Orders';
import { OF, OK, STATE, num, r2, money } from './orderShared';
import { WS } from './ids';

export const CONTACTS = '6aa8a3b34a22ad87b728c4fe';
const C = {
  name: '6aa8a3b34a22ad87b728c4ff', email: '6aa8a452f363582dd37a50d9', phone: '6aa8a452f363582dd37a50da', company: '6aa8a452f363582dd37a50db',
  job: '6aa8a452f363582dd37a50dd', taxId: '6aa8a452f363582dd37a50df', street: '6aa8a452f363582dd37a50e2', street2: '6aa8a452f363582dd37a50e3',
  city: '6aa8a452f363582dd37a50e4', zip: '6aa8a452f363582dd37a50e6', notes: '6aa8a452f363582dd37a50f0', active: '6aa8a452f363582dd37a50f1',
  pricelist: '6abd23f80e590eb436fdd8de', tags: '6ab2a0927d58b0f4498fcd5e',
};

export default function Customers() {
  return (
    <RecordList worksheetId={CONTACTS} title="Customers" subtitle="Shared with CRM and Sales. Only the fields the shop needs are shown."
      columns={[C.name, C.phone, C.email, C.city, C.pricelist]}
      only={[C.name, C.phone, C.email, C.company, C.job, C.street, C.street2, C.city, C.zip, C.taxId, C.pricelist, C.tags, C.notes, C.active]}
      formExtra={(id) => <History partnerId={id} />} />);
}

function History({ partnerId }) {
  const [rows, setRows] = useState(null);
  const [open, setOpen] = useState(null);
  useEffect(() => {
    (async () => {
      try {
        const s = await getSchema(WS.orders);
        const r = await listRows({ worksheetId: WS.orders, viewId: s.viewId, filterControls: [relEq(OF.partner, partnerId)], pageSize: 200, sortId: OF.date, isAsc: false });
        setRows(r.rows);
      } catch (e) { setRows([]); }
    })();
  }, [partnerId]);
  if (rows === null) return <div className="text-sm text-slate-400 border-t pt-3">Loading purchase history…</div>;
  const valid = rows.filter((o) => keysOf(o[OF.state])[0] !== OK.cancelled);
  const spent = r2(valid.reduce((a, o) => a + num(o[OF.total]), 0));
  const sales = valid.filter((o) => num(o[OF.total]) > 0 && !rel(o[OF.refundOf]).length);
  return (
    <div className="border-t pt-3 text-sm">
      <div className="flex gap-3 mb-2">
        {[['Orders', sales.length], ['Net spent', money(spent)], ['Last visit', sales[0] ? String(sales[0][OF.date]).slice(0, 10) : '—']].map(([k, v]) => (
          <div key={k} className="bg-slate-50 rounded-lg px-3 py-2"><div className="text-xs text-slate-500">{k}</div><div className="font-semibold font-mono">{v}</div></div>))}
      </div>
      {rows.length === 0 ? <div className="text-slate-400">No POS orders yet.</div> : (
        <table className="w-full"><tbody>
          {rows.slice(0, 15).map((o) => (
            <tr key={o.rowid} onClick={() => setOpen(o.rowid)} className="border-b hover:bg-slate-50 cursor-pointer">
              <td className="py-1 font-medium">{o[OF.name]}</td><td className="py-1 text-slate-500">{String(o[OF.date] || '').slice(0, 16)}</td>
              <td className="py-1"><span className={'text-xs px-2 rounded-full ' + ((STATE[keysOf(o[OF.state])[0]] || {}).cls || '')}>{(STATE[keysOf(o[OF.state])[0]] || {}).label}</span></td>
              <td className="py-1 text-right font-mono">{money(o[OF.total])}</td></tr>))}
        </tbody></table>)}
      {open && <OrderDetail rowId={open} onClose={() => setOpen(null)} onOpen={setOpen} />}
    </div>);
}
