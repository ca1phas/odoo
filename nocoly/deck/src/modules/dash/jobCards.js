// Job positions as Odoo's recruiters see them: how many to recruit, what came in, what is under way, who recruits.
// The numbers are the app's own counts on the job; each opens the applications behind it.
import React, { useState } from 'react';
import Icon from '../../ui/Icon.js';
import { Avatar, Bone, Drop, Empty, Item, Problem, Spin, Tag, cx, useDeck } from '../../ui/kit.js';
import { store } from '../../engine/search.js';
import { field, getSchema } from '../../hap/schema.js';
import { searchAll, useLoad } from '../../hap/rows.js';
import { links, num, people, text } from '../../hap/format.js';
import { me, openNewWindow, openRecordWindow } from '../../hap/api.js';

const CSS = `.jc{padding:16px;display:grid;gap:14px;align-content:start}.jc-top{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.jc-top label{display:flex;align-items:center;gap:6px;flex:0 1 340px;height:33px;padding:0 10px;background:var(--view);border:1px solid var(--line);border-radius:var(--radius);color:var(--muted)}.jc-top input{flex:1;min-width:0;border:0;outline:0;background:none;font:inherit;color:var(--text)}.jc-top .grow{flex:1}
.jc-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,420px),1fr));gap:12px}.jc-grid .dk-bcard{gap:10px}.jc-grid .dk-bcard>header{align-items:flex-start}.jc-name{flex:1;min-width:0}.jc-name small{display:block;color:var(--muted);font-size:13px}.jc-who{display:flex;align-items:center;gap:6px;color:var(--muted);font-size:13px;white-space:nowrap}
.jc-nums{display:grid;grid-template-columns:repeat(4,1fr);gap:4px}.dk .jc-nums button,.jc-nums div{display:grid;justify-items:center;gap:1px;padding:6px 2px;border:0;border-radius:var(--radius);background:none;font:inherit;color:var(--muted);font-size:12.5px;text-align:center}.dk .jc-nums button{cursor:pointer}.dk .jc-nums button:hover{background:var(--g200)}.jc-nums b{font-size:21px;font-weight:600;line-height:1.2;color:var(--head)}.jc-nums .new b{color:var(--action)}.jc-nums .zero b{color:var(--g500)}
.jc-foot{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:auto;font-size:13px;color:var(--muted)}.jc-foot .grow{flex:1}@media(max-width:767px){.jc{padding:10px}.jc-who{font-size:0;gap:0}}`;
const FIELDS = ['Job Position', 'Department', 'Recruiter', 'Target', 'New Applications', 'Open Applications', 'Application Count', 'Hired', 'Current Number of Employees', 'Employment Type', 'Tags', 'Sequence'];
// the same conditions as the counts in the app
const NEW = [['Active', '=', true], ['In the first stage (Service)', '=', true]]; const GOING = [['Active', '=', true], ['Application Status', '=', 'Ongoing']]; const ALL = [['Active', '=', true]];

export default function JobCards() {
  const { openAction, openMenu, openRecord } = useDeck(); const key = `jobs:${me.id}`; const [only, setOnly] = useState(() => store.get(key, 'all')); const [word, setWord] = useState('');
  const got = useLoad(async () => { const s = await getSchema('Job Positions'); const a = await getSchema('Applicants').catch(() => null); return { s, a, rows: (await searchAll({ ws: 'Job Positions', domain: [['Active', '=', true]], fields: FIELDS, sort: [{ f: 'Sequence' }, { f: 'Job Position' }] })).rows }; }, ['jobs']);
  if (got.error) return <Problem error={got.error} onRetry={got.reload} />; const d = got.data; const s = d && d.s; const v = (r, n) => { const c = field(s, n); return c ? r[c.id] : ''; }; const pick = (k) => { setOnly(k); store.set(key, k); };
  const jobs = (d ? d.rows : []).map((r) => ({ r, id: r.rowid, name: v(r, 'Job Position') || 'Unnamed', dept: (links(v(r, 'Department'))[0] || {}).name || '', who: people(v(r, 'Recruiter'))[0], n: Object.fromEntries(FIELDS.slice(3, 9).map((f) => [f, num(v(r, f))])), kind: (links(v(r, 'Employment Type'))[0] || {}).name || text(field(s, 'Employment Type'), v(r, 'Employment Type')), tags: links(v(r, 'Tags')) }));
  const shown = jobs.filter((j) => (only !== 'mine' || (j.who && j.who.id === me.id)) && (only !== 'open' || j.n.Target > 0) && (!word || `${j.name} ${j.dept} ${j.who ? j.who.name : ''} ${j.tags.map((t) => t.name).join(' ')}`.toLowerCase().includes(word.toLowerCase())));
  const link = (j) => JSON.stringify([{ sid: j.id, name: j.name }]); const go = (j, title, domain, view) => openAction('recruitment.applications', { title, only: true, domain: [['Job Position', '=', j.id], ...domain], values: { [field(d.a, 'Job Position').id]: link(j) }, view });
  const Num = ({ j, n, label, domain, tone }) => <button type="button" className={cx(tone, !n && 'zero')} disabled={!d.a} onClick={() => go(j, `${j.name}: ${label}`, domain)}><b>{n}</b>{label}</button>;
  return (
    <div className="jc"><style>{CSS}</style>
      <div className="jc-top">{s && s.allowAdd && <button type="button" className="dk-btn primary" onClick={() => openNewWindow(s, {}, (r) => r && r.rowid && openRecord('Job Positions', r.rowid, ''))}>New</button>}
        <span className="dk-pair">{[['all', 'All'], ['mine', 'My Job Positions'], ['open', 'In Recruitment']].map(([k, l]) => <button type="button" key={k} className={cx('dk-btn second', only === k && 'on')} aria-pressed={only === k} onClick={() => pick(k)}>{l}</button>)}</span>
        <label><Icon name="search" size={14} /><input data-search="" value={word} placeholder="Search a job, department or recruiter..." onChange={(e) => setWord(e.target.value)} /></label>{got.loading && <Spin size={15} />}<span className="grow" />
        <button type="button" className="dk-btn second" onClick={() => openMenu('recruitment.jobList')}><Icon name="list" size={14} /> List</button></div>
      {!d ? <div className="jc-grid">{[1, 2, 3, 4, 5, 6].map((i) => <article key={i} className="dk-bcard"><Bone w="55%" h={16} /><Bone h={52} /><Bone w="40%" /></article>)}</div>
        : !shown.length ? <Empty title={jobs.length ? 'No job position matches' : 'Ready to recruit more efficiently?'} help={jobs.length ? 'Choose All or another word.' : 'Let\'s create a job position.'} />
          : <div className="jc-grid">{shown.map((j) => (
            <article key={j.id} className="dk-bcard"><header><div className="jc-name"><button type="button" className="dk-link title" onClick={() => go(j, j.name, ALL)}>{j.name}</button>{j.dept && <small>{j.dept}</small>}</div>{j.who && <span className="jc-who"><Avatar person={j.who} size={24} /> {j.who.name}</span>}
              <Drop align="end" className="dk-btn ghost icon" title="More" button={<Icon name="dots" size={15} />}><Item onClick={() => go(j, j.name, ALL)}>Applications</Item><Item onClick={() => openAction('recruitment.trackers', { title: `${j.name}: Trackers`, only: true, domain: [['Job', '=', j.id]] })}>Trackers</Item>{d.a && d.a.allowAdd && <Item icon="plus" onClick={() => openNewWindow(d.a, { [field(d.a, 'Job Position').id]: link(j) }, (r) => r && r.rowid && openRecord('Applicants', r.rowid, ''))}>New Application</Item>}<Item icon="bar" onClick={() => openAction('recruitment.analysis', { title: `${j.name}: Analysis`, only: true, domain: [['Job Position', '=', j.id]] })}>Analysis</Item><Item icon="gear" onClick={() => openRecord('Job Positions', j.id, j.name)}>Configuration</Item><Item icon="edit" onClick={() => openRecordWindow(s, j.id)}>Edit</Item></Drop></header>
              <div className="jc-nums"><div className={cx(!j.n.Target && 'zero')}><b>{j.n.Target}</b>to recruit</div><Num j={j} n={j.n['New Applications']} label="new" domain={NEW} tone="new" /><Num j={j} n={j.n['Open Applications']} label="in progress" domain={GOING} /><Num j={j} n={j.n['Application Count']} label="in all" domain={ALL} /></div>
              <div className="jc-foot"><span>{[j.n.Hired ? `${j.n.Hired} hired` : '', `${j.n['Current Number of Employees']} employee${j.n['Current Number of Employees'] === 1 ? '' : 's'} today`, j.kind].filter(Boolean).join(' · ')}</span>{j.tags.slice(0, 3).map((t) => <Tag key={t.id}>{t.name}</Tag>)}<span className="grow" /><button type="button" className="dk-btn second small" onClick={() => openRecord('Job Positions', j.id, j.name)}>Configure</button></div>
            </article>))}</div>}
    </div>);
}
