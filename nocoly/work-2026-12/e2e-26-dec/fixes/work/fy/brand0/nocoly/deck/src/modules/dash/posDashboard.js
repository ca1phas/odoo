// Point of Sale: a card per shop, as Odoo has it: open the register or go on selling, close, who opened the session and when, what was sold, what is
// not paid yet, the last closing. Every number is counted with the filter of the list it opens (SOLD, UNPAID of pos.js), so both always agree.
import React, { useMemo, useState } from 'react';
import Icon from '../../ui/Icon.js';
import { Chart, COLOR_NOW } from '../../ui/Report.js';
import { Badge, Bone, Divider, Drop, Item, cx, useDeck } from '../../ui/kit.js';
import { DashFrame, Waiting, readAll } from './parts.js';
import { domainOf, initial, useKept } from '../../engine/search.js';
import { searchAll, useLoad, useSchema } from '../../hap/rows.js';
import { field, getSchema } from '../../hap/schema.js';
import { matches } from '../../hap/filter.js';
import { addDays, time, date, datetime, dayDiff, has, linkCount, money, num, people, short, today, weekday, WEEKDAYS } from '../../hap/format.js';
import { me, openNewWindow, openRecordWindow } from '../../hap/api.js';
import { LIVE, SOLD, UNPAID } from '../pos.js';
import { at, say } from './posParts.js';
import { CloseRegister, OpenRegister } from './posCash.js';
import { lastTerminal } from './posRegister.js';

const CSS = `.pos-card .dk-bmain{align-items:stretch}.pos-go{display:flex;flex-direction:column;align-items:flex-start;gap:8px}.pos-go .dk-pair .dk-btn+.dk-btn{padding:4px 8px}.pos-card .dk-bcounts>div{display:flex;justify-content:space-between;gap:8px;color:var(--g700)}.pos-card .dk-bcounts>div span{white-space:nowrap}.pos-card .dk-bsub{align-items:center;min-height:21px}.pos-card header .dk-badge{flex:none}.pos-card .dk-bmain{gap:12px}.pos-card .dk-bcounts{align-content:start}`;
const LOOK = { 'Opening Control': 'info', 'In Progress': 'success', 'Closing Control': 'warning' }; const WORD = { 'In Progress': 'Open' };
const READ = {
  sessions: { ws: 'Sessions', domain: LIVE, sort: [{ f: 'Session ID', desc: true }], fields: ['Session ID', 'POS Configuration', 'Status', 'Opened By', 'Opening Date', 'Opening Cash Counted', 'Closing Cash Counted', 'Expected Cash in Drawer', 'Orders Count', 'Total Sales'], by: 'POS Configuration' },
  orders: { ws: 'POS Orders', domain: [{ or: [['Order Date', '>=', 'today-6'], ...UNPAID] }], fields: ['Point of Sale', 'Session', 'Status', 'Total', 'Order Date'], by: 'Point of Sale' }, terminals: { ws: 'POS Terminals', sort: [{ f: 'Terminal Name' }], fields: ['Terminal Name', 'POS Configuration'], by: 'POS Configuration' },
};
export default function Dashboard({ action }) {
  const { openAction, openRecord, stack } = useDeck(); const { mem } = stack[stack.length - 1]; const sch = useSchema('POS Configs'); const schema = sch.data; const [st, setSt] = useKept(mem, 'search', () => initial(action)); const [win, setWin] = useState(null);
  const domain = useMemo(() => { const own = domainOf(action, st); return st.on.includes('Archived') ? own : [['Active', '=', true], ...own]; }, [st]); const words = st.words.filter((w) => !w.field).map((w) => w.value).join(' '); // eslint-disable-line
  const list = useLoad(() => searchAll({ ws: 'POS Configs', domain, q: words, sort: [{ f: 'Point of Sale Name' }], fields: ['Point of Sale Name', 'Last Closing Date', 'Last Closing Cash Balance', 'Last Validation Error', 'Payment Methods', 'Active'] }), [domain, words]); const work = useLoad(() => readAll(READ), ['pos-dashboard']); const g = work.data;
  const go = (c, to, label, d) => openAction(to, { title: label ? `${c.name}: ${label}` : c.name, only: true, domain: [[to === 'pos.sessions' || to === 'pos.terminals' ? 'POS Configuration' : 'Point of Sale', '=', c.id], ...(d || [])] });
  const till = (c, terminal) => openAction('pos.register', { title: terminal ? terminal.name : c.name, from: { ws: 'POS Configs', rowId: c.id, title: c.name, terminal: terminal && terminal.id } });
  const sell = (c, terminal) => { if (c.state === 'In Progress') till(c, terminal); else setWin({ open: { id: c.id, name: c.name }, c, terminal }); };
  const addTerminal = async (c) => { const s = await getSchema('POS Terminals'); openNewWindow(s, { [field(s, 'POS Configuration').id]: JSON.stringify([{ sid: c.id, name: c.name }]) }); };

  const cards = schema && list.data ? list.data.rows.map((r) => {
    const id = r.rowid; const of = (k, d) => (g && g[k] ? (g[k].by[id] || []).filter((x) => !d || matches(g[k].s, x, d, me.id)) : []); const ses = g && g.sessions; const live = of('sessions'); const s = live[0]; const v = (n) => say(ses.s, s, n);
    const tl = g && g.terminals ? (g.terminals.by[id] || []).map((x) => ({ id: x.rowid, name: say(g.terminals.s, x, 'Terminal Name') || 'Unnamed terminal' })).sort((a, b) => a.name.localeCompare(b.name)) : []; const mine = lastTerminal(); const main = tl.length === 1 ? tl[0] : tl.find((x) => x.id === mine) || null;
    const total = (l) => l.reduce((a, x) => a + num(at(g.orders.s, x, 'Total')), 0); const days = Array.from({ length: 7 }, (_, i) => addDays(today(), i - 6)); const week = g && g.orders ? days.map((d) => of('orders', [...SOLD, ['Order Date', '=', d]])) : null;
    return { r, id, name: say(schema, r, 'Point of Sale Name') || 'Unnamed', known: !!(ses && g.orders), state: s ? v('Status') : '', more: live.length - 1, terminals: tl, main, days, week, sums: week && week.map(total), today: week ? week[6] : [], open: of('orders', UNPAID), total,
      s: s && { id: s.rowid, name: v('Session ID'), by: people(at(ses.s, s, 'Opened By'))[0], from: at(ses.s, s, 'Opening Date'), opening: at(ses.s, s, 'Opening Cash Counted'), n: num(at(ses.s, s, 'Orders Count')), sum: num(at(ses.s, s, 'Total Sales')), age: has(at(ses.s, s, 'Opening Date')) ? dayDiff(today(), String(at(ses.s, s, 'Opening Date')).slice(0, 10)) : 0 } };
  }) : null;
  const Line = ({ label, n, sum, tone, onClick }) => <button type="button" className={cx(tone)} onClick={onClick}><span>{n !== undefined ? `${n} ` : ''}{label}</span>{sum !== undefined && <b title={money(sum)}>{Math.abs(sum) < 1000 ? money(sum) : <>RM&nbsp;{short(sum)}</>}</b>}</button>; // eslint-disable-line
  const card = (c) => { // a plain function: as a component made here it would be new at every drawing
    const selling = c.state === 'In Progress'; const closing = c.state === 'Closing Control'; const word = selling ? 'Continue Selling' : 'Open Register'; const active = String(at(schema, c.r, 'Active')) !== '0'; const err = !c.s && say(schema, c.r, 'Last Validation Error');
    const choice = c.terminals.map((x) => <Item key={x.id} icon="play" on={c.main && c.main.id === x.id ? true : undefined} onClick={() => sell(c, x)}>{x.name}</Item>);
    return (
      <article key={c.id} className="dk-bcard pos-card"><header><button type="button" className="dk-link title" title={c.name} onClick={() => go(c, 'pos.orders')}>{c.name}</button>{g && c.known && <Badge tone={c.state ? LOOK[c.state] : 'muted'}>{c.state ? WORD[c.state] || c.state : 'Closed'}</Badge>}
        <Drop align="end" className="dk-btn ghost icon" title="More" button={<Icon name="dots" size={15} />}><Item onClick={() => go(c, 'pos.orders')}>Orders</Item><Item onClick={() => go(c, 'pos.sessions', 'Sessions')}>Sessions</Item><Item onClick={() => go(c, 'pos.terminals', 'Terminals')}>Terminals</Item><Item icon="bar" onClick={() => openAction('pos.salesDetails', { title: `${c.name}: Sales Details`, from: { shop: c.id } })}>Sales Details</Item><Divider />{c.s && !closing && <Item icon="lock" onClick={() => setWin({ close: c.s.id })}>Close</Item>}<Item icon="plus" onClick={() => addTerminal(c)}>New Terminal</Item><Item icon="gear" onClick={() => openRecord(schema.id, c.id, c.name)}>Configure</Item><Item icon="edit" onClick={() => openRecordWindow(schema, c.id)}>Edit</Item></Drop></header>
        <div className="dk-bsub">{!g ? <Bone w="60%" /> : c.s ? <><button type="button" className="dk-link" title="Open the session" onClick={() => openRecord('Sessions', c.s.id, c.s.name, { action: 'pos.sessions' })}>{c.s.name}</button><span>{[c.s.by && `Opened by ${c.s.by.name}`, has(c.s.from) && (c.s.age ? datetime(c.s.from) : time(String(c.s.from).slice(10)))].filter(Boolean).join(' · ')}</span>{selling && c.s.age > 1 && <span title="The session has been opened for an unusually long period. Please consider closing."><Badge tone={c.s.age > 3 ? 'danger' : 'warning'}>To Close</Badge></span>}</> : c.terminals.length ? <span>{c.terminals.length === 1 ? c.terminals[0].name : `${c.terminals.length} terminals`}</span> : <span>No terminal yet</span>}</div>
        {(err || !linkCount(at(schema, c.r, 'Payment Methods'))) && <div className="dk-alert danger">{err || 'No payment method yet. Add one under Configure.'}</div>}
        <div className="dk-bmain"><div className="pos-go">
          {closing ? <button type="button" className="dk-btn primary" onClick={() => setWin({ close: c.s.id })}>Close</button> : g && !c.terminals.length ? <button type="button" className="dk-btn primary" onClick={() => addTerminal(c)}>New Terminal</button>
            : c.terminals.length > 1 ? <span className="dk-pair">{c.main && <button type="button" className="dk-btn primary" disabled={!active} title={c.main.name} onClick={() => sell(c, c.main)}>{word}</button>}<Drop className="dk-btn primary" title="Choose the terminal" disabled={!active} button={<>{!c.main && word} <Icon name="caret" size={16} /></>}>{choice}</Drop></span>
              : <button type="button" className="dk-btn primary" disabled={!active || !g} title={c.main ? c.main.name : ''} onClick={() => sell(c, c.main)}>{word}</button>}
          {selling && <button type="button" className="dk-btn second" onClick={() => setWin({ close: c.s.id })}>Close</button>}</div>
          <div className="dk-bcounts">{!g ? <><Bone /><Bone w="70%" /></> : !c.known ? <small className="muted">Access denied</small> : <>
            {c.s ? <><div><span>Opening</span><b>{has(c.s.opening) ? money(c.s.opening) : 'To count'}</b></div>{c.s.n > 0 && <Line label="Sold" n={c.s.n} sum={c.s.sum} onClick={() => openAction('pos.orders', { title: `${c.s.name}: Sold`, only: true, domain: [['Session', '=', c.s.id], ...SOLD] })} />}</>
              : has(at(schema, c.r, 'Last Closing Date')) && <><div><span>Closing</span><b>{date(at(schema, c.r, 'Last Closing Date'))}</b></div><div><span>Balance</span><b>{money(at(schema, c.r, 'Last Closing Cash Balance'))}</b></div></>}
            {c.today.length > 0 && <Line label="Today" n={c.today.length} sum={c.total(c.today)} onClick={() => go(c, 'pos.orders', 'Sold Today', [...SOLD, ['Order Date', '=', 'today']])} />}{c.open.length > 0 && <Line label="Not Paid" n={c.open.length} sum={c.total(c.open)} tone="danger" onClick={() => go(c, 'pos.orders', 'Not Paid', UNPAID)} />}{c.more > 0 && <Line label={`more open session${c.more > 1 ? 's' : ''}`} n={c.more} tone="danger" onClick={() => go(c, 'pos.sessions', 'Open Sessions', LIVE)} />}</>}</div></div>
        <div className="dk-bchart">{c.sums ? <Chart bare height={64} type="bar" xs={c.days.map((d, i) => (i === 6 ? 'Today' : WEEKDAYS[weekday(d)].slice(0, 3)))} m={{ key: 'Total', money: true, c: { dot: 2 } }} series={[{ label: 'Sales', color: COLOR_NOW, values: c.sums }]} onPick={(i) => go(c, 'pos.orders', date(c.days[i]), [...SOLD, ['Order Date', '=', c.days[i]]])} /> : !g && <Bone h={48} />}</div>
      </article>);
  };
  const onNew = schema && schema.allowAdd ? () => openNewWindow(schema, {}, (r) => r && r.rowid && openRecord(schema.id, r.rowid, '')) : null;
  return (
    <DashFrame {...{ action, schema, st, setSt }} onRefresh={() => { list.reload(); work.reload(); }} menu={onNew && <Item icon="plus" onClick={onNew}>New Point of Sale</Item>} error={sch.error || list.error} none={cards && !cards.length ? 'No point of sale matches this search' : ''}>
      <style>{CSS}</style>{!cards ? <Waiting n={6} /> : <div className="dk-board" style={{ paddingTop: 16 }}>{cards.map(card)}</div>}
      {win && win.open && <OpenRegister shop={win.open} onClose={() => setWin(null)} onOpened={() => { const w = win; setWin(null); till(w.c, w.terminal); }} />}{win && win.close && <CloseRegister sessionId={win.close} onClose={() => setWin(null)} onClosed={() => setWin(null)} />}
    </DashFrame>);
}
