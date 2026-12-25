src=open('work-pos/r1/new8.jsx').read(); t=src
def rep(a,b):
    global t
    assert t.count(a)==1,(t.count(a),a[:90]); t=t.replace(a,b)
rep("prPosition: '6b2ae20260452c88e555beed',","prPosition: '6b2ae20260452c88e555beed',\n    prTimed: '6adaee45cf693fce891ad883', prSlots: '6adaee45cf693fce891ad884', prEvery: '6adaee45cf693fce891ad885', prDays: '6b2e148ebb0a1fd6d9c6d2d7',\n    prFrom: '6b2e148ebb0a1fd6d9c6d2d8', prTo: '6b2e148ebb0a1fd6d9c6d2d9', oTime: '6b2e14913c113f1770642eac',")
rep("    prAddress: 'ada353bb-2f39-4c57-9a9b-e0595387cce1',\n","""    prAddress: 'ada353bb-2f39-4c57-9a9b-e0595387cce1',
    days: ['87bf62f2-04ff-4bc7-854d-d0ec90b4aae3', '7cdfb8e7-0be7-4d7c-afaa-d329f0749f43', '8da89220-ea02-456c-a26a-2adde03afadd', '53990d0a-a8b0-4081-8249-e87a32618330', // Monday to Thursday
      'be0838cd-21db-457e-b57b-aa9d8297d7b4', 'c9c9e160-b2ec-48d6-97c2-f716f5a21202', '5a62809a-a404-4cca-97ec-b9abab48dab2'],                                      // Friday to Sunday
""")
rep("  const [presetId, setPresetId] = useState('');\n","  const [presetId, setPresetId] = useState('');\n  const [time, setTime] = useState('');                                         // when the order must be ready, 'YYYY-MM-DD HH:MM': a preset with orders by time asks for it\n")
rep("setPresetId(c.presetId || ''); setNote(c.note || '');\n","setPresetId(c.presetId || ''); setTime(c.time || ''); setNote(c.note || '');\n")
rep("keep(cartKey, { cart, refundOf, discount, presetId, note,","keep(cartKey, { cart, refundOf, discount, presetId, time, note,")
rep("[started, cart, refundOf, discount, presetId, note,","[started, cart, refundOf, discount, presetId, time, note,")
rep("list: one(p[F.prPricelist]), position: one(p[F.prPosition]) })),","list: one(p[F.prPricelist]), position: one(p[F.prPosition]),\n          timed: p[F.prTimed] === '1' && p[F.prReturn] !== '1', slots: num(p[F.prSlots]), every: num(p[F.prEvery]), days: keys(p[F.prDays]).map((k) => K.days.indexOf(k)), from: minutes(p[F.prFrom], 0), to: minutes(p[F.prTo], 1439) })),")
rep("    if (!p || !p.isReturn) { setPresetId(id); return; }\n","    if (!p || !p.isReturn) { setPresetId(id); setTime(''); if (p && p.timed) openTimes(p); return; }\n")
rep("  function removeLine(key) {","""  // how many orders each time of a preset has: the orders of every till, paid or not, and those parked on the tills
  async function timesTaken(id) {
    const today = [{ controlId: F.oTime, dataType: 16, spliceType: 1, filterType: 34, dateRange: 18, value: stamp(new Date()).slice(0, 10) }];
    const [saved, tills] = await Promise.all([rows(W.orders, relEq(F.oPreset, id).concat(today)), rows(W.workbench)]), taken = {};
    const other = [].concat(...tills.filter((x) => x.rowid !== recordId).map((x) => json(x[F.wbParked], []) || []));
    saved.filter((o) => keys(o[F.oState])[0] !== K.oCancelled).map((o) => String(o[F.oTime] || '').slice(0, 16))
      .concat(parked.concat(other).filter((x) => x.presetId === id).map((x) => x.time)).filter(Boolean).forEach((at) => { taken[at] = (taken[at] || 0) + 1; });
    return taken;
  }
  async function openTimes(p, why) {
    setModal({ type: 'times', preset: p, why: why || '', day: time.slice(0, 10), loading: true });
    const show = (more) => setModal((x) => (x && x.type === 'times' ? { ...x, loading: false, ...more } : x));
    try { const taken = await timesTaken(p.id); show({ taken }); } catch (e) { show({ error: e.message }); }
  }
  const sayTime = (at, day) => (at.slice(0, 10) === (day || stamp(new Date())).slice(0, 10) ? at.slice(11) : at);
  function removeLine(key) {""")
rep("setPaySel(null); setNote(''); setToInvoice(false); }","setPaySel(null); setNote(''); setTime(''); setToInvoice(false); }")
rep("at: stamp(new Date()), customer, presetId, note, cart,","at: stamp(new Date()), customer, presetId, time, note, cart,")
rep("setPresetId(t.presetId || ''); setNote(t.note || '');","setPresetId(t.presetId || ''); setTime(t.time || ''); setNote(t.note || '');")
rep("date: o[F.oDate] || o.ctime, state:","date: o[F.oDate] || o.ctime, time: String(o[F.oTime] || '').slice(0, 16), state:")
rep("why: preset.name + ' orders need a customer.' }); return; }\n","why: preset.name + ' orders need a customer.' }); return; }\n    if (preset && preset.timed && !isRefund && !time) { openTimes(preset, preset.name + ' orders need a time.'); return; }\n")
rep("      order = did(W.orders, await add(W.orders, [","""      // another till may have given the last place of this time away
      const timed = preset && preset.timed && !isRefund && time;
      if (timed && time > at && ((await timesTaken(presetId))[time] || 0) >= preset.slots) { setTime(''); throw new Error(sayTime(time) + ' is full by now. Choose another time.'); }
      order = did(W.orders, await add(W.orders, [""")
rep("note ? ctl(F.oNote, 2, note) : null]));","note ? ctl(F.oNote, 2, note) : null, timed ? ctl(F.oTime, 16, time + ':00') : null]));")
rep("preset: (rel(o[F.oPreset])[0] || {}).name || '', lines,","preset: (rel(o[F.oPreset])[0] || {}).name || '', time: String(o[F.oTime] || '').slice(0, 16), lines,")
rep("""' : 'RM ' + p.feeAmt) + ')' : ''}</option>)}
          </select>)}
""","""' : 'RM ' + p.feeAmt) + ')' : ''}</option>)}
          </select>)}
        {preset && preset.timed && !isRefund && <button onClick={() => openTimes(preset)} disabled={readOnly || !!busy || screen === 'receipt'} title="Preset Time" className={chip + ' whitespace-nowrap'}>🕑 {time ? sayTime(time) : '--:--'}</button>}
""") if "' : 'RM ' + p.feeAmt) + ')' : ''}</option>)}\n          </select>)}\n" in t else rep("""p.feeAmt) + ')' : ''}</option>)}
          </select>)}
""","""p.feeAmt) + ')' : ''}</option>)}
          </select>)}
        {preset && preset.timed && !isRefund && <button onClick={() => openTimes(preset)} disabled={readOnly || !!busy || screen === 'receipt'} title="Preset Time" className={chip + ' whitespace-nowrap'}>🕑 {time ? sayTime(time) : '--:--'}</button>}
""")
rep("""  if (modal && modal.type === 'lots') modalEl =""","""  if (modal && modal.type === 'times') {
    const week = timesOf(modal.preset, new Date()), day = week.find((d) => d.day === modal.day) || week.find((d) => d.times.length) || week[0], taken = modal.taken || {};
    modalEl = modalBox('Time for ' + modal.preset.name, (<>
      {modal.why && <div className="px-4 py-2 text-sm text-amber-800 bg-amber-50">{modal.why}</div>}
      {modal.loading ? <div className="p-4 text-sm text-slate-400">Loading…</div> : modal.taken && (<>
        <div className="p-3 border-b flex flex-wrap gap-2">
          {week.map((d) => <button key={d.day} onClick={() => setModal({ ...modal, day: d.day })} disabled={!d.times.length} className={'px-2 py-1.5 rounded border text-xs disabled:opacity-40 ' + (d === day ? 'bg-[#714B67] text-white' : 'bg-white')}>{d.name + ' ' + d.day.slice(8) + '/' + d.day.slice(5, 7)}</button>)}</div>
        <div className="p-3 overflow-y-auto flex flex-wrap gap-2">
          {!day.times.length && <div className="text-sm text-slate-500">No time is free on the next seven days. Look at the days and hours of this preset.</div>}
          {day.times.map((at) => { const full = (taken[at] || 0) >= modal.preset.slots; return (
            <button key={at} onClick={() => { setTime(at); setModal(null); }} disabled={full} title={(taken[at] || 0) + ' of ' + modal.preset.slots + ' orders'}
              className={'px-3 py-2 rounded-lg border text-sm font-mono disabled:opacity-40 disabled:line-through ' + (at === time ? 'bg-[#714B67] text-white' : 'bg-white')}>{at.slice(11)}{full ? ' full' : ''}</button>); })}</div></>)}</>));
  }
  if (modal && modal.type === 'lots') modalEl =""")
rep("[String(o.date || '').slice(0, 16), o.customer,","[String(o.date || '').slice(0, 16), o.time && '🕑 ' + sayTime(o.time), o.customer,")
rep("""<div className="text-xs text-slate-400">{t.at}</div>""","""<div className="text-xs text-slate-400">{t.at}{t.time ? ' · 🕑 ' + sayTime(t.time) : ''}</div>""")
rep("{s.preset && <div className=\"text-center\">{s.preset}</div>}","{s.preset && <div className=\"text-center\">{s.preset}{s.time ? ': ' + sayTime(s.time, s.date) : ''}</div>}")
rep("// a shop before it is read\n","""// '08:30' in minutes after midnight
function minutes(text, none) { return text ? num(String(text).slice(0, 2)) * 60 + num(String(text).slice(3, 5)) : none; }
// the times of a preset, today and the six days after it: from its first to its last time, every so many minutes, and only what is still to come
function timesOf(p, now) {
  return [0, 1, 2, 3, 4, 5, 6].map((i) => {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i), at = (d.getDay() + 6) % 7, times = [];
    if (p.every > 0 && (!p.days.length || p.days.includes(at))) for (let m = p.from; m <= p.to; m += p.every) {
      const t = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, m);
      if (t >= now) times.push(stamp(t).slice(0, 16));
    }
    return { day: stamp(d).slice(0, 10), name: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][at], times };
  });
}
// a shop before it is read
""")
open('work-pos/r1/new9.jsx','w').write(t); print(len(src),len(t))
t=open('work-pos/r1/new9.jsx').read()
rep("{preset && preset.timed && !isRefund && <button onClick={() => openTimes(preset)} disabled={readOnly || !!busy || screen === 'receipt'}","{preset && preset.timed && !isRefund && screen !== 'receipt' && <button onClick={() => openTimes(preset)} disabled={readOnly || !!busy}")
open('work-pos/r1/new9b.jsx','w').write(t)
