// The counters above Requests for Quotation: all of them and mine, urgent ones with a star, days from request to order.
import React from 'react';
import Icon from '../../ui/Icon.js';
import { cx, useDeck } from '../../ui/kit.js';
import { Stripped, countOf, filtered } from './strip.js';
import { searchAll, useLoad } from '../../hap/rows.js';
import { getSchema, field } from '../../hap/schema.js';
import { matches } from '../../hap/filter.js';
import { addMonths, number, people, today } from '../../hap/format.js';
import { me } from '../../hap/api.js';

const RFQ = 'purchase.rfqList'; const PO = 'purchase.orders'; const WS = 'Purchase Orders';
const CARDS = [['New', RFQ, 'New', 'info'], ['RFQ Sent', RFQ, 'Sent', ''], ['Late RFQ', RFQ, 'Late', 'warning'], ['Not Acknowledged', PO, 'Not Acknowledged', 'info'], ['Late Receipt', PO, 'Late Receipts', 'danger']];
const mineOf = (ref) => (ref === PO ? 'My Orders' : 'My Purchases');
const days = (r, c) => (new Date(String(r[c.id]).replace(' ', 'T') + 'Z') - new Date(String(r.ctime).replace(' ', 'T') + 'Z')) / 864e5;

export default function Rfqs() {
  const { openAction } = useDeck();
  const got = useLoad(async () => {
    const [all, mine, s, urgent] = await Promise.all([Promise.all(CARDS.map((c) => countOf(c[1], [c[2]]))), Promise.all(CARDS.map((c) => countOf(c[1], [c[2], mineOf(c[1])]))), getSchema(WS), searchAll({ ws: WS, domain: [['Priority', '=', 'Urgent'], ['Status', '!=', 'Cancelled']], fields: ['Status', 'Order Deadline', 'Acknowledged', 'Receipt Status', 'Expected Arrival', 'Buyer'] })]);
    const stars = (labels) => CARDS.map((c) => urgent.rows.filter((r) => matches(s, r, filtered(c[1], [c[2], ...labels(c[1])]).domain, me.id)).length);
    return { all, mine, allStars: stars(() => []), myStars: stars((ref) => [mineOf(ref)]) };
  }, ['rfq-strip']);
  const pace = useLoad(async () => {
    const s = await getSchema(WS); const c = field(s, 'Confirmation Date'); const b = field(s, 'Buyer'); const { rows } = await searchAll({ ws: WS, domain: [['Status', '=', 'Purchase Order'], ['Confirmation Date', 'set'], ['Creation Time', '>=', addMonths(today(), -3)]], fields: ['Confirmation Date', 'Buyer'] });
    const mean = (l) => (l.length ? number(Math.max(0, l.reduce((a, r) => a + days(r, c), 0) / l.length), 2) : '0.00'); return { all: mean(rows), mine: mean(rows.filter((r) => people(r[b.id]).some((p) => p.id === me.id))) };
  }, ['rfq-pace'], { on: !!got.data, live: false });
  const card = (i, low, show) => {
    const [label, ref, filter, tone] = CARDS[i]; const n = got.data && (low ? got.data.mine : got.data.all)[i]; const star = got.data && (low ? got.data.myStars : got.data.allStars)[i];
    const go = () => (ref === RFQ ? show(low ? [filter, mineOf(ref)] : [filter]) : openAction(ref, { title: low ? `My ${filter}` : filter, domain: filtered(ref, low ? [filter, mineOf(ref)] : [filter]).domain }));
    const body = <>{n === null || n === undefined ? '–' : number(n, 0)}{star > 0 && <i><Icon name="starOn" size={14} /> {star}</i>}</>;
    return <button key={label} type="button" className={cx('dk-kpi', low ? 'low' : 'top', n > 0 && tone)} title={`${low ? 'My' : 'All'} ${label}`} onClick={go}>{low ? <span>{body}</span> : <><b>{body}</b><span>{label}</span></>}</button>;
  };
  return (
    <Stripped list="rfqList">{(show) => (
      <div className="dk-rfq"><style>{'.dk-rfq{display:grid;grid-template-columns:28px repeat(3,minmax(104px,1fr)) 14px repeat(2,minmax(124px,1fr)) minmax(20px,.9fr) minmax(112px,.8fr);gap:4px;align-items:center;min-width:820px}.dk-rfq>em{font-style:normal;color:var(--muted)}'}</style>
        <em>All</em>{[0, 1, 2].map((i) => card(i, false, show))}<span />{[3, 4].map((i) => card(i, false, show))}<span /><button type="button" disabled className="dk-kpi top" title="From the request to its confirmation, orders of the last three months"><b>{pace.data ? pace.data.all : '–'}</b>Days to Order</button>
        <em>My</em>{[0, 1, 2].map((i) => card(i, true, show))}<span />{[3, 4].map((i) => card(i, true, show))}<span /><button type="button" disabled className="dk-kpi low">{pace.data ? pace.data.mine : '–'}</button>
      </div>)}</Stripped>);
}
