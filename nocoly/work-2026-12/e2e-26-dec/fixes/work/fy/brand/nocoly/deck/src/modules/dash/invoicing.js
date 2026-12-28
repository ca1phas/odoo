// Accounting Dashboard: a card per journal, as Odoo has it: what is to validate, unpaid and late with its amount, the money at the
// bank, a chart by due week or of the last month. Each number is counted with the filter of the list it opens.
import React, { useMemo } from 'react';
import Icon from '../../ui/Icon.js';
import { Chart, COLOR_LATE, COLOR_LATER, COLOR_NOW } from '../../ui/Report.js';
import { Bone, Divider, Drop, Item, cx, useDeck } from '../../ui/kit.js';
import { DashFrame, Waiting, readAll } from './parts.js';
import { toValues } from '../../engine/actions.js';
import { domainOf, initial, useKept } from '../../engine/search.js';
import { groupRows, searchAll, useLoad, useSchema } from '../../hap/rows.js';
import { field, getSchema } from '../../hap/schema.js';
import { matches } from '../../hap/filter.js';
import { addDays, bucket, dayMonth, links, money, num, short, text, today } from '../../hap/format.js';
import { me, openNewWindow } from '../../hap/api.js';
import { BUY, DRAFT, LATE, OPEN, REVIEW, SALE } from '../invoicing.js';

const type = (l) => [['Type', 'in', [].concat(l)]]; const KINDS = ['Sales', 'Purchase', 'Bank', 'Cash', 'Credit Card', 'Miscellaneous'];
const DOCS = { Sales: { types: SALE, back: 'Customer Credit Note', to: 'invoicing.invoices', backTo: 'invoicing.creditNotes', one: 'Invoice', unpaid: 'Unpaid', backs: 'Credit Notes', drafts: 'Draft Credits' }, Purchase: { types: BUY, back: 'Vendor Credit Note', to: 'invoicing.bills', backTo: 'invoicing.refunds', one: 'Bill', unpaid: 'To Pay', backs: 'Refunds', drafts: 'Draft Refunds' } };
const TO_MATCH = [['Is Reconciled', '=', false], ['Journal Entry', 'set']]; const ON_WAY = [['At the Bank', 'in', ['Not yet', 'Partly']]]; const CASH = ['Bank and Cash', 'Credit Card'];
const READ = {
  open: { ws: 'Invoices', domain: [['Type', '!=', 'Journal Entry'], ...OPEN], fields: ['Journal', 'Type', 'Status', 'Payment Status', 'Due Date', 'Amount Due (MYR)'], by: 'Journal' }, draft: { ws: 'Invoices', domain: DRAFT, fields: ['Journal', 'Type', 'Total', 'Total (MYR)', 'Currency Rate'], by: 'Journal' }, review: { ws: 'Invoices', domain: REVIEW, fields: ['Journal', 'Type'], by: 'Journal' },
  bank: { ws: 'Bank Transactions', domain: TO_MATCH, fields: ['Journal', 'Residual Amount'], by: 'Journal' }, statements: { ws: 'Bank Statements', sort: [{ f: 'Date', desc: true }, { f: 'Statement sequence', desc: true }], fields: ['Journal', 'Date', 'Ending Balance', 'Problem', 'Statement sequence'], by: 'Journal' }, payments: { ws: 'Payments', domain: ON_WAY, fields: ['Journal', 'Payment Type', 'Amount', 'Amount (MYR)'], by: 'Journal' },
  accounts: { ws: 'Chart of Accounts', domain: [['Type', 'in', CASH]], fields: ['Balance'] }, moves: { ws: 'Journal Items', domain: [['Status', '=', 'Posted'], ['Internal Type', 'in', CASH], ['Date', '>', 'today-30']], fields: ['Account', 'Date', 'Balance'], by: 'Account' },
};
const dayOf = dayMonth; // the year has no room under a bar
const weeks = () => { const w = bucket(today(), 'week').from; const at = (n) => addDays(w, 7 * n); return [['Due', [['Due Date', '<', at(-1)]], 1], [dayOf(at(-1)), [['Due Date', 'between', [at(-1), addDays(at(0), -1)]]], 1], ['This Week', [['Due Date', 'between', [at(0), addDays(at(1), -1)]]]], [dayOf(at(1)), [['Due Date', 'between', [at(1), addDays(at(2), -1)]]]], [dayOf(at(2)), [['Due Date', 'between', [at(2), addDays(at(3), -1)]]]], ['Not Due', [{ or: [['Due Date', '>=', at(3)], ['Due Date', 'not set']] }]]]; };
const val = (s, r, n) => { const c = field(s, n); return c ? num(r[c.id]) : 0; };
const MONEY = { key: 'Amount', money: true, c: { dot: 2 } };

const Line = ({ n, label, sum, tone, onClick }) => <button type="button" className={cx(tone)} onClick={onClick}><span>{n !== undefined ? `${n} ` : ''}{label}</span>{sum !== undefined && <b title={money(sum)}>RM&nbsp;{short(sum)}</b>}</button>;

export default function Dashboard({ action }) {
  const { openAction, openRecord, stack } = useDeck(); const { mem } = stack[stack.length - 1]; const sch = useSchema('Journals'); const schema = sch.data; const [st, setSt] = useKept(mem, 'search', () => initial(action));
  const domain = useMemo(() => [['Active', '=', true], ...domainOf(action, st)], [st]); const words = st.words.filter((w) => !w.field).map((w) => w.value).join(' '); // eslint-disable-line
  const list = useLoad(() => searchAll({ ws: 'Journals', domain, q: words, fields: ['Journal Name', 'Type', 'Sequence Prefix', 'Sequence', 'Default Account'] }), [domain, words]); const work = useLoad(() => readAll(READ), ['accounting-dashboard']);
  const g = work.data; const get = (r, n) => { const c = field(schema, n); return c ? r[c.id] : ''; }; const kindOf = (r) => text(field(schema, 'Type'), get(r, 'Type'));
  const rows = schema && list.data ? list.data.rows.slice().sort((a, b) => num(get(a, 'Sequence')) - num(get(b, 'Sequence')) || KINDS.indexOf(kindOf(a)) - KINDS.indexOf(kindOf(b)) || String(get(a, 'Sequence Prefix')).localeCompare(String(get(b, 'Sequence Prefix')))) : null;
  const groupC = schema && st.groups[0] && field(schema, st.groups[0]); const groups = rows && (groupC ? groupRows(groupC, rows) : [{ key: '', label: '', rows }]);

  const go = (j, to, label, d) => openAction(to, { title: label ? `${j.name} – ${label}` : j.name, only: true, domain: [['Journal', '=', j.id], ...(d || [])] });
  const add = async (j, ws, values) => { const s = await getSchema(ws); openNewWindow(s, { ...toValues(s, values), [field(s, 'Journal').id]: JSON.stringify([{ sid: j.id, name: j.name }]) }, (r) => r && r.rowid && openRecord(s.id, r.rowid, '')); };
  const of = (x, j, d) => (x ? (x.by[j.id] || []).filter((r) => !d || matches(x.s, r, d, me.id)) : []);
  const drafts = (l) => l.reduce((a, r) => a + (val(g.draft.s, r, 'Total (MYR)') || val(g.draft.s, r, 'Total') * (val(g.draft.s, r, 'Currency Rate') || 1)), 0); const due = (l) => l.reduce((a, r) => a + val(g.open.s, r, 'Amount Due (MYR)'), 0);

  const body = (j) => { // plain functions: as components made here they would be new at every drawing
    const k = DOCS[j.kind]; const wait = <><div className="dk-bmain"><Bone w="38%" h={32} /><div className="dk-bcounts"><Bone /><Bone w="70%" /></div></div><Bone h={60} /></>;
    if (!g) return wait; const review = of(g.review, j).length; const check = review > 0 && <Line n={review} label="To Review" onClick={() => go(j, 'invoicing.toReview', 'To Review', REVIEW)} />;
    if (k) {
      const T = type(k.types); const B = type(k.back); const a = of(g.draft, j, T); const b = of(g.open, j, T); const c = b.filter((r) => matches(g.open.s, r, LATE, me.id)); const back = of(g.open, j, B); const backDraft = of(g.draft, j, B); const W = weeks(); const bars = W.map(([, d]) => due(b.filter((r) => matches(g.open.s, r, d, me.id))));
      return (<>
        <div className="dk-bmain"><button type="button" className="dk-btn primary" onClick={() => add(j, 'Invoices', { Type: k.types[0] })}>New {k.one}</button>
          <div className="dk-bcounts">{!g.open && <small className="muted">Access denied</small>}{a.length > 0 && <Line n={a.length} label="To Validate" sum={drafts(a)} onClick={() => go(j, k.to, 'To Validate', [...T, ...DRAFT])} />}{b.length > 0 && <Line n={b.length} label={k.unpaid} sum={due(b)} onClick={() => go(j, k.to, k.unpaid, [...T, ...OPEN])} />}{c.length > 0 && <Line n={c.length} label="Late" tone="danger" sum={due(c)} onClick={() => go(j, k.to, 'Late', [...T, ...LATE])} />}
            {backDraft.length > 0 && <Line n={backDraft.length} label={backDraft.length === 1 ? k.drafts.slice(0, -1) : k.drafts} sum={-drafts(backDraft)} onClick={() => go(j, k.backTo, k.drafts, [...B, ...DRAFT])} />}{back.length > 0 && <Line n={back.length} label={back.length === 1 ? k.backs.slice(0, -1) : k.backs} sum={-due(back)} onClick={() => go(j, k.backTo, `Open ${k.backs}`, [...B, ...OPEN])} />}{check}</div></div>
        <div className="dk-bchart"><Chart bare stacked height={84} type="bar" xs={W.map(([l]) => l)} m={MONEY} series={[{ label: 'Due', color: COLOR_LATE, values: bars.map((v, i) => (W[i][2] ? v : 0)) }, { label: 'To come', color: COLOR_LATER, values: bars.map((v, i) => (W[i][2] ? 0 : v)) }]} onPick={(i) => go(j, k.to, `Due: ${W[i][0]}`, [...T, ...OPEN, ...W[i][1]])} /></div></>);
    }
    if (j.kind === 'Miscellaneous') { const E = type('Journal Entry'); const a = of(g.draft, j, E); return <div className="dk-bmain"><button type="button" className="dk-btn primary" onClick={() => add(j, 'Invoices', { Type: 'Journal Entry' })}>New Entry</button><div className="dk-bcounts">{a.length > 0 && <Line n={a.length} label="To Validate" onClick={() => go(j, 'invoicing.entries', 'To Validate', [...E, ...DRAFT])} />}{check}<Line label="Journal Entries" onClick={() => go(j, 'invoicing.entries')} /></div></div>; }
    const n = of(g.bank, j).length; const acc = links(get(j.r, 'Default Account'))[0]; const ar = acc && g.accounts && g.accounts.rows.find((r) => r.rowid === acc.id); const now = ar ? val(g.accounts.s, ar, 'Balance') : null;
    const last = of(g.statements, j)[0]; const bad = of(g.statements, j, [['Problem', 'set']]); const pay = ['Receive', 'Send'].map((d) => { const f = [['Payment Type', '=', d]]; const l = of(g.payments, j, f); return { d, f, l, sum: l.reduce((a, r) => a + (val(g.payments.s, r, 'Amount (MYR)') || val(g.payments.s, r, 'Amount')), 0) }; });
    const lines = (acc && g.moves && g.moves.by[acc.id]) || []; const dc = g.moves && field(g.moves.s, 'Date'); const days = [30, 25, 20, 15, 10, 5, 0].map((x) => addDays(today(), -x)); const line = now === null || !g.moves ? null : days.map((d) => now - lines.reduce((a, r) => a + (String(r[dc.id]).slice(0, 10) > d ? val(g.moves.s, r, 'Balance') : 0), 0));
    const ledger = () => openAction('invoicing.items', { title: `${j.name} – Journal Items`, only: true, domain: [['Account', '=', acc.id], ['Status', '=', 'Posted']] });
    return (<>
      <div className="dk-bmain"><button type="button" className={cx('dk-btn', n ? 'primary' : 'second')} title={n ? `${n} item${n > 1 ? 's' : ''} to reconcile` : undefined} onClick={() => go(j, 'invoicing.bankTransactions', n ? 'To Reconcile' : 'Transactions', n ? TO_MATCH : [])}>{n ? `Reconcile (${n})` : 'Transactions'}</button>
        <div className="dk-bcounts">{now !== null && <Line label="Running Balance" sum={now} onClick={ledger} />}{last && <Line label="Last Statement" sum={val(g.statements.s, last, 'Ending Balance')} onClick={() => go(j, 'invoicing.bankStatements', 'Bank Statements')} />}{pay.map((x) => x.l.length > 0 && <Line key={x.d} n={x.l.length} label={x.d === 'Send' ? 'Paid Out' : 'Paid In'} sum={x.d === 'Send' ? -x.sum : x.sum} onClick={() => go(j, 'invoicing.payments', x.d === 'Send' ? 'Payments Out not at the bank yet' : 'Payments In not at the bank yet', [...ON_WAY, ...x.f])} />)}{bad.length > 0 && <Line n={bad.length} label={`Invalid Statement${bad.length > 1 ? 's' : ''}`} tone="danger" onClick={() => go(j, 'invoicing.bankStatements', 'Invalid Statements', [['Problem', 'set']])} />}{check}</div></div>
      <div className="dk-bchart">{line && <Chart bare height={84} type="line" xs={days.map(dayOf)} m={MONEY} series={[{ label: 'Balance', color: COLOR_NOW, values: line }]} onPick={ledger} />}</div></>);
  };
  const card = (r) => {
    const j = { r, id: r.rowid, kind: kindOf(r), name: text(field(schema, 'Journal Name'), get(r, 'Journal Name')) || 'Unnamed' }; const k = DOCS[j.kind]; const misc = j.kind === 'Miscellaneous';
    return (
      <article key={r.rowid} className="dk-bcard"><header><button type="button" className="dk-link title" onClick={() => (k ? go(j, k.to, '', type([...k.types, k.back])) : go(j, misc ? 'invoicing.entries' : 'invoicing.bankTransactions'))}>{j.name}</button>
        <Drop align="end" className="dk-btn ghost icon" title="More" button={<Icon name="dots" size={15} />}>
          {k ? <><Item onClick={() => go(j, k.to, `${k.one}s`, type(k.types))}>{k.one}s</Item><Item onClick={() => go(j, k.backTo, k.backs, type(k.back))}>{k.backs}</Item><Divider /><Item icon="plus" onClick={() => add(j, 'Invoices', { Type: k.types[0] })}>New {k.one}</Item><Item icon="plus" onClick={() => add(j, 'Invoices', { Type: k.back })}>New {j.kind === 'Sales' ? 'Credit Note' : 'Refund'}</Item></>
            : misc ? <Item icon="plus" onClick={() => add(j, 'Invoices', { Type: 'Journal Entry' })}>New Entry</Item> : <><Item onClick={() => go(j, 'invoicing.bankTransactions', 'Transactions')}>Transactions</Item><Item onClick={() => go(j, 'invoicing.bankStatements', 'Bank Statements')}>Statements</Item><Item onClick={() => go(j, 'invoicing.payments', 'Payments')}>Payments</Item><Divider /><Item icon="plus" onClick={() => add(j, 'Bank Transactions', {})}>New Transaction</Item><Item icon="plus" onClick={() => add(j, 'Bank Statements', {})}>New Statement</Item></>}
          <Divider /><Item onClick={() => go(j, 'invoicing.entries', 'Journal Entries')}>Journal Entries</Item><Item icon="gear" onClick={() => openRecord(schema.id, j.id, j.name)}>Configuration</Item></Drop></header>
        <div className="dk-bsub">{j.kind} · {String(get(r, 'Sequence Prefix') || '')}</div>{body(j)}</article>);
  };
  return (
    <DashFrame {...{ action, schema, st, setSt }} onRefresh={() => { list.reload(); work.reload(); }} error={sch.error || list.error} none={rows && !rows.length ? 'No journal matches this search' : ''}>
      {!groups ? <Waiting n={9} /> : groups.map((x) => <section key={x.key || 'all'}>{groupC && <h4>{x.label} <em>{x.rows.length}</em></h4>}<div className="dk-board" style={groupC ? undefined : { paddingTop: 16 }}>{x.rows.map((r) => card(r))}</div></section>)}
    </DashFrame>);
}
