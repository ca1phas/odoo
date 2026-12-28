// One flow, run as numbered steps that check themselves.
// results/<tag>.jsonl: every step with what was seen · state/<flow>.json: what the steps made (S) · made/<tag>.jsonl: every record the browser added
const fs = require('fs'), path = require('path');
const LABEL = { crm: 'CRM', sales: 'SALES', pos: 'POS', purchase: 'PURCHASE', wms: 'WMS', mrp: 'MRP', service: 'SVC', finance: 'FIN', hr: 'HR', project: 'PRJ', master: 'MASTER', extra: 'NEW', dev: 'DEV' };
module.exports = (L, getApi) => {
  const R = L.ROOT, norm = L.norm, short = (v, n = 160) => { const s = typeof v === 'string' ? v : v instanceof RegExp ? String(v) : JSON.stringify(v) ?? String(v); return norm(s).slice(0, n); };
  const numbers = v => (String(v ?? '').replace(/\u00a0/g, ' ').replace(/(\d),(?=\d{3})/g, '$1').match(/-?\s?\d+(\.\d+)?/g) || []).map(x => parseFloat(x.replace(/\s/g, '')));
  const num = v => { if (typeof v === 'number') return v; const a = numbers(v); return a.length === 1 ? a[0] : NaN; };
  const day = v => { const s = String(v ?? ''); let m = s.match(/(\d{4})-(\d\d)-(\d\d)/); if (m) return `${m[1]}-${m[2]}-${m[3]}`; m = s.match(/(\d\d)\/(\d\d)\/(\d{4})/); return m ? `${m[3]}-${m[2]}-${m[1]}` : ''; };
  // is what was seen what was wanted? number: to half a cent · RegExp · function · 'YYYY-MM-DD' against any date text · '' = empty · list = every part is in it · text = the same text
  function same(got, want, tol = 0.0051) {
    if (typeof want === 'function') return !!want(got);
    if (want instanceof RegExp) return want.test(norm(got));
    if (Array.isArray(want)) return want.every(w => norm(got).toLowerCase().includes(norm(w).toLowerCase()));
    if (typeof want === 'number') { const n = num(got); return !isNaN(n) && Math.abs(n - want) < tol; }
    if (want === '' || want === null) return norm(got) === '';
    if (/^\d{4}-\d\d-\d\d$/.test(want)) return day(got) === want;
    if (typeof want === 'boolean') return (got === 'on' || got === true) === want;
    if (norm(got) === norm(want)) return true;
    return /^-?[\d,]*\.?\d+$/.test(norm(want)) && same(got, num(want), tol);
  }
  class Checks {
    constructor(ems) { this.ems = ems; this.list = []; this.notes = []; }
    put(label, pass, got, want) { this.list.push({ label: String(label), pass: !!pass, got: short(got), want: short(want, 120) }); return !!pass; }
    eq(label, got, want, tol) { return this.put(label, same(got, want, tol), got, typeof want === 'function' ? 'the rule in the script' : want); }
    ok(label, cond, got = cond) { return this.put(label, cond, got, 'true'); }
    has(label, got, part) { return this.put(label, norm(typeof got === 'string' ? got : JSON.stringify(got)).toLowerCase().includes(norm(part).toLowerCase()), got, `contains "${part}"`); }
    not(label, got, part) { return this.put(label, !norm(typeof got === 'string' ? got : JSON.stringify(got)).toLowerCase().includes(norm(part).toLowerCase()), got, `without "${part}"`); }
    saw(text) { this.notes.push(short(text, 400)); }
    // the answer of ems.submit / save / create / edit / press. A press that did nothing at all, or whose window never closed, is not saved
    saved(label, r) { return this.put(label, r && r.ok !== false && !r.silent && !(r.errors || []).length, [r && r.ok, ...(r && r.silent ? ['no proof: nothing happened, or no answer came'] : []), ...(r && r.errors || []), ...(r && r.messages || [])].join(' · '), 'saved'); }
    // refused needs proof. With words: they stand in an error, a message or the window (not in the field names of a form that opened). Without: an error, a message that says no, or ok === false from the form or the server
    refused(label, r, rx) {
      r = r || {}; const errs = (r.errors || []).filter(Boolean), msgs = (r.messages || []).filter(Boolean), t = [...errs, ...msgs, r.window || ''].filter(Boolean).join(' · '), said = [...errs, ...msgs, r.form ? '' : r.window || ''].filter(Boolean).join(' · '), stored = r.ok === true && !('pressed' in r);
      const no = /cannot|can't|could not|unable|not (allowed|possible|permitted|valid|saved|found)|no permission|\bmust\b|required|please (fill|enter|select|choose|correct)|fail|error|invalid|already|refus|denied|duplicate|不|无法|無法|失败|失敗|错误|錯誤|请|請/i;
      const proof = !stored && (rx ? rx.test(said) : errs.length > 0 || r.ok === false && !r.silent || msgs.some(m => no.test(m)));
      return this.put(label, proof, (stored ? 'SAVED ' : proof ? 'refused: ' : 'NO PROOF of a refusal: ') + (t || 'no error, no message, no window text') + (!proof && r.calls && r.calls.length ? ' · calls: ' + r.calls.join(', ') : ''), 'refused' + (rx ? ' ' + rx : ''));
    }
    // what the open form shows:            await c.form({'Status':'Purchase Order','Total':830})
    async form(want, opts) {
      const read = async () => { const g = {}; for (const f of Object.keys(want)) g[f] = await this.ems.value(f, opts); return g; }; let g = await read();
      // before the screen is called wrong, the app is loaded fresh once (only on a record page: a form that is being filled stays as it is)
      if (!Object.entries(want).every(([f, w]) => same(g[f], w)) && /\/row\//.test(this.ems.page.url()) && !(await this.ems.page.locator('.workSheetNewRecord:visible, .hap-modal:visible, .mdModal:visible').count()) && !(await this.ems.editing())) { await this.ems.reload(true); g = await read(); }
      for (const [f, w] of Object.entries(want)) this.eq(f, g[f], w);
    }
    // what is stored:                       await c.rec('Orders', id, {'Status':'Sales Order'})
    async rec(ws, id, want) { const g = await getApi().get(ws, id, Object.keys(want)); for (const [f, w] of Object.entries(want)) this.eq(f, g[f], w); return g; }
    // the same, but wait for it:            await c.until('Orders', id, {'Status':'Sales Order'}, 60)
    async until(ws, id, want, secs = 60) {
      const t0 = Date.now(); let g = {};
      do { g = await getApi().get(ws, id, Object.keys(want)).catch(e => ({ _err: String(e) })); if (Object.entries(want).every(([f, w]) => same(g[f], w))) break; await L.sleep(1500); } while (Date.now() - t0 < secs * 1000);
      for (const [f, w] of Object.entries(want)) this.eq(f, g[f], w); const s = Math.round((Date.now() - t0) / 1000); if (s > 3) this.saw(`after ${s} s`); return g;
    }
    // lines of a table or related records, in any order: await c.lines('Orders', id, 'Order Lines', [{'Product':'…','Quantity':2}], {exact:true, secs:30})
    async lines(ws, id, field, want, { exact = true, secs = 0 } = {}) {
      const cols = [...new Set(want.flatMap(Object.keys))]; const t0 = Date.now(); let rows, left;
      do { rows = await getApi().related(ws, id, field, cols); const pool = [...rows]; left = []; for (const w of want) { const i = pool.findIndex(r => Object.entries(w).every(([f, x]) => same(r[f], x))); if (i < 0) left.push(w); else pool.splice(i, 1); } if (!left.length && (!exact || rows.length === want.length)) break; await L.sleep(1500); } while (Date.now() - t0 < secs * 1000);
      const txt = rows.slice(0, 12).map(r => cols.map(f => r[f]).join(' | ')).join(' ; ');
      if (left.length) this.put(field, false, txt || 'no lines', left); else if (exact && rows.length !== want.length) this.put(field, false, `${rows.length} lines: ${txt}`, `${want.length} lines`); else this.put(field, true, txt, `${want.length} lines`);
      return rows;
    }
  }
  class Flow {
    constructor(tag, id, run, ems, log, round = 0) {
      const mod = tag.replace(/\d*[a-z]?$/, '') in LABEL ? tag.replace(/\d*[a-z]?$/, '') : tag; this.tag = tag; this.mod = mod; this.id = id; this.ems = ems; this.log = log; this.round = round; const dir = round ? path.join(R, 'rounds', String(round)) : R; if (round) fs.mkdirSync(path.join(dir, 'state'), { recursive: true });
      this.res = round ? path.join(dir, mod + '.jsonl') : ems.resFile; this.file = path.join(dir, 'state', id + '.json');
      const F = JSON.parse(fs.readFileSync(path.join(R, 'flows', mod + '.json'))).flows.find(f => f.id === id); if (!F) throw new Error(`No flow ${id} in flows/${mod}.json`); this.flow = F;
      this.st = fs.existsSync(this.file) ? JSON.parse(fs.readFileSync(this.file)) : { run: 0, runs: {} }; if (!this.st.run) this.st.run = 1; if (run === 'new') this.st.run = Math.max(this.st.run, ...Object.keys(this.st.runs).map(Number)) + (Object.keys(this.st.runs).length ? 1 : 0);
      this.run = this.st.run; const store = this.st.runs[this.run] = this.st.runs[this.run] || {}; const keep = () => this.keep();
      this.S = new Proxy(store, { set(o, k, v) { o[k] = v; keep(); return true; }, deleteProperty(o, k) { delete o[k]; keep(); return true; } }); this.keep();
      this.done = {}; if (fs.existsSync(this.res)) for (const l of fs.readFileSync(this.res, 'utf8').split('\n')) if (l) { const r = JSON.parse(l); if (r.flow === id && r.run === this.run) this.done[r.no] = r.result; }
      this.count = {};
    }
    keep() { fs.writeFileSync(this.file, JSON.stringify(this.st, null, 1)); }
    // the mark of this run: '' in the first, 'r2' when the tester runs a flow again, 'x3' in round 3 of the machine ('x3b' the second time)
    get mark() { return this.round ? 'x' + this.round + (this.run > 1 ? String.fromCharCode(96 + Math.min(this.run, 26)) : '') : this.run > 1 ? 'r' + this.run : ''; }
    // the name of a record of this run:  T.name('office chairs') → "TEST 26DEC CRM office chairs", in round 3 "TEST 26DEC CRM x3 office chairs"
    name(s) { return `TEST 26DEC ${LABEL[this.mod]} ${this.mark ? this.mark + ' ' : ''}${s}`; }
    // a short unique code that stays the same in this run:  T.code('barcode', 13, '0123456789')
    code(key, n = 5, set = 'ABCDEFGHJKLMNPQRSTUVWXYZ') { const k = 'code_' + key; if (!this.S[k]) { let s = ''; while (s.length < n) s += set[Math.floor(Math.random() * set.length)]; this.S[k] = s; } return this.S[k]; }
    // a day in app time:  T.day(7) → '2027-01-02'
    day(plus = 0) { return new Date(Date.now() + 8 * 3600e3 + plus * 864e5).toISOString().slice(0, 10); }
    // the owner's own e-mail address, the only one a test may write to (flows E2E-NEW-31 and later). Never print it, never write it into a script.
    get mail() { return JSON.parse(fs.readFileSync(path.join(R, 'own.json'))).mail; }
    // something an earlier step had to make
    need(k) { if (this.S[k] === undefined || this.S[k] === '' || this.S[k] === null) { const e = new Error(`"${k}" is missing: the step that makes it did not work`); e.blocked = true; throw e; } return this.S[k]; }
    // what another flow made (its last run)
    // A repeat that stands for itself sets S.alone = true (E2E-WMS-01: its new warehouses are closed at its end): the other flows then go on with what the first test made.
    from(id) {
      const last = f => { const o = JSON.parse(fs.readFileSync(f)); return o.runs[o.run] || {}; }, g = path.join(R, 'rounds', String(this.round), 'state', id + '.json'), f = path.join(R, 'state', id + '.json');
      if (this.round && fs.existsSync(g)) { const s = last(g); if (!s.alone || !fs.existsSync(f)) return s; }
      if (!fs.existsSync(f)) { const e = new Error(`${id} has not been run yet`); e.blocked = true; throw e; } return last(f);
    }
    write(no, result, x = {}) {
      const s = this.flow.steps.find(q => q.no === no); if (!s) throw new Error(`${this.id} has no step ${no}`);
      const at = new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 19).replace('T', ' ');
      fs.appendFileSync(this.res, JSON.stringify({ at, tag: this.tag, flow: this.id, run: this.run, no, result, seen: x.seen || '', checks: x.checks || [], note: x.note || '', shot: x.shot || '', secs: x.secs || 0 }) + '\n');
      this.done[no] = result; this.count[result] = (this.count[result] || 0) + 1;
    }
    // one step of the flow.  await T.step(3, async c => { … c.eq('Total', …, 830) … }, {limit:120, again:true})
    async step(no, fn, { limit = 150, again = false } = {}) {
      if (this.upto && no > this.upto) return 'later';
      if (this.done[no] === 'pass' && !again) { this.log(`${no} passed before, not done again`); return 'pass'; }
      const c = new Checks(this.ems), t0 = Date.now(); let err = null, late = false;
      try { await Promise.race([fn(c), new Promise((_, x) => setTimeout(() => { late = true; x(new Error(`not finished after ${limit} s`)); }, limit * 1000))]); } catch (e) { err = e; }
      // the page of the browser can die (memory of the machine, not the app): a new page, and the step once more, twice in a flow at most. A step looks itself what it has made already
      if (err && !late && /Page crashed|Target crashed|browser has been closed/i.test(String(err.message || err)) && (this.died = (this.died || 0) + 1) < 3) { this.log(`${no}: the page of the browser died (${String(err.message).split('\n')[0].slice(0, 60)}), done once more on a new page`); await this.ems.newPage(); this.ems.hops = 0; return this.step(no, fn, { limit, again }); }
      const secs = Math.round((Date.now() - t0) / 1000), bad = c.list.filter(k => !k.pass);
      const result = err ? (err.blocked ? 'blocked' : bad.length ? 'fail' : 'error') : bad.length ? 'fail' : c.list.length ? 'pass' : 'error';
      const shot = path.basename(await this.ems.shot(`${this.id}-r${this.run}-${no}`).catch(() => ''));
      const seen = [...c.list.map(k => `${k.label}: ${k.got}${k.pass ? '' : ` (wanted ${k.want})`}`), ...c.notes].join('; ').slice(0, 900), e1 = err ? String(err.message || err).split('\n').slice(0, 3).join(' ').slice(0, 420) : !c.list.length ? 'the step checked nothing' : '';
      this.write(no, result, { seen, checks: c.list, note: e1, shot, secs });
      this.log(result === 'pass' ? `${no} pass ${secs}s | ${seen.slice(0, 230)}` : `${no} ${result.toUpperCase()} ${secs}s | ${bad.map(k => `${k.label}: got "${k.got}" wanted "${k.want}"`).join('; ').slice(0, 700)}${e1 ? ' | ' + e1 : ''} | shots/${this.tag}/${shot}`);
      if (late) { await this.ems.newPage(); const e = new Error('part stopped: a step did not end in time, the page was opened anew'); e.stop = true; throw e; }
      return result;
    }
    // a step that cannot be done here, with the reason
    skip(no, why) { this.write(no, 'skip', { note: why }); this.log(`${no} skipped: ${why}`); }
    // a step judged by looking (a picture, a print): T.judge(5, true, 'what I saw')
    judge(no, good, seen) {
      if (this.round) { this.write(no, 'looked', { note: 'judged by the eye in the first test, not repeated' }); return; }
      this.write(no, good ? 'pass' : 'fail', { seen, note: 'judged by looking' }); this.log(`${no} ${good ? 'pass' : 'FAIL'} (looked) | ${short(seen)}`);
    }
    summary() { const n = this.flow.steps.map(s => s.no), c = {}; n.forEach(k => { const r = this.done[k] || 'open'; (c[r] = c[r] || []).push(k); }); return `${this.id} run ${this.run}: ` + Object.entries(c).map(([k, v]) => `${v.length} ${k}${k === 'pass' ? '' : ' (' + v.join(',') + ')'}`).join(', '); }
  }
  return { Flow, Checks, same, num, day };
};
