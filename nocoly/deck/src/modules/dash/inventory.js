// Inventory Overview: a card per operation type, by warehouse: what is ready, waiting, late, left over, and the days around today.
// Every number is counted with the filter of the list it opens (FILTERS of inventory.js), so both always agree.
import React, { useMemo, useState } from 'react';
import Icon from '../../ui/Icon.js';
import { Chart, COLOR_LATE, COLOR_LATER, COLOR_NOW } from '../../ui/Report.js';
import { Bone, Divider, Drop, Item, cx, useDeck } from '../../ui/kit.js';
import { DashFrame, Waiting, readAll } from './parts.js';
import { getAction, actionFor } from '../../engine/actions.js';
import { domainOf, initial, store, useKept } from '../../engine/search.js';
import { groupRows, searchAll, useLoad, useSchema } from '../../hap/rows.js';
import { field, getSchema } from '../../hap/schema.js';
import { matches } from '../../hap/filter.js';
import { links, text } from '../../hap/format.js';
import { me, openNewWindow } from '../../hap/api.js';
import { FILTERS } from '../inventory.js';

const T = { ws: 'Transfers', one: 'Transfer', date: 'Scheduled Date', open: FILTERS.Open, main: ['Ready', FILTERS.Ready], counts: [['Waiting', FILTERS.Waiting], ['Late', FILTERS.Late, 'danger'], ['Back Orders', FILTERS.Backorders]], fields: ['Operation Type', 'Status', 'Scheduled Date', 'Deadline', 'Deadline Issue (Service)', 'Backorder Of'] };
const going = ['Confirmed', 'In Progress', 'To Close'];
const M = { ws: 'Manufacturing Orders', one: 'Manufacturing Order', date: 'Start', open: [['State', 'in', going]], main: ['Confirmed', [['State', '=', 'Confirmed']]], counts: [['Waiting', [['State', 'in', going], ['MO Readiness', 'in', ['Waiting', 'Waiting Another Operation']]]], ['Late', [['State', '=', 'Confirmed'], ['Start', '<', 'today']], 'danger'], ['In Progress', [['State', '=', 'In Progress']]], ['To Close', [['State', '=', 'To Close']]]], fields: ['Operation Type', 'State', 'Start', 'MO Readiness'] };
const R = { ws: 'Repair Orders', one: 'Repair Order', date: 'Scheduled Date', open: [['Status', 'in', ['Confirmed', 'Under Repair']]], main: ['Confirmed', [['Status', '=', 'Confirmed']]], counts: [['Late', [['Status', 'in', ['Confirmed', 'Under Repair']], ['Scheduled Date', '<', 'today']], 'danger'], ['Under Repair', [['Status', '=', 'Under Repair']]]], fields: ['Operation Type', 'Status', 'Scheduled Date'] };
const KIND = {
  Receipt: { ...T, n: 0, to: 'inventory.receipts', verb: 'To Receive' }, 'Internal Transfer': { ...T, n: 1, to: 'inventory.internal', verb: 'To Process' }, Delivery: { ...T, n: 2, to: 'inventory.deliveries', verb: 'To Deliver' },
  Dropship: { ...T, n: 3, to: 'inventory.dropships', verb: 'To Process' }, Manufacturing: { ...M, n: 4, to: 'manufacturing.orders', verb: 'To Process' }, Repair: { ...R, n: 5, to: 'repairs.orders', verb: 'To Repair' },
};
const GOING = [['Status', 'in', ['Draft', 'In Progress']]];
const DAYS = (d) => [['Before', [[d, '<', 'today-1']]], ['Yesterday', [[d, '=', 'today-1']]], ['Today', [[d, '=', 'today']]], ['Tomorrow', [[d, '=', 'today+1']]], ['+2 days', [[d, '=', 'today+2']]], ['After', [[d, '>', 'today+2']]]];

const plain = (name, house) => { const i = name.lastIndexOf(': '); return i > 0 && (!house || name.toLowerCase().startsWith(house.toLowerCase().split(' ')[0])) ? name.slice(i + 2) : name; };
export default function Overview({ action, module }) {
  const { openAction, openRecord, stack } = useDeck(); const { mem } = stack[stack.length - 1]; const sch = useSchema('Operation Types'); const schema = sch.data;
  const [st, setSt] = useKept(mem, 'search', () => initial(action)); const [shut, setShut] = useState(() => store.get(`inv:shut:${me.id}`, []));
  const flip = (k) => setShut((l) => { const n = l.includes(k) ? l.filter((x) => x !== k) : l.concat(k); store.set(`inv:shut:${me.id}`, n); return n; });
  const domain = useMemo(() => [['Active', '=', true], ...domainOf(action, st)], [st]); const words = st.words.filter((w) => !w.field).map((w) => w.value).join(' ');
  const types = useLoad(async () => { const [r, w] = await Promise.all([searchAll({ ws: 'Operation Types', domain, q: words, fields: ['Operation Type', 'Type of Operation', 'Warehouse'] }), searchAll({ ws: 'Warehouses', fields: [] }).catch(() => ({ rows: [] }))]); return { rows: r.rows, age: Object.fromEntries(w.rows.map((x) => [x.rowid, x.ctime])) }; }, [domain, words]);
  // everything still open, one request per worksheet, whatever the number of cards; no right on one: its numbers stay away
  const work = useLoad(async () => {
    const d = (x) => ({ ws: x.ws, domain: x.open, fields: x.fields, by: 'Operation Type' }); const got = await readAll({ [T.ws]: d(T), [M.ws]: d(M), [R.ws]: d(R), batch: { ws: 'Batch Transfers', domain: GOING, fields: ['Operation Type', 'Is a Wave'], by: 'Operation Type' } });
    const batch = {}; if (got.batch) Object.entries(got.batch.by).forEach(([id, l]) => { const waves = l.filter((r) => matches(got.batch.s, r, [['Is a Wave', '=', true]])).length; batch[id] = { waves, batches: l.length - waves }; }); return { ...got, batch };
  }, ['inventory-overview']);

  const kindC = schema && field(schema, 'Type of Operation'); const nameC = schema && field(schema, 'Operation Type'); const houseC = schema && field(schema, 'Warehouse');
  const cards = schema && types.data ? types.data.rows.map((r) => { const house = links(r[houseC.id])[0]; const name = text(nameC, r[nameC.id]) || 'Unnamed'; const k = KIND[text(kindC, r[kindC.id])] || KIND['Internal Transfer']; const w = work.data && work.data[k.ws]; const rows = (w && w.by[r.rowid]) || []; const n = (d) => rows.filter((x) => matches(w.s, x, d, me.id)).length;
    return { r, id: r.rowid, full: name, name: plain(name, house && house.name), house, k, known: !!w, rows, main: n(k.main[1]), counts: k.counts.map(([label, d, tone]) => ({ label, d, tone, n: n(d) })), days: DAYS(k.date).map(([, d]) => n(d)), batch: (k.ws === 'Transfers' && work.data && work.data.batch[r.rowid]) || null }; }).sort((a, b) => a.k.n - b.k.n || a.name.localeCompare(b.name)) : null;
  const groupC = schema && st.groups[0] && field(schema, st.groups[0]); const byHouse = groupC === houseC;
  const groups = cards && (groupC ? groupRows(groupC, cards.map((c) => c.r)).map((g) => ({ ...g, cards: cards.filter((c) => g.rows.includes(c.r)) })).sort((a, b) => (!byHouse ? 0 : !a.key ? 1 : !b.key ? -1 : (types.data.age[a.key] || '') < (types.data.age[b.key] || '') ? -1 : 1)) : [{ key: '', label: '', cards }]);

  const go = (c, label, d, to) => { const ref = to || c.k.to; const target = getAction(ref, module) || actionFor(to ? 'Batch Transfers' : c.k.ws, module); openAction(target, { title: label ? `${c.full} – ${label}` : c.full, only: true, domain: [['Operation Type', '=', c.id], ...(d || [])] }); };
  const add = async (c, ws) => { const s = await getSchema(ws || c.k.ws); openNewWindow(s, { [field(s, 'Operation Type').id]: JSON.stringify([{ sid: c.id, name: c.full }]) }, (r) => r && r.rowid && openRecord(s.id, r.rowid, '')); };
  const card = (c) => { // a plain function: as a component made here it would be new at every drawing
    const past = c.days.map((v, i) => (i < 2 ? v : 0)); const now = c.days.map((v, i) => (i === 2 ? v : 0)); const next = c.days.map((v, i) => (i > 2 ? v : 0)); const shown = c.counts.filter((x) => x.n);
    return (
      <article key={c.id} className="dk-bcard"><header><button type="button" className="dk-link title" onClick={() => go(c)} title={c.full}>{c.name}</button>
        <Drop align="end" className="dk-btn ghost icon" title="More" button={<Icon name="dots" size={15} />}><Item onClick={() => go(c)}>All</Item><Item onClick={() => go(c, c.k.main[0], c.k.main[1])}>{c.k.main[0]}</Item>{c.counts.map((x) => <Item key={x.label} onClick={() => go(c, x.label, x.d)}>{x.label}</Item>)}{c.k.ws !== 'Transfers' && <Item onClick={() => openAction('inventory.transfers', { title: `${c.full} – Transfers`, only: true, domain: [['Operation Type', '=', c.id]] })}>Transfers</Item>}<Divider /><Item icon="plus" onClick={() => add(c)}>New {c.k.one}</Item><Item icon="gear" onClick={() => openRecord(schema.id, c.id, c.full)}>Configuration</Item></Drop></header>
        <div className="dk-bsub">{c.house ? c.house.name : ''}</div>
        <div className="dk-bmain"><button type="button" className="dk-btn primary" onClick={() => (c.main ? go(c, c.k.main[0], c.k.main[1]) : go(c))}>{!work.data ? c.k.verb : c.main ? `${c.main} ${c.k.verb}` : 'Open'}</button>
          <div className="dk-bcounts">{!work.data ? <Bone w="70%" /> : !c.known ? <small className="muted">Access denied</small> : shown.map((x) => <button type="button" key={x.label} className={cx(x.tone)} onClick={() => go(c, x.label, x.d)}><span>{x.label}</span><b>{x.n}</b></button>)}
            {c.batch && c.batch.batches > 0 && <button type="button" onClick={() => go(c, 'Batches', [...GOING, ['Is a Wave', '=', false]], 'inventory.batches')}><span>Batches</span><b>{c.batch.batches}</b></button>}{c.batch && c.batch.waves > 0 && <button type="button" onClick={() => go(c, 'Waves', [...GOING, ['Is a Wave', '=', true]], 'inventory.waves')}><span>Waves</span><b>{c.batch.waves}</b></button>}</div></div>
        <div className="dk-bchart">{work.data ? <Chart bare stacked height={72} type="bar" xs={DAYS('x').map(([l]) => l)} m={{ key: '#' }} series={[{ label: 'Late', color: COLOR_LATE, values: past }, { label: 'Today', color: COLOR_NOW, values: now }, { label: 'Planned', color: COLOR_LATER, values: next }]} onPick={(i) => go(c, DAYS('x')[i][0], [...c.k.open, ...DAYS(c.k.date)[i][1]])} /> : <Bone h={56} />}</div>
      </article>);
  };
  return (
    <DashFrame {...{ action, schema, st, setSt }} onRefresh={() => { types.reload(); work.reload(); }} menu={<Item icon="plus" onClick={() => { store.set(`inv:shut:${me.id}`, []); setShut([]); }}>Unfold all</Item>} error={sch.error || types.error} none={cards && !cards.length ? 'No operation type matches this search' : ''}>
      {!groups ? <Waiting /> : groups.map((g) => { const off = groupC && shut.includes(g.key); const ready = g.cards.reduce((a, c) => a + c.main, 0); const late = g.cards.reduce((a, c) => a + (c.counts.find((x) => x.label === 'Late') || { n: 0 }).n, 0); return (
            <section key={g.key || 'all'}>{groupC && <h4 onClick={() => flip(g.key)}><Icon name={off ? 'caretRight' : 'caret'} size={16} />{g.key ? g.label : byHouse ? 'Without Warehouse' : 'None'}{work.data && <><em>{ready} to do</em>{late > 0 && <em className="late">{late} late</em>}</>}</h4>}
              {!off && <div className="dk-board">{g.cards.map((c) => card(c))}</div>}</section>); })}
    </DashFrame>);
}
