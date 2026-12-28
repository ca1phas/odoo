import React, { useState, useEffect, useRef } from 'react';
import Icon from '../../ui/Icon.js';
import { callWs, currentUser, pushUniqueId } from './hap';
import { W, F, K } from './till/names';
import { R, mapTaxes, ratesOf, lineSums, groupsOf, shareLines, discountBack, comboPieces, comboPrices, taxParts, taxTotals, toStep, payState, askFor, priceOf } from './till/sums';
import { json, rel, ids, one, keys, filled, num, setOf, upFrom, ctl, kept, keep, stamp, initials, inOrder, picture, underParents, pause, waitFor } from './till/basics';
import { qrPath } from './till/qr';
import { clock, date as sayDate, datetime as sayMoment } from '../../hap/format.js';
import './till.css';

// The register. It sells as the shop's real till does, the script in the field "Terminal Cashier Screen" of POS Terminals: the functions
// between "reading and writing" and "UI" are that script's own, copied as they are (its names, sums and helpers are in ./till), so that
// both offer the same products at the same prices and save the same order. Change them there first, then here. The screens below "UI" are
// this view's own; only the windows for variants, combos and lots are the script's. `terminal` is the full workbench row (GetRowDetail
// rowData + rowid) picked on the terminal picker screen.
function Till({ terminal, onBack, visible, readOnly: ro, order: handed, onTaken, go }) {
  const fd = terminal || {};
  const fval = (id) => fd[id] || '';
  const recordId = fd.rowid || '';
  const configId = one(fval(F.wbConfig));
  const wbCustomer = rel(fval(F.wbCustomer))[0] || null;
  const wbPresetId = one(fval(F.wbPreset));
  const [unpaid, setUnpaid] = useState(null);                                   // an order saved earlier and left unpaid, handed over to be paid: {id, name, customer, note, refused: the server said no before}
  const readOnly = !!ro || !!unpaid;                                            // it is paid as it stands

  const [boot, setBoot] = useState({ loading: true, error: '' });
  const [shop, setShop] = useState(null);                                       // everything `load` read
  const [session, setSession] = useState(null);                                 // {id, name, state, count, total}
  const [cart, setCart] = useState([]);
  const [refundOf, setRefundOf] = useState(null);                               // {id, name, sent: on MyInvois, position, list, discounts}
  const [discount, setDiscount] = useState(null);                               // on the whole sale: {value, type: 'percent' | 'fixed'}
  const [listPick, setListPick] = useState(null);                               // a price list the cashier chose; null: none chosen
  const [sel, setSel] = useState(null);
  const [mode, setMode] = useState('qty');
  const [buf, setBuf] = useState('');
  const [tab, setTab] = useState('');
  const [search, setSearch] = useState('');
  const [customer, setCustomer] = useState(null);
  const [presetId, setPresetId] = useState('');
  const [time, setTime] = useState('');                                         // when the order must be ready, 'YYYY-MM-DD HH:MM': a preset with orders by time asks for it
  const [screen, setScreen] = useState('products');
  const [pays, setPays] = useState([]);
  const [paySel, setPaySel] = useState(null);
  const [payBuf, setPayBuf] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState('');
  const [result, setResult] = useState(null);
  const [modal, setModal] = useState(null);
  const [toast, setToast] = useState('');
  const [parked, setParked] = useState([]);
  const [started, setStarted] = useState(false);
  const scanRef = useRef({ buf: '', t: 0 });
  const wbRef = useRef({ status: '', cart: '' });
  const whoRef = useRef('');                                                    // the customer asked for last: an earlier answer that comes late is dropped
  const cartKey = 'pos-cart-' + (recordId || 'new');
  const undoKey = 'pos-undo-' + (recordId || 'new'), parkKey = 'pos-parked-' + (recordId || 'new');
  const me = currentUser();

  // The order that was left on the screen comes back, or a new one starts as the terminal says.
  useEffect(() => {
    setParked(kept(parkKey) || json(fval(F.wbParked), []) || []);
    const c = kept(cartKey);
    if (c && Array.isArray(c.cart) && c.cart.length) {
      setCart(c.cart); setRefundOf(c.refundOf || null); setDiscount(c.discount || null); setPresetId(c.presetId || ''); setTime(c.time || ''); setNote(c.note || '');
      if (c.customer) loadCustomer(c.customer.id, c.customer.name);
      setListPick(c.listPick === undefined ? null : c.listPick);
    } else freshOrder();
    setStarted(true);
  }, []);
  useEffect(() => { if (started && !unpaid) keep(cartKey, { cart, refundOf, discount, presetId, time, note, listPick, customer: customer && { id: customer.id, name: customer.name } }); }, [started, cart, refundOf, discount, presetId, time, note, listPick, customer]);
  useEffect(() => { load(); }, [configId]);
  // Coming back to the register (e.g. after opening a session) picks up the current session.
  const seenRef = useRef(false);
  useEffect(() => { if (!visible) return; if (seenRef.current && !boot.loading) refreshSession(); seenRef.current = true; }, [visible]);
  // An order handed over by another page: a sale to refund, or an order left unpaid. One that was handed over before and not paid makes room.
  useEffect(() => {
    if (!handed || boot.loading || boot.error || busy) return;
    if (unpaid) { clearOrder(); return; }
    onTaken();
    if (cart.length) { setToast('Finish, park or clear the order on the screen first.'); return; }
    if (handed.kind === 'pay') { pickUnpaid(handed); return; }
    setModal({ type: 'orders', q: handed.name, list: [] });
    pickRefund(handed);
  }, [handed, boot.loading, busy, unpaid]);
  useEffect(() => { if (toast) { const t = setTimeout(() => setToast(''), 3500); return () => clearTimeout(t); } }, [toast]);
  // The terminal record's own fields follow the screen, a moment later.
  useEffect(() => {
    if (!recordId || readOnly || boot.loading) return undefined;
    const t = setTimeout(() => {
      const status = !selling ? K.wbClosed : cart.length ? K.wbBusy : K.wbOpen;
      const text = cart.length ? JSON.stringify({ refundOf: refundOf ? refundOf.name : '', lines: goods.map((l) => ({ product: l.name, qty: l.qty, price: l.price, disc: l.disc, lots: (l.lots || []).map((x) => x.name) })) }) : '';
      const todo = [];
      if (status !== wbRef.current.status) todo.push(ctl(F.wbStatus, 11, JSON.stringify([status])));
      if (text !== wbRef.current.cart) todo.push(ctl(F.wbCart, 2, text));
      if (!todo.length) return;
      wbRef.current = { status, cart: text };
      updateWb(todo);
    }, 1500);
    return () => clearTimeout(t);
  }, [cart, session, boot.loading]);

  // ---------- reading and writing ----------
  const api = callWs;
  const called = (id) => (Object.keys(W).find((k) => W[k] === id) || id).replace(/([A-Z])/g, ' $1').toLowerCase();
  const refused = (what, id, r) => new Error(r && r.resultCode === 7 ? 'You do not have the right to do this (' + called(id) + '). Ask an administrator.' : what + ' ' + called(id) + ' failed (code ' + (r && r.resultCode) + ').');
  // Every record with every field: getType 7 is what the form's own record picker asks for. The plain list leaves fields out.
  async function rows(worksheetId, filterControls, keyWords, most) {
    // the word search looks at five words at most: the words after them are looked for among the records that the first five bring
    const words = String(keyWords || '').split(/\s+/).filter(Boolean);
    if (words.length > 5) {
      const first = await rows(worksheetId, filterControls, words.slice(0, 5).join(' '));
      return first.length ? rows(worksheetId, [{ controlId: 'rowid', dataType: 2, spliceType: 1, filterType: 2, values: first.map((r) => r.rowid) }], words.slice(5).join(' '), most) : [];
    }
    let out = [], page = 1;
    while (page < 21) {
      const r = await api('GetFilterRows', { worksheetId, pageSize: most || 500, pageIndex: page, searchType: 1, status: 1, getType: 7, keyWords: keyWords || '',
        filterControls: filterControls || [], sortControls: most ? [{ controlId: 'ctime', datatype: 16, isAsc: false }] : [] });
      if (!r || r.resultCode !== 1) throw refused('Reading', worksheetId, r);
      out = out.concat(r.data || []);
      if (most || !r.data || r.data.length < 500) break;
      page++;
    }
    return out;
  }
  const relEq = (controlId, id) => [{ controlId, dataType: 29, spliceType: 1, filterType: 24, values: Array.isArray(id) ? id : [id] }];
  const optEq = (controlId, option) => [{ controlId, dataType: 11, spliceType: 1, filterType: 2, values: [option] }];
  async function record(worksheetId, rowId) {
    const r = await api('GetRowDetail', { worksheetId, rowId, getType: 1 });
    return { row: r && r.resultCode === 1 ? json(r.rowData, {}) || {} : {}, allowEdit: !!(r && r.allowEdit) };
  }
  async function detail(worksheetId, rowId) { return (await record(worksheetId, rowId)).row; }
  async function add(worksheetId, controls) {
    const r = await api('AddWorksheetRow', { worksheetId, rowStatus: 1, receiveControls: controls.filter(Boolean),
      pushUniqueId: pushUniqueId() });
    if (!r || r.resultCode !== 1 || !r.data || !r.data.rowid) throw refused('Saving to', worksheetId, r);
    return r.data;
  }
  async function update(worksheetId, rowId, controls, more) {
    const r = await api('UpdateWorksheetRow', { worksheetId, rowId, newOldControl: controls, ...(more || {}) });
    if (!r || r.resultCode !== 1) throw refused('Saving to', worksheetId, r);
    return r.data;
  }
  async function updateWb(controls) { try { await update(W.workbench, recordId, controls); } catch (e) { /* the sale does not wait for it */ } }

  async function load() {
    setBoot({ loading: true, error: '' });
    try {
      if (!configId) throw new Error('Pick a POS Configuration on this terminal record first.');
      const { row: cfg, allowEdit: manager } = await record(W.configs, configId);
      if (!cfg.rowid) throw new Error('The linked POS Configuration was not found or you cannot see it.');
      const on = (id) => cfg[id] === '1';
      if (!on(F.cfgActive) && !one(cfg[F.cfgSession])) throw new Error('The shop ' + cfg[F.cfgName] + ' is switched off. Tick Active on its Point of Sale to sell here again.');
      const none = () => [], unread = [];                                        // unread: what this person may not read, and what that leaves out
      const look = async (ws, id, what) => { if (!id) return {}; const d = await detail(ws, id).catch(() => ({})); if (!d.rowid && !unread.includes(what)) unread.push(what); return d; };
      const PACKS = 'the barcodes of packs, so a pack cannot be scanned';
      const PLACE = "this shop's stock location, so serial numbers of other shops are offered too";
      const [pms, vars, prods, taxRows, ctcs, prs, cbs, cis, rls, cats, tabRows, listRows, company, rounding, opType, valueRows, packRows, unitRows] = await Promise.all([
        rows(W.methods), rows(W.variants), rows(W.products), rows(W.taxes), rows(W.contacts), rows(W.presets), rows(W.combos), rows(W.comboItems),
        rows(W.rules), rows(W.categs), rows(W.tabs).catch(none), rows(W.pricelists),
        look(W.companies, one(cfg[F.cfgCompany]), 'the company, so its name and tax number are not on the receipt'),
        on(F.cfgRoundOn) && one(cfg[F.cfgRound]) ? detail(W.roundings, one(cfg[F.cfgRound])) : null,
        look(W.opTypes, one(cfg[F.cfgOpType]), PLACE),
        rows(W.values).catch(none),
        ...[W.packs, W.units].map((ws) => rows(ws).catch(() => { if (!unread.includes(PACKS)) unread.push(PACKS); return []; }))]);
      if (rounding && !num(rounding[F.rmStep])) throw new Error('The rounding method of this Point of Sale could not be read.');
      const source = await look(W.locations, one(opType[F.opSource]), PLACE);
      refreshSession();

      const taxes = {};
      taxRows.forEach((t) => { taxes[t.rowid] = { name: t[F.tName] || '', rate: num(t[F.tAmount]), percent: keys(t[F.tKind])[0] === K.tPercent, seq: num(t[F.tSeq]),
        included: keys(t[F.tIncluded])[0] === K.tIncluded, active: t[F.tActive] === '1', positions: ids(t[F.tPositions]), replaces: ids(t[F.tReplaces]) }; });
      const parents = {};
      cats.forEach((c) => { parents[c.rowid] = one(c[F.catParent]); });

      // the tabs: POS categories, a category inside another under it; without any, the products' own categories
      const tabs = {}, tabUp = {};
      tabRows.filter((t) => t[F.tabActive] === '1').forEach((t) => { tabs[t.rowid] = { id: t.rowid, name: t[F.tabName] || '', seq: num(t[F.tabSeq]), parent: one(t[F.tabParent]), color: '' }; });
      Object.keys(tabs).forEach((t) => { if (!tabs[tabs[t].parent]) tabs[t].parent = ''; tabUp[t] = tabs[t].parent; });
      const colors = await options(W.tabs, F.tabColor).catch(() => ({}));
      tabRows.forEach((t) => { if (tabs[t.rowid]) tabs[t.rowid].color = colors[keys(t[F.tabColor])[0]] || ''; });

      const tmpl = {};
      prods.forEach((p) => { tmpl[p.rowid] = p; });
      const values = {};                                                         // {a value on a product: its attribute, where it stands}
      valueRows.sort(inOrder(F.tvSeq)).forEach((x, i) => { values[x.rowid] = { of: (rel(x[F.tvAttr])[0] || {}).name || '', seq: i }; });
      const limit = on(F.cfgLimit) ? ids(cfg[F.cfgTabs]) : null;
      const products = {};
      vars.forEach((v) => {
        const t = tmpl[one(v[F.vTmpl])];
        if (!t) return;
        const categ = rel(t[F.pCateg])[0] || {}, track = keys(t[F.pTrack])[0], mine = ids(t[F.pTabs]).filter((x) => tabs[x]);
        products[v.rowid] = { id: v.rowid, tmplId: t.rowid, family: t[F.pName] || '', text: v[F.vText] || '',
          values: rel(v[F.vValues]).filter((x) => values[x.sid]).map((x) => ({ of: values[x.sid].of, seq: values[x.sid].seq, name: x.name || '' })), name: v[F.vDisplay] || t[F.pName] || '', code: v[F.vCode] || '', barcode: v[F.vBarcode] || '',
          price: filled(v[F.vPrice]) ? num(v[F.vPrice]) : num(t[F.pPrice]), extra: num(v[F.vExtra]), cost: num(v[F.vCost]) || num(t[F.pCost]), taxIds: ids(t[F.pTaxes]),
          path: upFrom(categ.sid || '', parents), categ: String(categ.name || 'Other').split('/').pop().trim(), tabs: mine,
          tracked: track === K.pSerial ? 'Serial' : track === K.pLots ? 'Lot' : '', isCombo: keys(t[F.pType])[0] === K.pCombo,
          sold: v[F.vActive] === '1' && v[F.vSale] === '1' && t[F.pActive] === '1' && t[F.pTill] === '1'
            && (!limit || mine.some((x) => upFrom(x, tabUp).some((y) => limit.includes(y)))) };
      });
      // combos: the choices of a combo product, each with its products in the order they were added
      const items = {}, choices = {}, combos = {};
      cis.sort((a, b) => String(a.ctime).localeCompare(String(b.ctime))).forEach((it) => { const slot = one(it[F.ciCombo]), pv = one(it[F.ciProduct]); if (!slot || !products[pv]) return;
        (items[slot] = items[slot] || []).push({ id: it.rowid, name: products[pv].name, productId: pv, extra: num(it[F.ciExtra]) }); });
      cbs.sort(inOrder(F.cbSeq)).forEach((c, i) => {
        const free = c[F.cbUpsell] === '1' ? 0 : filled(c[F.cbFree]) ? Math.max(0, num(c[F.cbFree])) : 1;
        if (items[c.rowid]) choices[c.rowid] = { id: c.rowid, name: c[F.cbName], at: i, base: num(c[F.cbPrice]), free, max: Math.max(1, free, num(c[F.cbMax])), items: items[c.rowid] };
      });
      Object.values(products).filter((p) => p.isCombo).forEach((p) => {
        const mine = ids(tmpl[p.tmplId][F.pCombos]);
        if (mine.length && mine.every((x) => choices[x])) combos[p.id] = mine.map((x) => choices[x]).sort((a, b) => a.at - b.at);
      });
      const catalog = Object.values(products).filter((p) => p.sold && (!p.isCombo || combos[p.id])).sort((a, b) => a.name.localeCompare(b.name));

      // the barcode of a pack: its product, and how many of the product's own unit are in it
      const size = {}, packs = {};
      unitRows.forEach((u) => { size[u.rowid] = num(u[F.unSize]); });
      packRows.forEach((b) => { const p = products[one(b[F.pbProduct])], own = p && size[one(tmpl[p.tmplId][F.pUnit])], inPack = size[one(b[F.pbUnit])];
        if (b[F.pbCode] && own && inPack) packs[String(b[F.pbCode]).trim()] = { productId: p.id, qty: Math.round(inPack / own * 1e6) / 1e6 }; });

      const allowed = ids(cfg[F.cfgMethods]), offered = ids(cfg[F.cfgLists]);
      const lists = listRows.filter((l) => l[F.liActive] === '1' && keys(l[F.liStatus])[0] !== K.liLoop && (!l[F.liCurrency] || l[F.liCurrency] === 'MYR'))
        .sort(inOrder(F.liSeq)).map((l) => ({ id: l.rowid, name: l[F.liName] || '' }));
      const moment = (v, end) => (!v ? '' : v.length > 16 ? v.slice(0, 19) : v.length > 10 ? v + (end ? ':59' : ':00') : v + (end ? ' 23:59:59' : ' 00:00:00'));
      const rules = rls.map((r) => {
        const how = keys(r[F.rCompute])[0], from = keys(r[F.rBase])[0], other = one(r[F.rBasePl]), up = how === K.rSurcharge;
        return { pricelist: one(r[F.rPricelist]), compute: how === K.rFixed ? 'fixed' : up ? 'markup' : 'discount',
          base: up ? (from === K.rBaseCost ? 'cost' : from === K.rBaseOther && other ? 'other' : 'list') : other ? 'other' : 'list', basePl: other,
          fixed: num(r[F.rFixed]), pct: R(up ? -num(r[F.rMarkup]) : num(r[F.rDisc])), round: num(r[F.rRound]), fee: num(r[F.rExtra]),
          minMargin: num(r[F.rMinMargin]), maxMargin: num(r[F.rMaxMargin]), minQty: num(r[F.rMinQty]), start: moment(r[F.rStart]), end: moment(r[F.rEnd], true),
          no: num(r[F.rNo]), tmpl: one(r[F.rTmpl]), variant: one(r[F.rVariant]), categ: one(r[F.rCateg]) };
      });
      const how = rounding && keys(rounding[F.rmHow])[0];
      setShop({
        id: configId, name: cfg[F.cfgName], manager, companyId: one(cfg[F.cfgCompany]), header: cfg[F.cfgHeader] || '', footer: cfg[F.cfgFooter] || '',
        company: { name: company[F.coName] || '', address: company[F.coAddress] || '', phone: company[F.coPhone] || '', email: company[F.coEmail] || '', website: company[F.coWebsite] || '',
          vat: company[F.coVat] || '', sst: company[F.coSst] || '', registration: company[F.coRegistration] || '', logo: picture(company[F.coLogo]), page: company[F.coSelf] === '1' ? company[F.coPage] || '' : '' },
        methods: pms.filter((m) => allowed.includes(m.rowid) && m[F.pmActive] === '1').sort(inOrder(F.pmSeq))
          .map((m) => ({ id: m.rowid, name: m[F.pmName], isCash: keys(m[F.pmType])[0] === K.pmCash, onAccount: keys(m[F.pmType])[0] === K.pmAccount, seq: num(m[F.pmSeq]) })),
        products, catalog, packs, combos, taxes, rules, tabs: Object.values(tabs).sort((a, b) => a.seq - b.seq || a.name.localeCompare(b.name)), tabUp,
        lists: offered.length ? lists.filter((l) => offered.includes(l.id) || l.id === one(cfg[F.cfgList])) : lists, list: one(cfg[F.cfgList]), position: one(cfg[F.cfgPosition]),
        rounding: rounding ? { step: num(rounding[F.rmStep]), how: how === K.rmUp ? 'UP' : how === K.rmDown ? 'DOWN' : 'HALF-UP', cashOnly: on(F.cfgRoundCash), name: rounding[F.rmName] } : null,
        feeProduct: products[one(cfg[F.cfgFeeProduct])] || null, discountProduct: products[one(cfg[F.cfgDiscProduct])] || null,
        priceControl: on(F.cfgPriceControl), stock: source[F.locPath] || '',
        presets: prs.filter((p) => ids(p[F.prConfigs]).includes(configId)).sort(inOrder()).map((p) => ({ id: p.rowid, name: p[F.prName], isReturn: p[F.prReturn] === '1', ident: keys(p[F.prIdent])[0] || '',
          fee: p[F.prFee] === '1', feePct: keys(p[F.prFeeType])[0] === K.prFeePct, feeAmt: num(p[F.prFeeAmt]), list: one(p[F.prPricelist]), position: one(p[F.prPosition]),
          timed: p[F.prTimed] === '1' && p[F.prReturn] !== '1', slots: num(p[F.prSlots]), every: num(p[F.prEvery]), days: keys(p[F.prDays]).map((k) => K.days.indexOf(k)), from: minutes(p[F.prFrom], 0), to: minutes(p[F.prTo], 1439) })),
        contacts: ctcs.map(asContact).sort((a, b) => a.name.localeCompare(b.name)), unread,
      });
      setBoot({ loading: false, error: '' });
      finishUndo();
    } catch (e) {
      setBoot({ loading: false, error: e.message || String(e) });
    }
  }
  // {option key: colour} of a dropdown
  async function options(worksheetId, controlId) {
    const r = await api('GetWorksheetInfo', { worksheetId, getTemplate: true });
    const c = (((r && r.template) || {}).controls || []).find((x) => x.controlId === controlId) || {};
    const out = {};
    (c.options || []).forEach((o) => { out[o.key] = o.color || ''; });
    return out;
  }
  function asContact(c) { return { id: c.rowid, name: c[F.cName] || '(no name)', phone: c[F.cPhone] || '', email: c[F.cEmail] || '', vat: c[F.cVat] || '', street: c[F.cStreet] || c[F.cStreet2] || '' }; }
  // The shop's session that is not closed yet: {id, name, state, count, total, expected}, or null.
  async function readSession() {
    const s = (await rows(W.sessions, relEq(F.sesConfig, configId))).filter((x) => keys(x[F.sesState])[0] !== K.sesClosed).sort((x, y) => String(y.ctime).localeCompare(String(x.ctime)))[0];
    const now = s ? { id: s.rowid, name: s[F.sesName], state: keys(s[F.sesState])[0], count: num(s[F.sesCount]), total: num(s[F.sesTotal]), expected: num(s[F.sesOpeningExpected]) } : null;
    setSession(now);
    return now;
  }
  async function refreshSession() { try { await readSession(); } catch (e) { setToast(e.message); } }
  // Sold on this customer's account in sessions that are not posted yet: the books know nothing of it so far. An order with its own invoice is in the books.
  async function soldOnAccount(id) {
    const open = (await rows(W.orders, relEq(F.oPartner, id).concat(optEq(F.oState, K.oPaid)))).filter((o) => !ids(o[F.oInvoice]).length);
    const paid = await Promise.all(open.map((o) => rows(W.payments, relEq(F.pyOrder, o.rowid))));
    return R([].concat(...paid).filter((p) => keys(p[F.pyType]).includes(K.pmAccount)).reduce((a, p) => a + num(p[F.pyAmount]), 0));
  }
  async function loadCustomer(id, name, street = (sh.contacts.find((c) => c.id === id) || {}).street) {
    whoRef.current = id;
    setCustomer({ id, name: name || '', list: '', position: '', owes: 0, limit: null, vat: '', street });
    setListPick(null);
    try {
      const d = await detail(W.contacts, id), list = rel(d[F.cPricelist])[0] || {}, position = rel(d[F.cPosition])[0] || {};
      const sold = await soldOnAccount(id).catch(() => 0);
      if (whoRef.current !== id) return;
      setCustomer({ id, name: d[F.cName] || name || '', list: list.sid || '', position: position.sid || '', positionName: position.name || '', vat: d[F.cVat] || '',
        phone: d[F.cPhone] || '', street: d[F.cStreet] || d[F.cStreet2] || '', owes: R(num(d[F.cOwes]) + sold), limit: num(d[F.cLimit]) > 0 ? num(d[F.cLimit]) : null });
    } catch (e) { setToast('Could not read the customer: their price list and taxes are not used. Choose them again.'); }
  }

  // ---------- the sale, worked out afresh each time the screen is drawn (till/sums.js) ----------
  const sh = shop || nothing();
  const preset = sh.presets.find((p) => p.id === presetId) || null;
  const isRefund = !!refundOf;
  const selling = !!session && session.state === K.sesInProgress;
  const mayPrice = !sh.priceControl || sh.manager;
  const money = (n) => 'RM ' + (Number(n) || 0).toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  // price list: the sale's own for a refund, the preset's, the cashier's choice, the customer's, the shop's
  const known = (id) => (id && sh.lists.some((l) => l.id === id) ? id : '');
  const listId = isRefund ? refundOf.list || '' : known(preset && preset.list) || (listPick !== null ? listPick : known(customer && customer.list) || known(sh.list));
  const listName = (sh.lists.find((l) => l.id === listId) || {}).name || '';
  // fiscal position: the sale's own for a refund, the preset's, the customer's, the shop's
  const position = isRefund ? refundOf.position || '' : (preset && preset.position) || (customer && customer.position) || sh.position;
  const now = stamp(new Date());
  const priceFor = (p, qty) => R(priceOf(listId, p, qty, sh.rules, now).price);
  // a combo costs nothing itself: what was chosen in it shares its price, each at its own taxes
  const inCombo = {};
  cart.filter((l) => l.picks).forEach((l) => {
    const p = sh.products[l.productId], kids = cart.filter((x) => x.comboParent === l.key);
    comboPrices(p ? priceFor(p, 1) : l.price, kids.map((x) => x.piece)).forEach((price, i) => { inCombo[kids[i].key] = price; });
  });
  function worked(l) {
    const p = sh.products[l.productId];
    const price = l.key in inCombo ? inCombo[l.key] : l.picks ? 0 : l.refundedLine || l.manualPrice || l.comboParent || !p ? l.price : priceFor(p, l.qty);
    const taxIds = l.refundedLine ? l.taxIds || (l.taxId ? [l.taxId] : []) : l.picks || !p ? [] : mapTaxes(p.taxIds, position, sh.taxes);
    const rates = l.refundedLine ? l.rates || { all: l.taxRate || 0, included: 0 } : ratesOf(taxIds, sh.taxes);
    return { ...l, price, taxIds, rates, sums: lineSums(price, l.qty, l.disc, rates) };
  }
  const goods = cart.map(worked);
  const sets = (withDiscounts) => groupsOf(goods.filter((l) => !l.isFee && !l.isTip).map((l) => ({ ids: l.taxIds, rates: l.rates, gross: lineSums(l.price, l.qty, withDiscounts ? l.disc : 0, l.rates).gross })));
  const shared = (kind, product, name, list) => list.map((g, i) => ({ key: kind + i, kind, productId: product.id, name, price: g.price, qty: 1, disc: 0, taxIds: g.ids, rates: g.rates, sums: lineSums(g.price, 1, 0, g.rates) }));
  const fees = !isRefund && preset && preset.fee && sh.feeProduct && preset.feeAmt ? shared('fee', sh.feeProduct, sh.feeProduct.name + (preset.feePct ? ' (' + preset.feeAmt + '%)' : ''), shareLines(sets(false), preset.feeAmt, preset.feePct ? 'percent' : 'fixed', 1)) : [];
  const taken = !isRefund && discount && sh.discountProduct ? shared('discount', sh.discountProduct, sh.discountProduct.name + (discount.type === 'percent' ? ' (' + discount.value + '%)' : ''), shareLines(sets(true), discount.value, discount.type, -1)) : [];
  // goods that come back take their share of the sale's discount back with them
  const given = !isRefund ? [] : (refundOf.discounts || []).map((d, i) => {
    const back = R(goods.filter((l) => !l.isFee && setOf(l.taxIds) === setOf(d.taxIds)).reduce((a, l) => a + l.sums.gross, 0));
    const x = discountBack(d.price, d.sold, back, d.left, Math.abs(back) >= d.open - 0.004);
    return { key: 'given' + i, kind: 'given', productId: d.productId, name: d.name, price: x.price, qty: x.qty, disc: 0, taxIds: d.taxIds, rates: d.rates, refundedLine: d.refundedLine, sums: lineSums(x.price, x.qty, 0, d.rates) };
  }).filter((l) => l.qty);
  const all = goods.concat(fees, taken, given);
  const totals = all.reduce((a, l) => ({ sub: R(a.sub + l.sums.sub), tax: R(a.tax + l.sums.tax), total: R(a.total + l.sums.total) }), { sub: 0, tax: 0, total: 0 });
  // what stands beside a line: a combo shows what is in it added up
  const shownFor = (l) => R(lineSums(l.price, l.qty, l.disc, l.rates).gross + (l.isComboParent ? goods.filter((x) => x.comboParent === l.key).reduce((a, x) => a + lineSums(x.price, x.qty, l.disc, x.rates).gross, 0) : 0));
  const moreFor = (piece) => { const more = piece ? R(piece.extra + (piece.free ? 0 : piece.base)) : 0; return more ? (more > 0 ? ' · + ' : ' · - ') + money(Math.abs(more)) : ''; };
  const lotsMissing = (l) => !!l.tracked && !l.refundedLine && (l.tracked === 'Serial' ? (l.lots || []).length !== Math.abs(l.qty) : !(l.lots || []).length);
  const lotProblem = goods.find(lotsMissing);
  const newKey = () => 'l' + Date.now() + Math.random().toString(36).slice(2, 7);

  // ---------- the order on the screen ----------
  const takesBack = !!preset && preset.isReturn && !isRefund;                    // Return Mode: everything on the order comes back
  const below = (l) => l.qty < 0 || Object.is(l.qty, -0);
  function tapProduct(p, n = 1) {
    if (readOnly) return;
    if (isRefund) { setToast('Finish or clear the refund first.'); return; }
    if (p.isCombo) { openCombo(p, null); return; }
    if (takesBack) n = -n;
    if (p.tracked) { openLots(p, null, n); return; }
    addLine(p, [], n);
  }
  function addLine(p, lots, n = 1) {
    const same = cart.find((l) => l.productId === p.id && !l.manualPrice && !l.disc && !l.comboParent && !l.isComboParent && !l.note && p.tracked !== 'Lot' && below(l) === n < 0);
    if (same) {
      setCart((prev) => prev.map((l) => (l.key === same.key ? { ...l, qty: R(l.qty + n), lots: (l.lots || []).concat(lots) } : l)));
      setSel(same.key);
    } else {
      const key = newKey();
      setCart((prev) => prev.concat([{ key, productId: p.id, name: p.name, price: p.price, qty: n, disc: 0, tracked: p.tracked, lots }]));
      setSel(key);
    }
    setBuf(''); setMode('qty');
  }
  // A product in several variants stands once among the products: its values are asked for.
  function tapFamily(list) {
    if (readOnly) return;
    if (isRefund) { setToast('Finish or clear the refund first.'); return; }
    setModal({ type: 'variant', name: list[0].family, list, picks: {} });
  }
  // A choice with one product is made already; a combo with nothing left to choose goes straight on the order.
  const picked = (picks, s) => Object.values(picks[s.id] || {}).reduce((a, n) => a + n, 0);
  function openCombo(p, line) {
    const slots = sh.combos[p.id] || [], picks = line ? line.picks : Object.fromEntries(slots.filter((s) => s.items.length === 1).map((s) => [s.id, { [s.items[0].id]: 1 }]));
    if (!line && slots.every((s) => s.items.length === 1 && s.max === 1)) { putCombo(p, picks, null); return; }
    setModal({ type: 'combo', product: p, picks, line });
  }
  function putCombo(p, picks, line) {
    const slots = sh.combos[p.id] || [], key = line ? line.key : newKey(), qty = line ? line.qty : takesBack ? -1 : 1;
    const kids = comboPieces(slots, picks).map((piece) => {
      const it = slots.find((s) => s.id === piece.slot).items.find((x) => x.id === piece.item), cp = sh.products[it.productId];
      return { key: newKey(), productId: it.productId, name: cp.name, price: 0, qty: qty * piece.each, each: piece.each, disc: line ? line.disc : 0, tracked: cp.tracked, lots: [], comboParent: key, comboItem: it.id, piece };
    });
    const combo = { ...(line || { key, productId: p.id, name: p.name, price: 0, qty, disc: 0, isComboParent: true, lots: [] }), picks };
    setCart((prev) => (line ? prev.filter((l) => l.comboParent !== key) : prev.concat([combo])).flatMap((l) => (l.key === key ? [combo].concat(kids) : [l])));
    setSel(key); setBuf(''); setMode('qty');
    const needs = kids.find((c) => c.tracked);
    if (needs) setToast('Pick the ' + (needs.tracked === 'Serial' ? 'serial number' : 'lot') + ' of ' + needs.name + ': select its line, then "Serials".');
  }
  // Only what is in this shop's stock location, or in a location inside it, can be handed over.
  async function openLots(p, lineKey, n = 1) {
    setModal({ type: 'lots', product: p, lineKey, qty: n, loading: true, list: [], q: '' });
    try {
      const [ls, held] = await Promise.all([rows(W.lots, relEq(F.lotProduct, p.id)), rows(W.quants, relEq(F.qProduct, p.id))]);
      const here = {}, used = {}, today = stamp(new Date()).slice(0, 10);
      held.forEach((b) => {
        const lot = one(b[F.qLot]), path = String(b[F.qPath] || ''), usage = String(b[F.qUsage] || '');
        const inside = sh.stock ? path === sh.stock || path.startsWith(sh.stock + '/') : usage.includes(K.qInternal) || usage.includes('Internal');
        if (lot && inside) here[lot] = R((here[lot] || 0) + num(b[F.qQty]));
      });
      const own = cart.find((l) => l.key === lineKey), back = own ? below(own) : n < 0;
      cart.forEach((l) => { if (below(l) === back && (l.key !== lineKey || l.tracked === 'Serial')) (l.lots || []).forEach((x) => { used[x.id] = (used[x.id] || 0) + (l.tracked === 'Serial' ? 1 : Math.abs(l.qty)); }); });
      const list = ls.filter((x) => x[F.lotActive] !== '0').map((x) => ({ id: x.rowid, name: x[F.lotName] || x.rowid, onHand: R((here[x.rowid] || 0) - (back ? 0 : used[x.rowid] || 0)), expiry: String(x[F.lotExpiry] || '').slice(0, 10) }))
        .map((x) => ({ ...x, expired: !!x.expiry && x.expiry < today })).filter((x) => (back ? p.tracked === 'Lot' || (x.onHand <= 0 && !used[x.id]) : x.onHand > 0))
        .sort((a, b) => a.expired - b.expired || (a.expiry || '9').localeCompare(b.expiry || '9') || a.name.localeCompare(b.name));
      setModal({ type: 'lots', product: p, lineKey, qty: n, loading: false, q: '', list, back });
    } catch (e) { setModal(null); setToast(e.message); }
  }
  function chooseLot(m, lot) {
    const x = { id: lot.id, name: lot.name, here: lot.onHand > 0 };
    setModal(null);
    if (!m.lineKey) { addLine(m.product, [x], m.qty); return; }
    setCart((prev) => prev.map((l) => {
      if (l.key !== m.lineKey) return l;
      if (l.tracked === 'Lot') return { ...l, lots: [x] };
      const lots = (l.lots || []).concat([x]);
      return { ...l, lots, qty: below(l) ? Math.min(l.qty, -lots.length) : Math.max(l.qty, lots.length) };
    }));
  }
  // why this line takes no other price or discount, '' when it does
  const fixed = (line, k) => (k === 'qty' ? '' : line.refundedLine ? 'Refund lines keep the original price.' : !mayPrice ? 'Only a POS manager can change prices or discounts.'
    : k === 'price' && (line.isComboParent || line.comboParent) ? 'A combo has one price, shared by what is chosen in it. Give a discount instead.' : '');
  function pressPad(k) {
    const line = cart.find((l) => l.key === sel);
    if (readOnly || !line) return;
    // the digits that follow belong to the key pressed last, also when it was refused: they never go to the quantity instead
    if (k === 'qty' || k === 'disc' || k === 'price') { setMode(k); setBuf(''); if (fixed(line, k)) setToast(fixed(line, k)); return; }
    if (line.comboParent && cart.some((l) => l.key === line.comboParent)) { setToast('Change the combo itself: it is one line.'); return; }
    if (k === 'sign') {
      if (line.refundedLine) { setToast('A refund only gives back goods.'); return; }
      if (line.isTip) { setToast('A tip cannot come back.'); return; }
      if (takesBack) { setToast('With ' + preset.name + ' everything on the order comes back.'); return; }
      setCart((prev) => prev.map((l) => (l.key === line.key || l.comboParent === line.key ? turned(l) : l))); setBuf(''); setMode('qty'); return;
    }
    if (fixed(line, mode)) { setToast(fixed(line, mode)); return; }
    let nb = buf;
    if (k === 'back') {
      if (!buf) { if (mode === 'qty') removeLine(sel); else applyLine(line, 0); return; }
      nb = buf.slice(0, -1);
    } else if (k === '.') { if (buf.includes('.')) return; nb = (buf || '0') + '.'; }
    else if (/\.\d\d$/.test(buf)) return;
    else nb = buf + k;
    setBuf(nb);
    applyLine(line, nb === '' || nb === '-' ? 0 : parseFloat(nb));
  }
  // goods handed over become goods that come back, and the other way round. A lot stays, unless it would be handed over and is not here; serial numbers are picked again
  const turned = (l) => ({ ...l, qty: -l.qty, lots: l.tracked === 'Lot' && (!below(l) || (l.lots || []).every((x) => x.here)) ? l.lots : [] });
  function applyLine(line, n) {
    if (isNaN(n)) return;
    const by = me.fullname || '';
    setCart((prev) => prev.map((l) => {
      const inside = l.comboParent === line.key;                                 // a combo's quantity and discount are those of what is in it
      if (l.key !== line.key && !(inside && mode !== 'price')) return l;
      const qty = inside ? n * (l.each || 1) : n;
      if (mode === 'qty') return { ...l, qty: l.refundedLine ? -Math.min(Math.abs(qty) || 0, l.maxRefund) : takesBack || below(l) ? -Math.abs(qty) : qty };
      if (mode === 'disc') return { ...l, disc: Math.max(0, Math.min(100, n)), by };
      return { ...l, price: R(Math.max(0, n)), manualPrice: true, by };
    }));
  }
  function openOrders() { setModal({ type: 'orders', q: '', list: [] }); searchOrders(''); }
  // a preset with Return Mode turns every quantity on the order below zero, and those that follow
  function choosePreset(id) {
    const p = sh.presets.find((x) => x.id === id);
    if (!p || !p.isReturn) { setPresetId(id); setTime(''); if (p && p.timed) openTimes(p); return; }
    setPresetId(id); setTime(''); setCart((prev) => prev.map((l) => (l.isTip || below(l) ? l : turned(l))));
    setToast('Everything on this order comes back. With the receipt, press Refund at the top instead.');
  }
  // how many orders each time of a preset has: the orders of every till, paid or not, and those parked on the tills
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
  const sayTime = (at, day) => (at.slice(0, 10) === (day || stamp(new Date())).slice(0, 10) ? clock(at.slice(10)) : `${sayDate(at)} ${clock(at.slice(10))}`);
  function removeLine(key) { setCart((prev) => prev.filter((l) => l.key !== key && l.comboParent !== key)); setSel(null); setBuf(''); }
  function emptyOrder() { setCart([]); setRefundOf(null); setDiscount(null); setSel(null); setBuf(''); setPays([]); setPaySel(null); setNote(''); setTime(''); setUnpaid(null); }
  function noCustomer() { whoRef.current = ''; setCustomer(null); setListPick(null); }
  function freshOrder() { setPresetId(wbPresetId); if (wbCustomer) loadCustomer(wbCustomer.sid, wbCustomer.name); else noCustomer(); }
  const inLines = (list) => { const n = list.filter((l) => !l.comboParent).length; return n + (n === 1 ? ' line' : ' lines'); };
  function clearOrder() { emptyOrder(); setScreen('products'); setSearch(''); setResult(null); freshOrder(); }
  // who changed a price or a discount stays on the line
  function noteOf(l) {
    const p = sh.products[l.productId], said = [];
    if (l.refundedLine || l.isTip) return '';
    if (l.manualPrice) said.push('Price set to ' + l.price.toFixed(2) + (p ? ' (list ' + priceFor(p, l.qty).toFixed(2) + ')' : ''));
    if (l.disc) said.push(l.disc + '% discount');
    return said.length ? said.join(', ') + (l.by ? ' by ' + l.by : '') : '';
  }

  // ---------- parked orders (kept on the terminal record) ----------
  const keepParked = (list) => {
    setParked(list);
    update(W.workbench, recordId, [ctl(F.wbParked, 2, list.length ? JSON.stringify(list) : '')]).then(() => keep(parkKey, null))
      .catch(() => { keep(parkKey, list); setToast('Kept on this device only: you may not save to this terminal.'); });
  };
  const aside = () => ({ id: 'T' + Date.now(), at: stamp(new Date()), customer, presetId, time, note, cart, discount, listPick, total: totals.total });
  function parkOrder() {
    if (!cart.length || isRefund) return;
    keepParked(parked.concat([aside()]));
    clearOrder(); setToast('Order parked');
  }
  function resumeOrder(t) {
    const list = parked.filter((x) => x.id !== t.id);
    if (cart.length && !isRefund) list.push(aside());
    keepParked(list);
    emptyOrder(); setModal(null);
    if (t.customer) loadCustomer(t.customer.id, t.customer.name); else noCustomer();
    setCart(t.cart || []); setPresetId(t.presetId || ''); setTime(t.time || ''); setNote(t.note || ''); setDiscount(t.discount || null); setListPick(t.listPick === undefined ? null : t.listPick);
  }

  // ---------- refunds ----------
  async function searchOrders(q) {
    setModal((m) => ({ ...m, loading: true, error: '', q }));
    try {
      const list = await rows(W.orders, q ? [] : relEq(F.oShop, configId), q || '', 50);
      setModal((m) => (m && m.type === 'orders' ? { ...m, loading: false, list: list.map((o) => ({ id: o.rowid, name: o[F.oName], total: num(o[F.oTotal]), date: o[F.oDate] || o.ctime, time: String(o[F.oTime] || '').slice(0, 16), state: keys(o[F.oState])[0],
        customer: (rel(o[F.oPartner])[0] || {}).name || '', isRefund: ids(o[F.oRefundOf]).length > 0, left: num(o[F.oRefundable]) })) } : m));
    } catch (e) { setModal((m) => ({ ...m, loading: false, error: e.message })); }
  }
  async function pickRefund(o) {
    if (cart.length) { setToast('Finish, park or clear the order on the screen first.'); return; }
    setModal((m) => ({ ...m, loading: true, error: '' }));
    try {
      const od = await detail(W.orders, o.id);
      if (ids(od[F.oRefundOf]).length) throw new Error('That order is itself a refund.');
      const ls = (await rows(W.lines, relEq(F.lOrder, o.id))).sort((a, b) => num(a[F.lPlace]) - num(b[F.lPlace]) || byNumber(a, b)), out = [], off = [], sold = {}, open = {}, keyOf = {};
      const lots = ls.length ? await rows(W.packLots, relEq(F.plLine, ls.map((l) => l.rowid))) : [];
      ls.forEach((l) => { keyOf[l.rowid] = newKey(); });
      ls.forEach((l) => {
        const was = asSold(l), left = num(l[F.lRefundable]), set = setOf(was.taxIds), isFee = !!sh.feeProduct && was.productId === sh.feeProduct.id;
        const inside = ls.find((x) => x.rowid === one(l[F.lComboParent]));
        if (was.price < 0 && !inside) { off.push({ ...was, left, refundedLine: l.rowid }); return; }
        if (!isFee) {
          sold[set] = R((sold[set] || 0) + was.sums.gross);
          open[set] = R((open[set] || 0) + lineSums(was.price, Math.max(0, left), was.disc, was.rates).gross);
        }
        if (left <= 0) return;
        out.push({ key: keyOf[l.rowid], productId: was.productId, name: was.name, price: was.price, qty: -left, maxRefund: left, disc: was.disc, taxIds: was.taxIds, rates: was.rates, isFee, refundedLine: l.rowid,
          tracked: (sh.products[was.productId] || {}).tracked || '', lots: lots.filter((x) => one(x[F.plLine]) === l.rowid).map((x) => ({ id: one(x[F.plLot]), name: x[F.plName] })),
          isComboParent: l[F.lIsComboParent] === '1', comboParent: inside ? keyOf[inside.rowid] : '', each: inside && num(inside[F.lQty]) ? was.qty / num(inside[F.lQty]) : 1 });
      });
      if (!out.length) throw new Error('Everything on ' + o.name + ' has already been refunded.');
      const cust = rel(od[F.oPartner])[0], ret = sh.presets.find((p) => p.isReturn);
      emptyOrder();
      const back = underParents(out, 'key', 'comboParent');
      setCart(back); setSel(back[0].key); setMode('qty');
      setRefundOf({ id: o.id, name: o.name, sent: [K.oAtLhdn, K.oValid, K.oRejected].includes(keys(od[F.oSent])[0]), position: one(od[F.oPosition]), list: one(od[F.oPricelist]), discounts: off.map((d) => ({ ...d, sold: sold[setOf(d.taxIds)] || 0, open: open[setOf(d.taxIds)] || 0 })) });
      if (cust) loadCustomer(cust.sid, cust.name); else noCustomer();
      setPresetId(ret ? ret.id : '');
      setModal(null); setResult(null); setScreen('products'); setToast('Refund loaded. Lower quantities or remove lines for a partial refund.');
    } catch (e) { setModal((m) => ({ ...m, loading: false, error: e.message })); }
  }
  function byNumber(a, b) { return String(a[F.lName] || '').localeCompare(String(b[F.lName] || ''), undefined, { numeric: true }); }
  // a saved line with the taxes and rates it was sold at; a line of before 23 Dec 2026 has only its one tax
  function asSold(l) {
    const product = rel(l[F.lProduct])[0] || {}, p = sh.products[product.sid] || {}, price = num(l[F.lPrice]), qty = num(l[F.lQty]), disc = num(l[F.lDisc]);
    const taxIds = l[F.lTaxIds] ? String(l[F.lTaxIds]).split(',').filter(Boolean) : ids(l[F.lTax]);
    const rates = filled(l[F.lRate]) ? { all: num(l[F.lRate]), included: num(l[F.lRateIn]) } : { all: num(l[F.lTaxRate]), included: 0 };
    return { productId: product.sid || '', name: p.name || product.name || 'Product', price, qty, disc, taxIds, rates, note: l[F.lCustomerNote] || '', sums: lineSums(price, qty, disc, rates) };
  }

  // An order that was saved and left unpaid is paid as it stands: its lines keep the price and the taxes they were saved with, as those of a refund do.
  // Only its payments and its rounding are written, and a customer or a note given here.
  async function pickUnpaid(x) {
    setUnpaid(x);
    try {
      const od = await detail(W.orders, x.id), here = await readSession(), cust = rel(od[F.oPartner])[0], back = rel(od[F.oRefundOf])[0];
      if (keys(od[F.oState])[0] !== K.oNew) throw new Error('Order ' + x.name + ' is not waiting for a payment any more.');
      if (!here || here.id !== one(od[F.oSession])) throw new Error('Order ' + x.name + ' is not of the session of this shop' + (here ? ', ' + here.name : '') + '.');
      const [ls, ps, sale] = await Promise.all([rows(W.lines, relEq(F.lOrder, x.id)), rows(W.payments, relEq(F.pyOrder, x.id)), back ? detail(W.orders, back.sid) : {}]);
      const lots = ls.length ? await rows(W.packLots, relEq(F.plLine, ls.map((l) => l.rowid))) : [];
      if (!ls.length) throw new Error('Order ' + x.name + ' has no lines.');
      ls.sort((a, b) => num(a[F.lPlace]) - num(b[F.lPlace]) || byNumber(a, b));
      setCart(underParents(ls.map((l) => ({ ...asSold(l), key: l.rowid, refundedLine: l.rowid, isComboParent: l[F.lIsComboParent] === '1', comboParent: one(l[F.lComboParent]), lots: lots.filter((y) => one(y[F.plLine]) === l.rowid).map((y) => ({ id: one(y[F.plLot]), name: y[F.plName] })) })), 'key', 'comboParent'));
      setRefundOf(back ? { id: back.sid, name: back.name, sent: [K.oAtLhdn, K.oValid, K.oRejected].includes(keys(sale[F.oSent])[0]), position: '', list: '', discounts: [] } : null);
      setPays(ps.filter((p) => num(p[F.pyAmount])).map((p) => { const pm = rel(p[F.pyMethod])[0] || {}, kind = sh.methods.find((y) => y.id === pm.sid) || {}; return { key: p.rowid, methodId: pm.sid, name: pm.name, isCash: !!kind.isCash, onAccount: !!kind.onAccount, amount: num(p[F.pyAmount]).toFixed(2), was: true }; }));
      if (cust) loadCustomer(cust.sid, cust.name); else noCustomer();
      setUnpaid({ ...x, customer: cust ? cust.sid : '', note: od[F.oNote] || '', refused: /^NOT PAID/.test(od[F.oInternal] || '') }); setNote(od[F.oNote] || '');
      setPresetId(''); setPaySel(null); setPayBuf(''); setModal(null); setResult(null); setScreen('payment');
    } catch (e) { setUnpaid(null); setToast(e.message); }
  }

  // barcode scanner: fast keystrokes ending in Enter
  useEffect(() => {
    const onKey = (e) => {
      if (!visible) return;                                                      // hidden behind another page, it does not take what is scanned there
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      const at = Date.now(), s = scanRef.current;
      if (at - s.t > 80) s.buf = '';
      s.t = at;
      if (e.key === 'Enter') {
        const code = s.buf.trim(); s.buf = '';
        if (code.length >= 4) {
          e.preventDefault();                                                    // or the button touched last, which still has the focus, is pressed once more
          if (screen !== 'products' || readOnly || modal) return;
          const own = sh.catalog.find((x) => x.barcode === code || x.code === code), pack = own ? null : sh.packs[code];
          const p = own || (pack && sh.catalog.find((x) => x.id === pack.productId));
          if (p) { tapProduct(p, pack ? pack.qty : 1); setToast('Scanned ' + (pack ? pack.qty + ' x ' : '') + p.name); } else setToast('No product with barcode ' + code);
        }
      } else if (e.key.length === 1) s.buf += e.key;
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [shop, screen, readOnly, modal, cart, refundOf, presetId, visible]);

  // ---------- payment ----------
  const m = sh.rounding;
  const tenders = pays.map((p) => ({ ...p, amount: num(p.amount) }));
  const st = payState(totals.total, tenders, m);
  const payOut = isRefund || totals.total < 0;                                   // the shop pays: a refund, or goods back for more than what is sold
  const nonCash = R(tenders.filter((p) => !p.isCash).reduce((a, p) => a + p.amount, 0));
  const offStep = m && tenders.find((p) => !p.was && (p.isCash || !m.cashOnly) && Math.abs(toStep(p.amount, { ...m, how: 'HALF-UP' }) - p.amount) > 0.004);
  const unnamed = tenders.find((p) => p.onAccount && !customer);
  // what the preset wants to know of the customer and the order does not say yet
  const lacking = !preset || isRefund ? '' : !customer && (preset.ident === K.prNameOnly || preset.ident === K.prAddress) ? preset.name + ' orders need a customer.'
    : preset.ident === K.prAddress && !customer.street ? preset.name + ' orders need the address of the customer.' : '';
  const payProblem = unnamed ? 'Customer is required for ' + unnamed.name + ' payment method.'
    : lacking ? lacking
    : offStep ? 'The amount of your payment lines must be rounded to validate the transaction. The rounding precision is ' + m.step.toFixed(2) + ' so you should set ' + toStep(offStep.amount, { ...m, how: 'HALF-UP' }).toFixed(2) + ' as payment amount instead of ' + offStep.amount.toFixed(2) + '.'
    : !payOut && nonCash > st.due + 0.001 ? 'Only cash can give change: the other payments cannot be more than the total.'
    : payOut && (st.change || tenders.some((p) => p.amount > 0)) ? 'What is paid out must be exactly the refund.'
    : isRefund && refundOf.sent ? 'You must invoice a refund for an order that has been submitted to MyInvois. Refund it on the Register tab of the terminal, where Invoice can be ticked.' : '';
  const signsOk = cart.length > 0 && cart.every((l) => (isRefund ? l.qty < 0 : l.qty)) && (!isRefund || totals.total <= 0);
  const signsWhy = signsOk || !cart.length ? '' : isRefund ? 'A refund gives back goods: every quantity must be below 0.' : 'A quantity is 0. Change it or remove the line.';
  const canValidate = signsOk && st.covered && !payProblem && !lotProblem && selling && !busy && sh.methods.length > 0;

  function addPay(pm, none) {
    if (pm.onAccount && !customer) { setModal({ type: 'customer', q: '', why: 'Customer is required for ' + pm.name + ' payment method. Choose one, then press ' + pm.name + ' again.' }); return; }
    const key = 'p' + Date.now();
    setPays((prev) => prev.concat([{ key, methodId: pm.id, name: pm.name, isCash: pm.isCash, onAccount: pm.onAccount, amount: askFor(totals.total, none ? [] : tenders, pm.isCash, m).toFixed(2) }]));
    setPaySel(key); setPayBuf('');
  }
  function pressPayPad(k) {
    if (!paySel) return;
    let nb = payBuf;
    if (k === 'back') nb = payBuf.slice(0, -1);
    else if (k === '.') { if (payBuf.includes('.')) return; nb = (payBuf || '0') + '.'; }
    else if (k.startsWith('+')) nb = String(R((payBuf ? num(payBuf) : 0) + num(k.slice(1))));
    else if (/\.\d\d$/.test(payBuf)) return;
    else nb = payBuf + k;
    setPayBuf(nb);
    setPays((prev) => prev.map((p) => (p.key === paySel ? { ...p, amount: nb === '' ? '0' : (payOut ? '-' : '') + nb } : p)));
  }
  function goPay() {
    if (lotProblem) { setToast('Pick the ' + (lotProblem.tracked === 'Serial' ? 'serial numbers' : 'lot') + ' of ' + lotProblem.name + '.'); return; }
    if (lacking) { setModal({ type: 'customer', q: '', why: lacking + (customer ? ' Choose another one, or add the address in Contacts and choose this one again.' : '') }); return; }
    if (preset && preset.timed && !isRefund && !time) { openTimes(preset, preset.name + ' orders need a time.'); return; }
    setPays([]); setPaySel(null); setPayBuf(''); setScreen('payment');
    if (sh.methods.length === 1 && !sh.methods[0].onAccount) addPay(sh.methods[0], true);
  }

  // ---------- saving a sale: the order, its lines, their lots, the total compared, the payments, Paid, the receipt ----------
  const to = (controlId, id) => (id ? ctl(controlId, 29, JSON.stringify([{ sid: id }])) : null);
  const pick = (controlId, key) => ctl(controlId, 11, JSON.stringify([key]));
  const mine = (controlId) => (me.accountId ? ctl(controlId, 26, JSON.stringify([{ accountId: me.accountId }])) : null);
  async function validate() {
    if (!canValidate) return;
    const at = stamp(new Date()), made = [], rowOf = {};
    const did = (ws, row) => { made.push([ws, row.rowid]); keep(undoKey, made); return row; };
    let order = null, o = {}, paidIn = false;
    const read = async () => { o = await detail(W.orders, order.rowid); return o; };
    try {
      setBusy('Creating the order…');
      if (keys((await detail(W.sessions, session.id))[F.sesState])[0] !== K.sesInProgress) { refreshSession(); throw new Error('Session ' + session.name + ' is not open any more.'); }
      // another till may have given the last place of this time away
      const timed = preset && preset.timed && !isRefund && time;
      if (timed && time > at && ((await timesTaken(presetId))[time] || 0) >= preset.slots) { setTime(''); throw new Error(sayTime(time) + ' is full by now. Choose another time.'); }
      if (unpaid) await update(W.orders, unpaid.id, [ctl(F.oRounding, 6, String(st.rounding)), customer && customer.id !== unpaid.customer ? to(F.oPartner, customer.id) : null, note !== unpaid.note ? ctl(F.oNote, 2, note) : null, unpaid.refused ? ctl(F.oInternal, 2, '') : null].filter(Boolean));
      order = unpaid ? { rowid: unpaid.id, [F.oName]: unpaid.name } : did(W.orders, await add(W.orders, [to(F.oSession, session.id), to(F.oPartner, customer && customer.id), ctl(F.oDate, 16, at), mine(F.oUser), pick(F.oState, K.oNew), pick(F.oInvoiced, K.oToInvoice), ctl(F.oTogether, 36, '1'),
        to(F.oCompany, sh.companyId), to(F.oPreset, presetId), to(F.oRefundOf, refundOf && refundOf.id), to(F.oPricelist, listId), to(F.oPosition, position),
        st.rounding ? ctl(F.oRounding, 6, String(st.rounding)) : null, note ? ctl(F.oNote, 2, note) : null, timed ? ctl(F.oTime, 16, time + ':00') : null]));
      if (unpaid) all.forEach((l) => { rowOf[l.key] = l.key; });
      const place = (l) => String(all.indexOf(l) + 1);
      const saveLine = async (l) => {
        const taxes = l.taxIds, first = taxes.find((t) => (sh.taxes[t] || {}).percent) || taxes[0], said = noteOf(l);
        const row = did(W.lines, await add(W.lines, [to(F.lOrder, order.rowid), ctl(F.lPlace, 6, place(l)), to(F.lProduct, l.productId), ctl(F.lPrice, 8, String(l.price)), ctl(F.lQty, 6, String(l.qty)), ctl(F.lDisc, 6, String(l.disc || 0)), ctl(F.lCost, 6, String(R(l.qty * ((sh.products[l.productId] || {}).cost || 0)))),
          to(F.lTax, first), taxes.length ? ctl(F.lTaxes, 29, JSON.stringify(taxes.map((sid) => ({ sid })))) : null, ctl(F.lTaxIds, 2, taxes.join(',')),
          ctl(F.lRate, 6, String(l.rates.all)), ctl(F.lRateIn, 6, String(l.rates.included)), l.isComboParent ? ctl(F.lIsComboParent, 36, '1') : null,
          to(F.lComboParent, rowOf[l.comboParent]), to(F.lComboItem, l.comboItem), to(F.lRefunded, l.refundedLine), said ? ctl(F.lNote, 2, said) : null, l.note ? ctl(F.lCustomerNote, 2, l.note) : null]));
        rowOf[l.key] = row.rowid;
        for (const lot of (l.lots || []).filter((x) => x.name)) {
          did(W.packLots, await add(W.packLots, [ctl(F.plName, 2, lot.name), to(F.plLine, row.rowid), to(F.plProduct, l.productId), to(F.plLot, lot.id), ctl(F.plQty, 6, String(l.tracked === 'Lot' ? Math.abs(l.qty) : 1)), to(F.plOrder, order.rowid)]));
        }
      };
      // six at a time, a combo before what is chosen in it
      let done = 0;
      for (const part of unpaid ? [] : [all.filter((l) => !l.comboParent), all.filter((l) => l.comboParent)]) {
        for (let i = 0; i < part.length; i += 6) {
          setBusy('Saving the lines… ' + done + ' of ' + all.length);
          const some = part.slice(i, i + 6), ends = await Promise.allSettled(some.map(saveLine)), failed = ends.find((x) => x.status === 'rejected');
          if (failed) throw failed.reason;
          done += some.length;
        }
      }
      setBusy('Checking the total…');
      const same = async () => Math.abs(num((await read())[F.oTotal]) - totals.total) < 0.005;
      if (!totals.total) await pause(2500);
      if (!(await waitFor(same, 8, 700))) {
        // lines saved at the same moment can miss each other in the order's sum: one of them saved again adds it up afresh
        await update(W.lines, rowOf[all[all.length - 1].key], [to(F.lOrder, order.rowid)]);
        if (!(await waitFor(same, 10, 1000))) throw new Error('The order total on the server (' + money(num(o[F.oTotal])) + ') does not match the screen (' + money(totals.total) + ').');
      }
      let real = tenders.filter((p) => p.amount && !p.was);
      if (!real.length) { const pm = tenders[0] || sh.methods.find((x) => x.isCash) || sh.methods[0]; real = [{ methodId: pm.methodId || pm.id, name: pm.name, amount: 0 }]; }
      for (const p of real) {
        setBusy('Recording ' + p.name + '…');
        did(W.payments, await add(W.payments, [to(F.pyOrder, order.rowid), to(F.pyMethod, p.methodId), ctl(F.pyAmount, 8, String(p.amount)), ctl(F.pyDate, 16, at), mine(F.pyUser), to(F.pySession, session.id)]));
      }
      paidIn = true;
      setBusy('Confirming the payment…');
      const isNew = () => keys(o[F.oState])[0] === K.oNew, tooMuch = () => /^NOT PAID/.test(o[F.oInternal] || '');
      await waitFor(async () => { await read(); return !isNew() || tooMuch(); }, 25, 800);
      if (isNew() && tooMuch()) { paidIn = false; throw new Error((o[F.oInternal] || '').replace(/^NOT PAID: */, '').replace(/^./, (c) => c.toUpperCase())); }
      keep(undoKey, null);
      const isPaid = !isNew(), name = o[F.oName] || order[F.oName] || '';
      setBusy('Printing the receipt…');
      const slip = await receiptFor(order.rowid).catch(() => null);
      setResult({ ok: true, isPaid, isRefund: payOut, id: order.rowid, name, slip });
      emptyOrder(); setScreen('receipt');
      refreshSession(); setTimeout(refreshSession, 5000); afterSale(name);       // the session's totals count the order a moment later
    } catch (e) {
      const why = (e && e.message) || String(e), name = (order && (o[F.oName] || order[F.oName])) || '';
      let undone = '';
      if (order && !paidIn) {
        setBusy('Undoing…');
        try { await takeBack(made, why); if (unpaid) await update(W.orders, unpaid.id, [ctl(F.oRounding, 6, '0')]); keep(undoKey, null); undone = unpaid ? 'Order ' + name + ' is still unpaid.' : 'Nothing was ' + (payOut ? 'refunded' : 'sold') + ': order ' + name + ' is cancelled. What you entered is still here.'; }
        catch (x) { undone = 'Order ' + name + ' could not be cancelled (' + x.message + '). It is tried again when this screen opens next.'; }
      } else if (order) undone = 'Order ' + name + ' and its payments were saved. Look at it in POS Orders before you sell it again.';
      setResult({ ok: false, isRefund: payOut, error: why, undone, name }); setScreen('receipt');
    } finally { setBusy(''); }
  }
  // A sale that could not be finished: nobody at the till may delete, so its amounts go to zero and the order is cancelled, last things first.
  async function takeBack(list, why) {
    for (const [ws, id] of list.slice().reverse()) {
      if (ws === W.payments) await update(ws, id, [ctl(F.pyAmount, 8, '0')]);
      if (ws === W.lines) await update(ws, id, [ctl(F.lQty, 6, '0')]);
      if (ws === W.orders) await update(ws, id, [ctl(F.oRounding, 6, '0'), pick(F.oState, K.oCancelled), ctl(F.oInternal, 2, 'Cancelled at the till: the sale could not be saved. ' + why)]);
    }
  }
  async function finishUndo() {
    const left = kept(undoKey), first = Array.isArray(left) && left.find((x) => x[0] === W.orders);
    if (!first) return;
    try {
      const d = await detail(W.orders, first[1]);
      if (keys(d[F.oState])[0] === K.oNew) { await takeBack(left, 'The screen was closed before it was done.'); setToast('Unfinished order ' + (d[F.oName] || '') + ' was cancelled.'); }
      keep(undoKey, null);
    } catch (e) { setToast('An unfinished sale could not be undone: ' + e.message); }
  }
  // What a receipt says, read back from the saved order, so that the first print and every later one are the same.
  async function receiptFor(id) {
    const [o, ls, ps, lots] = await Promise.all([detail(W.orders, id), rows(W.lines, relEq(F.lOrder, id)), rows(W.payments, relEq(F.pyOrder, id)), rows(W.packLots, relEq(F.plOrder, id))]);
    ls.sort((a, b) => num(a[F.lPlace]) - num(b[F.lPlace]) || byNumber(a, b));
    // Whoever adds the lines up comes to a figure below them: with a price that has its tax in it on the receipt every line is shown with its
    // taxes, as Odoo does, and they make the total; without one no line is, and they make the subtotal.
    const taxed = ls.some((l) => asSold(l).rates.included), seen = (l, qty = l.qty, disc = l.disc) => lineSums(l.price, qty, disc, l.rates)[taxed ? 'total' : 'gross'];
    const lines = underParents(ls.map((l) => ({ id: l.rowid, of: one(l[F.lComboParent]), ...asSold(l), child: ids(l[F.lComboParent]).length > 0, parent: l[F.lIsComboParent] === '1', each: seen(asSold(l), 1, 0), shown: R(seen(asSold(l)) + ls.filter((x) => one(x[F.lComboParent]) === l.rowid).reduce((a, x) => a + seen(asSold(x)), 0)), lots: lots.filter((x) => one(x[F.plLine]) === l.rowid).map((x) => x[F.plName]) })), 'id', 'of');
    const who = rel(o[F.oPartner])[0] || {}, sum = (f) => R(lines.reduce((a, l) => a + f(l), 0));
    const card = who.sid ? sh.contacts.find((c) => c.id === who.sid) || {} : {};
    return { id, name: o[F.oName] || '', code: o[F.oCode] || '', email: o[F.oEmail] || card.email || '', date: String(o[F.oDate] || o.ctime || '').slice(0, 16), cashier: (rel(o[F.oUser])[0] || {}).fullname || '', customer: who.sid && who.name ? who.name : '', vat: card.vat || '',
      isRefund: ids(o[F.oRefundOf]).length > 0, refundOf: (rel(o[F.oRefundOf])[0] || {}).name || '', note: o[F.oNote] || '', preset: (rel(o[F.oPreset])[0] || {}).name || '', time: String(o[F.oTime] || '').slice(0, 16), lines,
      taxed, sub: sum((l) => l.sums.sub), total: sum((l) => l.sums.total), taxes: taxTotals([].concat(...lines.map((l) => taxParts(l.sums, l.taxIds, sh.taxes)))), rounding: num(o[F.oRounding]), change: num(o[F.oChange]),
      off: R(sum((l) => (l.price < 0 ? -seen(l) : seen(l, l.qty, 0) - seen(l)))), items: lines.filter((l) => !l.parent && !(l.price < 0 && ids(o[F.oRefundOf]).length)).reduce((a, l) => R(a + Math.abs(l.qty)), 0),
      pays: ps.sort((a, b) => String(a.ctime).localeCompare(String(b.ctime))).map((p) => ({ name: (rel(p[F.pyMethod])[0] || {}).name || '', amount: num(p[F.pyAmount]) })), invoice: rel(o[F.oInvoice])[0] || null };
  }
  async function afterSale(name) {
    try {
      const today = stamp(new Date()).slice(0, 10);
      const open = (await rows(W.sessions, relEq(F.sesConfig, configId))).filter((s) => keys(s[F.sesState])[0] === K.sesInProgress || String(s.ctime).slice(0, 10) === today).map((s) => s.rowid);
      const done = open.length ? (await rows(W.orders, relEq(F.oSession, open))).filter((x) => [K.oPaid, K.oPosted].includes(keys(x[F.oState])[0]) && String(x.ctime).slice(0, 10) === today) : [];
      await updateWb([ctl(F.wbLast, 2, name), ctl(F.wbCurRef, 2, ''), ctl(F.wbCount, 6, String(done.filter((x) => num(x[F.oTotal]) > 0).length)),
        ctl(F.wbTotal, 8, String(R(done.reduce((a, x) => a + num(x[F.oTotal]), 0)))), to(F.wbSession, session && session.id)].filter(Boolean));
    } catch (e) { /* the terminal's own counters can wait for the next sale */ }
  }

  // ---------- UI ----------
  // the tabs: the top ones, then what is inside the one chosen
  const byTabs = sh.catalog.some((p) => p.tabs.length), above = (id) => upFrom(id, sh.tabUp), inTab = (p, t) => p.tabs.some((x) => above(x).includes(t));
  const live = byTabs ? sh.tabs.filter((t) => sh.catalog.some((p) => inTab(p, t.id))) : Array.from(new Set(sh.catalog.map((p) => p.categ))).sort().map((c) => ({ id: c, name: c, parent: '', color: '' }));
  const chosen = live.some((t) => t.id === tab) ? tab : '';
  const tabRows = [[{ id: '', name: 'All', color: '' }].concat(live.filter((t) => !t.parent))].concat((byTabs && chosen ? above(chosen).slice().reverse() : []).map((id) => live.filter((t) => t.parent === id)).filter((r) => r.length));
  const shown = sh.catalog.filter((p) => (!chosen || (byTabs ? inTab(p, chosen) : p.categ === chosen)) && (!search || (p.name + ' ' + p.code + ' ' + p.barcode).toLowerCase().includes(search.toLowerCase())));
  // a product's variants stand together, unless one of them was asked for
  const tiles = Object.values(shown.reduce((a, p) => { (a[p.tmplId] = a[p.tmplId] || []).push(p); return a; }, {}));
  const unitOf = (l) => (l.isComboParent && l.qty ? shownFor({ ...l, disc: 0 }) / l.qty : l.price);
  const shell = 'h-full min-h-[560px] flex flex-col bg-[#EBF0F6] rounded-xl overflow-hidden text-[#151A21] relative';

  if (boot.loading) return <div className="h-full flex items-center justify-center bg-[#EBF0F6] text-[#4E535C] text-sm rounded-xl">Loading products, payment methods and session…</div>;
  if (boot.error) return (
    <div className="h-full flex flex-col items-center justify-center bg-[#EBF0F6] rounded-xl gap-3 p-6 text-center">
      <div className="text-[#C22A39] font-bold">{boot.error}</div>
      <div className="flex gap-2">
        {onBack && <button onClick={onBack} className="px-4 py-2 rounded-lg border border-[#C1C7CF] bg-white text-sm"><Icon name="back" size={16} /> Terminals</button>}
        <button onClick={load} className="px-4 py-2 rounded-lg bg-[#082C5E] text-white text-sm">Try again</button>
      </div>
    </div>);

  const plain = 'px-3 py-2 rounded-lg border text-sm bg-white disabled:opacity-50';
  const strong = (on) => 'px-3 py-2 rounded-lg font-bold ' + (on ? 'bg-[#1677FF] text-white' : 'bg-[#E0E5EC] text-[#767A80]');
  const header = (<>
    <header className="h-12 bg-[#082C5E] text-white px-3 flex items-center justify-between shrink-0 gap-2">
      <div className="flex items-center gap-2 min-w-0 text-xs">
        {onBack && <button onClick={onBack} disabled={!!busy} className="bg-white/15 hover:bg-white/25 px-2 py-1 rounded whitespace-nowrap" title="Back to terminals"><Icon name="back" size={16} /> Terminals</button>}
        <span className="font-bold text-sm whitespace-nowrap">{fval(F.wbName) || sh.name}</span>
        {fval(F.wbName) && fval(F.wbName) !== sh.name && <span className="opacity-75 whitespace-nowrap">{sh.name}</span>}
        {selling
          ? <span className="flex items-center gap-1 whitespace-nowrap"><span className="w-2 h-2 rounded-full bg-[#28A745]"></span>{session.name} · {session.count} · {money(session.total)}</span>
          : <button onClick={() => go('sessions')} className="bg-[#E29400] hover:bg-[#FFF5E0] text-[#151A21] px-2 py-0.5 rounded font-bold truncate">{!session ? 'No open session — open one in Sessions' : session.name + (session.state === K.sesOpening ? ': count the opening cash in Sessions' : ': being closed')}</button>}
        {unpaid && <span className="bg-white/15 px-2 py-0.5 rounded font-bold whitespace-nowrap">Order {unpaid.name}</span>}
        {isRefund && <span className="bg-[#C22A39] px-2 py-0.5 rounded font-bold whitespace-nowrap">Refund of {refundOf.name}</span>}
      </div>
      <div className="flex items-center gap-1.5 text-xs">
        {sh.presets.length > 0 && (
          <select value={presetId} onChange={(e) => choosePreset(e.target.value)} disabled={readOnly || screen === 'receipt' || isRefund} className="bg-white/15 rounded px-1.5 py-1 text-white">
            <option value="" className="text-[#151A21]">No preset</option>
            {sh.presets.map((p) => <option key={p.id} value={p.id} className="text-[#151A21]">{p.name}{p.fee ? ' (+' + (p.feePct ? p.feeAmt + '%' : 'RM ' + p.feeAmt) + ')' : ''}</option>)}
          </select>)}
        {preset && preset.timed && !isRefund && screen !== 'receipt' && <button onClick={() => openTimes(preset)} disabled={readOnly || !!busy} title="Preset Time" className="bg-white/15 hover:bg-white/25 px-2 py-1 rounded whitespace-nowrap"><Icon name="clock" size={16} /> {time ? sayTime(time) : '--:--'}</button>}
        <button onClick={() => setModal({ type: 'customer', q: '' })} disabled={readOnly || screen === 'receipt' || isRefund} className="bg-white/15 hover:bg-white/25 px-2 py-1 rounded max-w-[160px] truncate">
          <Icon name="user" size={16} /> {customer ? customer.name : 'Customer'}</button>
        <button onClick={openOrders} disabled={readOnly || screen !== 'products'} className="bg-white/15 hover:bg-white/25 px-2 py-1 rounded"><Icon name="undo" size={16} /> Refund</button>
        <button onClick={() => setModal({ type: 'parked' })} disabled={readOnly || screen !== 'products'} className="bg-white/15 hover:bg-white/25 px-2 py-1 rounded"><Icon name="folder" size={16} /> {parked.length}</button>
        <button onClick={load} disabled={!!busy} className="bg-white/15 hover:bg-white/25 px-2 py-1 rounded" title="Reload"><Icon name="refresh" size={16} /></button>
      </div>
    </header>
    {sh.unread.length > 0 && <div className="px-3 py-1.5 text-xs bg-[#FFF5E0] text-[#7A5200] border-b shrink-0">You may not read {sh.unread.join('; nor ')}. Ask an administrator for the right.</div>}
  </>);

  const modalBox = (title, body) => (
    <div className="absolute inset-0 bg-black/40 z-40 flex items-center justify-center p-4" onClick={() => setModal(null)}>
      <div className="bg-white rounded-xl w-full max-w-lg max-h-[90%] flex flex-col overflow-hidden" onClick={(e) => e.stopPropagation()}>
        <div className="px-4 py-3 border-b font-bold flex justify-between"><span>{title}</span><button onClick={() => setModal(null)}><Icon name="x" size={16} /></button></div>
        {body}
      </div>
    </div>);
  let modalEl = null;
  if (modal && modal.type === 'customer') modalEl = modalBox('Customer', (<>
    {modal.why && <div className="px-4 py-2 text-sm text-[#7A5200] bg-[#FFF5E0]">{modal.why}</div>}
    <div className="p-3 border-b flex gap-2">
      <input autoFocus value={modal.q} onChange={(e) => setModal({ ...modal, q: e.target.value })} placeholder="Search name, phone, email or tax number" className="flex-1 border rounded-lg px-3 py-2 text-sm" />
      {customer && <button onClick={() => { noCustomer(); setModal(null); }} className="text-sm px-3 rounded-lg border">No customer</button>}
    </div>
    <div className="overflow-y-auto">
      {sh.contacts.filter((c) => !modal.q || (c.name + ' ' + c.phone + ' ' + c.email + ' ' + c.vat).toLowerCase().includes(modal.q.toLowerCase())).slice(0, 200).map((c) => (
        <div key={c.id} onClick={() => { setModal(null); loadCustomer(c.id, c.name); }} className={'px-4 py-2.5 border-b cursor-pointer hover:bg-[#F5F9FE] ' + (customer && customer.id === c.id ? 'bg-[#CADFFD]' : '')}>
          <div className="text-sm font-medium">{c.name}</div>
          <div className="text-xs text-[#4E535C]">{[c.phone, c.email, c.vat].filter(Boolean).join(' · ')}</div>
        </div>))}
    </div></>));
  if (modal && modal.type === 'times') {
    const week = timesOf(modal.preset, new Date()), day = week.find((d) => d.day === modal.day) || week.find((d) => d.times.length) || week[0], taken = modal.taken || {};
    modalEl = modalBox('Time for ' + modal.preset.name, (<>
      {modal.why && <div className="px-4 py-2 text-sm text-[#7A5200] bg-[#FFF5E0]">{modal.why}</div>}
      {modal.error && <div className="px-4 py-2 text-sm text-[#C22A39]">{modal.error}</div>}
      {modal.loading ? <div className="p-4 text-sm text-[#767A80]">Loading…</div> : modal.taken && (<>
        <div className="p-3 border-b flex flex-wrap gap-2">
          {week.map((d) => <button key={d.day} onClick={() => setModal({ ...modal, day: d.day })} disabled={!d.times.length} className={'px-2 py-1.5 rounded border text-xs disabled:opacity-40 ' + (d === day ? 'bg-[#1677FF] text-white' : 'bg-white')}>{d.name + ' ' + d.day.slice(8) + '/' + d.day.slice(5, 7)}</button>)}</div>
        <div className="p-3 overflow-y-auto flex flex-wrap gap-2">
          {!day.times.length && <div className="text-sm text-[#4E535C]">No time is free on the next seven days. Look at the days and hours of this preset.</div>}
          {day.times.map((at) => { const full = (taken[at] || 0) >= modal.preset.slots; return (
            <button key={at} onClick={() => { setTime(at); setModal(null); }} disabled={full} title={(taken[at] || 0) + ' of ' + modal.preset.slots + ' orders'}
              className={'px-3 py-2 rounded-lg border text-sm tabular-nums disabled:opacity-40 disabled:line-through ' + (at === time ? 'bg-[#1677FF] text-white' : 'bg-white')}>{clock(at.slice(10))}{full ? ' full' : ''}</button>); })}</div></>)}</>));
  }
  if (modal && modal.type === 'lots') modalEl = modalBox((modal.product.tracked === 'Serial' ? 'Serial number' : 'Lot') + ' for ' + modal.product.name, (<>
    <div className="p-3 border-b"><input autoFocus value={modal.q} onChange={(e) => setModal({ ...modal, q: e.target.value })} placeholder="Search or scan" className="w-full border rounded-lg px-3 py-2 text-sm"
      onKeyDown={(e) => { if (e.key === 'Enter') { const hit = modal.list.find((x) => x.name.toLowerCase() === modal.q.trim().toLowerCase()); if (hit) chooseLot(modal, hit); } }} /></div>
    <div className="overflow-y-auto">
      {modal.loading && <div className="p-4 text-sm text-[#767A80]">Loading…</div>}
      {!modal.loading && modal.list.length === 0 && <div className="p-4 text-sm text-[#4E535C]">No {modal.product.tracked === 'Serial' ? 'serial number' : 'lot'} of this product {modal.back ? 'is known that could come back' : 'is on hand' + (sh.stock ? ' in ' + sh.stock : '')}.</div>}
      {modal.list.filter((x) => !modal.q || x.name.toLowerCase().includes(modal.q.toLowerCase())).map((x) => (
        <div key={x.id} onClick={() => chooseLot(modal, x)} className="px-4 py-2.5 border-b cursor-pointer hover:bg-[#F5F9FE] text-sm flex justify-between"><span className="tabular-nums">{x.name}</span>
          <span className="text-xs">{x.expiry && <span className={x.expired ? 'text-[#C22A39] font-bold mr-2' : 'text-[#4E535C] mr-2'}>{x.expired ? 'Expired ' : 'Expires '}{sayDate(x.expiry)}</span>}{!(modal.back && x.onHand <= 0) && <span className="text-[#1A6130]">On hand {x.onHand}</span>}</span></div>))}
    </div></>));
  if (modal && modal.type === 'variant') {
    // one row for each attribute; the variants without them are told apart by their words
    const { list, picks } = modal, told = list.every((p) => p.values.length && p.values.length === list[0].values.length), of = (p) => (told ? p.values : [{ of: '', seq: 0, name: p.text || p.name }]);
    const rowsOf = of(list[0]).map((x) => x.of), left = (chosen) => list.filter((p) => of(p).every((x) => !chosen[x.of] || chosen[x.of] === x.name)), hits = left(picks), done = rowsOf.every((r) => picks[r]) && hits[0];
    const choose = (row, name) => {
      let next = { ...picks, [row]: name };
      if (!left(next).length) next = { [row]: name };                            // no such pair: the other values are asked for again
      if (rowsOf.length === 1) { setModal(null); tapProduct(left(next)[0]); } else setModal({ ...modal, picks: next });
    };
    modalEl = modalBox(modal.name, (<>
      <div className="overflow-y-auto p-4 flex flex-col gap-4">
        {rowsOf.map((row) => {
          const seen = {}; list.forEach((p) => of(p).filter((x) => x.of === row).forEach((x) => { seen[x.name] = x.seq; }));
          return (
            <div key={row}>
              {row && <div className="text-sm font-bold mb-2">{row}</div>}
              <div className="flex flex-wrap gap-2">
                {Object.keys(seen).sort((a, b) => seen[a] - seen[b]).map((name) => { const fits = left({ ...picks, [row]: name }), prices = fits.map((p) => priceFor(p, 1));
                  return (
                    <button key={name} onClick={() => choose(row, name)} className={'border rounded-lg px-3 py-2 text-sm ' + (picks[row] === name ? 'border-[#1677FF] bg-[#CADFFD]' : fits.length ? '' : 'text-[#767A80]')}>{name}
                      {rowsOf.length === 1 && <span className="text-xs text-[#4E535C] ml-2">{money(prices[0])}</span>}</button>); })}
              </div>
            </div>); })}
      </div>
      {rowsOf.length > 1 && <div className="p-3 border-t"><button disabled={!done} onClick={() => { setModal(null); tapProduct(hits[0]); }} className={'w-full ' + strong(done)}>{done ? 'Add to order · ' + money(priceFor(hits[0], 1)) : 'Add to order'}</button></div>}</>));
  }
  if (modal && modal.type === 'combo') {
    const slots = sh.combos[modal.product.id] || [], { picks } = modal, count = (s, it) => (picks[s.id] || {})[it.id] || 0;
    const put = (s, it, n) => setModal({ ...modal, picks: { ...picks, [s.id]: { ...(s.max === 1 ? {} : picks[s.id]), [it.id]: Math.max(0, Math.min(n, s.max === 1 ? 1 : count(s, it) + s.max - picked(picks, s))) } } });
    const short = slots.find((s) => picked(picks, s) < s.free), all = comboPieces(slots, picks), cost = R(comboPrices(priceFor(modal.product, 1), all).reduce((a, u, i) => a + u * all[i].each, 0));
    modalEl = modalBox(modal.product.name, (<>
      <div className="overflow-y-auto p-4 flex flex-col gap-4">
        {slots.map((s) => (
          <div key={s.id}>
            <div className="text-sm font-bold mb-2">{s.name} <span className="text-xs text-[#4E535C] font-normal">{s.free ? (s.free > 1 ? Math.min(picked(picks, s), s.free) + '/' + s.free : '1') + ' included' : 'from ' + money(s.base)}{s.max > Math.max(1, s.free) ? ', up to ' + s.max : ''}</span></div>
            <div className="grid grid-cols-2 gap-2">
              {s.items.map((it) => { const n = count(s, it), full = picked(picks, s) >= s.max;
                return (
                  <div key={it.id} className={'border rounded-lg text-sm flex items-stretch ' + (n ? 'border-[#1677FF] bg-[#CADFFD]' : '')}>
                    <button onClick={() => put(s, it, s.max === 1 ? 1 - (s.free ? 0 : n) : n + 1)} className="flex-1 p-2 text-left">
                      <div className="font-medium">{it.name}</div>
                      <div className="text-xs text-[#4E535C]">{it.extra ? (it.extra > 0 ? '+ ' : '- ') + money(Math.abs(it.extra)) : s.free ? 'included' : ''}</div>
                    </button>
                    {n > 0 && s.max > 1 && <div className="flex items-center gap-1 pr-2">
                      <button aria-label={'One less of ' + it.name} onClick={() => put(s, it, n - 1)} className="w-7 h-7 rounded border bg-white"><Icon name="minus" size={16} /></button><b>{n}</b>
                      <button aria-label={'One more of ' + it.name} disabled={full} onClick={() => put(s, it, n + 1)} className="w-7 h-7 rounded border bg-white disabled:opacity-40"><Icon name="plus" size={16} /></button></div>}
                  </div>); })}
            </div>
          </div>))}
      </div>
      <div className="p-3 border-t"><button disabled={!!short} onClick={() => { const x = modal; setModal(null); putCombo(x.product, x.picks, x.line); }} className={'w-full ' + strong(!short)}>
        {short ? 'Choose: ' + short.name : (modal.line ? 'Change the order' : 'Add to order') + ' · ' + money(cost)}</button></div></>));
  }
  if (modal && modal.type === 'orders') modalEl = modalBox('Refund an order', (<>
    <div className="p-3 border-b flex gap-2">
      <input autoFocus value={modal.q} onChange={(e) => setModal({ ...modal, q: e.target.value })} onKeyDown={(e) => { if (e.key === 'Enter') searchOrders(modal.q); }} placeholder="Order reference, e.g. 00009" className="flex-1 border rounded-lg px-3 py-2 text-sm" />
      <button onClick={() => searchOrders(modal.q)} className={plain}>Search</button>
    </div>
    {modal.error && <div className="px-4 py-2 text-sm text-[#C22A39]">{modal.error}</div>}
    <div className="overflow-y-auto">
      {modal.loading && <div className="p-4 text-sm text-[#767A80]">Loading…</div>}
      {!modal.loading && (modal.list || []).length === 0 && <div className="p-4 text-sm text-[#4E535C]">No orders found.</div>}
      {!modal.loading && (modal.list || []).map((o) => { const done = o.state === K.oPaid || o.state === K.oPosted; return (
        <div key={o.id} className="px-4 py-2 border-b flex justify-between items-center text-sm gap-2">
          <div className="min-w-0"><div className="font-medium">{o.name}{o.isRefund ? ' (refund)' : ''}</div><div className="text-xs text-[#767A80] truncate">{[sayMoment(o.date), o.time && 'for ' + sayTime(o.time), o.customer, done ? '' : o.state === K.oCancelled ? 'Cancelled' : 'Not paid'].filter(Boolean).join(' · ')}</div></div>
          <div className="flex items-center gap-2 shrink-0"><span className="tabular-nums">{money(o.total)}</span>
            {done && !o.isRefund && o.left > 0 && <button onClick={() => pickRefund(o)} className="px-2 py-1 rounded border text-[#C22A39]">Refund</button>}</div>
        </div>); })}
    </div></>));
  if (modal && modal.type === 'parked') modalEl = modalBox('Parked orders', (
    <div className="overflow-y-auto">
      {parked.length === 0 && <div className="p-4 text-sm text-[#4E535C]">No parked orders. Use "Park" to put the current order aside.</div>}
      {parked.map((t) => (
        <div key={t.id} className="px-4 py-2.5 border-b flex justify-between items-center text-sm">
          <div><div className="font-medium">{t.customer ? t.customer.name : 'Walk-in'} · {inLines(t.cart || [])}</div><div className="text-xs text-[#767A80]">{sayMoment(t.at)}{t.time ? ' · for ' + sayTime(t.time) : ''}</div></div>
          <div className="flex items-center gap-2"><span className="tabular-nums">{money(t.total)}</span>
            <button onClick={() => resumeOrder(t)} className="px-3 py-1 rounded bg-[#1677FF] text-white">Resume</button>
            <button onClick={() => keepParked(parked.filter((x) => x.id !== t.id))} className="px-2 py-1 rounded border"><Icon name="x" size={16} /></button></div>
        </div>))}
    </div>));

  const pad = (keysList, onPress, active) => (
    <div className="grid grid-cols-4 gap-1">
      {keysList.map((k) => (
        <button key={k[0]} onClick={() => onPress(k[0])} disabled={!k[0]}
          className={'h-9 rounded text-sm font-bold border ' + (active === k[0] ? 'bg-[#1677FF] text-white border-[#1677FF]' : 'bg-white hover:bg-[#EBF0F6] border-[#E0E5EC]')}>{k[1]}</button>))}
    </div>);
  const toastEl = toast && <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-[#082C5E] text-white text-sm px-4 py-2 rounded-lg z-50">{toast}</div>;

  const pair = (left, right, className, key) => <div key={key || left} className={'flex justify-between gap-2 ' + (className || '')}><span>{left}</span><span className="tabular-nums">{right}</span></div>;
  // how the customer asks for an e-invoice later: the page as a code to scan and as its address, and the receipt's code
  function askView(page, s) {
    const q = qrPath(page + (page.includes('?') ? '&' : '?') + 'source=' + s.name + '%20' + s.code);
    return (
      <div className="flex gap-2 mt-2 items-start">
        {q && <svg viewBox={'0 0 ' + q.size + ' ' + q.size} width="92" height="92" className="shrink-0" shapeRendering="crispEdges"><rect width={q.size} height={q.size} fill="#fff" /><path d={q.path} fill="#000" /></svg>}
        <div className="min-w-0"><div className="font-bold">Need an e-invoice?</div><div className="text-[10px] break-all">{page}</div><div className="text-xs">Code: <b>{s.code}</b></div></div>
      </div>);
  }
  // the receipt, in the order Odoo prints it; amounts of a refund are shown without a minus
  function slipView(s) {
    const up = s.isRefund ? -1 : 1, n = (v) => (v * up).toFixed(2), co = sh.company, rule = <div className="border-t border-dashed border-[#4E535C] my-2"></div>;
    return (
      <div id="pos-receipt" className="bg-white w-[300px] p-4 text-xs leading-snug text-black">
        {co.logo && <img src={co.logo} alt="" className="max-h-16 mx-auto mb-1" />}
        <div className="text-center font-bold text-sm">{s.isRefund ? 'Refund ' : 'Ticket '}{s.name}</div>
        {s.refundOf && <div className="text-center">of {s.refundOf}</div>}
        <div className="text-center">{sayMoment(s.date)}</div>
        {s.cashier && <div className="text-center">Served by: {s.cashier}</div>}
        {s.customer && <div className="text-center font-bold mt-1">{s.customer}</div>}
        {s.vat && <div className="text-center">Tax ID: {s.vat}</div>}
        {s.preset && <div className="text-center">{s.preset}{s.time ? ': ' + sayTime(s.time, s.date) : ''}</div>}
        {sh.header && <div className="text-center whitespace-pre-line mt-1">{sh.header}</div>}
        {rule}
        {s.lines.map((l) => (
          <div key={l.id} className={'mb-1 ' + (l.child ? 'pl-3' : '')}>
            <div className="flex justify-between gap-2"><span>{l.qty * up} {l.name}</span>{!l.child && <span className="tabular-nums">{n(l.shown)}</span>}</div>
            {!l.child && !l.parent && l.price > 0 && Math.abs(l.qty) !== 1 && <div className="text-xs pl-3">{l.each.toFixed(2)} / unit</div>}
            {l.disc > 0 && !l.child && <div className="text-xs pl-3">{l.disc}% discount off{l.parent ? '' : ' on ' + l.each.toFixed(2)}</div>}
            {l.lots.length > 0 && <div className="text-xs pl-3">SN/Lot: {l.lots.join(', ')}</div>}
            {l.note && <div className="text-xs pl-3 italic">{l.note}</div>}
          </div>))}
        {s.note && <div className="italic">{s.note}</div>}
        {rule}
        {pair(s.taxed ? 'Subtotal without tax' : 'Subtotal', n(s.sub))}
        {s.taxes.map((t) => <div key={t.id}>{pair(t.name + (t.rate ? '' : ' (0%)'), n(t.amount))}<div className="text-xs pl-3 text-[#4E535C]">Base {n(t.base)}</div></div>)}
        {s.rounding !== 0 && pair('Rounding', n(s.rounding))}
        {pair('Total', money(R(s.total + s.rounding) * up), 'font-bold text-sm mt-1')}
        {s.off > 0.004 && !s.isRefund && pair('Discount', s.off.toFixed(2))}
        {rule}
        {s.pays.map((p, i) => pair(p.name, n(p.amount), '', 'pay' + i))}
        {s.change > 0 && pair('Change', s.change.toFixed(2), 'font-bold')}
        {pair('Total Items', String(s.items))}
        {co.page && s.code && !s.isRefund && s.total >= 0 && !s.invoice && askView(co.page, s)}
        {rule}
        <div className="text-center">
          <div className="font-bold">{sh.name}</div>
          {co.name && <div>{co.name}</div>}
          {co.address && <div className="whitespace-pre-line">{co.address}</div>}
          {[co.phone && 'Tel: ' + co.phone, co.email, co.website].filter(Boolean).map((x) => <div key={x}>{x}</div>)}
          {co.registration ? <div>{co.registration}</div> : co.vat && <div>Tax ID: {co.vat}</div>}
          {co.sst && co.sst !== 'NA' && <div>SST {co.sst}</div>}
          {sh.footer && <div className="whitespace-pre-line mt-1">{sh.footer}</div>}
        </div>
      </div>);
  }

  if (screen === 'receipt' && result) return (
    <div className={shell}>
      {header}
      <div className="flex-1 flex items-start justify-center gap-6 p-4 overflow-y-auto">
        {result.ok ? (result.slip ? slipView(result.slip)
          : <div className="bg-white p-6 rounded-xl max-w-md text-sm">Order {result.name} is saved. Its receipt could not be read: open it from Orders.</div>
        ) : (
          <div className="bg-white p-6 rounded-xl max-w-md">
            <div className="text-[#C22A39] font-bold mb-2">The {result.isRefund ? 'refund' : 'sale'} was not completed</div>
            <div className="text-sm mb-3">{result.error}</div>
            {result.undone && <div className="text-sm text-[#4E535C]">{result.undone}</div>}
          </div>)}
        <div className="flex flex-col gap-3 w-60">
          {result.ok && <div className={'p-3 rounded-lg text-sm ' + (result.isPaid ? 'bg-[#E8F6EB] text-[#1A6130]' : 'bg-[#FFF5E0] text-[#7A5200]')}>
            {result.isPaid ? (result.isRefund ? 'Refund paid. A return transfer is created automatically for goods.' : 'Paid. The delivery transfer is created automatically.') : 'Saved, but the order is not marked Paid yet. Check it in POS Orders.'}</div>}
          {result.ok && <button onClick={() => window.print()} className="py-3 rounded-lg bg-white border font-bold"><Icon name="print" size={16} /> Print receipt</button>}
          {!result.ok && cart.length > 0 && <button onClick={() => { setResult(null); setScreen(unpaid ? 'payment' : 'products'); }} className="py-3 rounded-lg bg-white border font-bold">Back to the order</button>}
          <button onClick={clearOrder} className="py-4 rounded-lg bg-[#1677FF] text-white font-bold text-base">New Order</button>
        </div>
      </div>
      {toastEl}{modalEl}
    </div>);

  if (screen === 'payment') return (
    <div className={shell}>
      {header}
      <div className="flex flex-1 overflow-hidden">
        <div className="w-56 bg-white border-r p-3 flex flex-col gap-2">
          <button onClick={() => { if (!unpaid) { setScreen('products'); return; } clearOrder(); go('orders'); }} disabled={!!busy} className="text-sm text-left text-[#4E535C] mb-1"><Icon name="back" size={16} /> {unpaid ? 'Back to Orders' : 'Back to order'}</button>
          <div className="text-xs uppercase text-[#767A80] font-bold">{payOut ? 'Pay out with' : 'Payment methods'}</div>
          {sh.methods.length === 0 && <div className="text-sm text-[#C22A39]">No active payment methods on this POS Configuration.</div>}
          {sh.methods.map((pm) => (
            <button key={pm.id} onClick={() => addPay(pm)} disabled={!!busy} className="py-2.5 px-3 rounded-lg border bg-[#F5F9FE] hover:bg-[#EBF0F6] text-left font-bold">
              <Icon name={pm.isCash ? 'cash' : pm.onAccount ? 'book' : 'card'} size={16} /> {pm.name}</button>))}
          {customer && sh.methods.some((pm) => pm.onAccount) && (
            <div className="text-xs text-[#4E535C] border-t pt-2">{customer.name} owes {money(customer.owes)}{customer.limit !== null ? ', limit ' + money(customer.limit) : ''}
              {customer.limit !== null && tenders.some((p) => p.onAccount) && customer.owes + tenders.filter((p) => p.onAccount).reduce((a, p) => a + p.amount, 0) > customer.limit && <div className="text-[#C22A39] font-bold">This sale goes over the limit.</div>}</div>)}
        </div>
        <div className="flex-1 flex flex-col p-4 gap-3 overflow-y-auto">
          <div className="text-center">
            <div className="text-sm text-[#4E535C]">{!st.covered ? (payOut ? 'Still to pay out' : 'Remaining') : st.change ? 'Change' : payOut ? 'Ready to pay out' : 'Paid in full'}</div>
            <div className={'text-4xl font-bold ' + (st.covered ? 'text-[#1A6130]' : 'text-[#151A21]')}>{money(Math.abs(st.covered ? st.change : st.left))}</div>
            <div className="text-sm text-[#4E535C] mt-1">{payOut ? 'Refund total ' : 'Total due '}{money(Math.abs(totals.total))}{st.rounding ? ' · Rounding ' + (payOut ? -st.rounding : st.rounding).toFixed(2) : ''}</div>
          </div>
          <div className="bg-white rounded-xl border divide-y">
            {pays.length === 0 && <div className="p-3 text-sm text-[#767A80] text-center">Choose a payment method on the left.</div>}
            {pays.map((p) => (
              <div key={p.key} onClick={() => { if (p.was) return; setPaySel(p.key); setPayBuf(''); }} className={'flex items-center justify-between px-4 py-2.5 cursor-pointer ' + (paySel === p.key ? 'bg-[#CADFFD]' : '')}>
                <span className="font-medium">{p.name}</span>
                <div className="flex items-center gap-3">
                  <span className="tabular-nums text-base">{num(p.amount).toFixed(2)}</span>
                  {p.was ? <span className="text-xs text-[#4E535C]">paid before</span> : <button onClick={(e) => { e.stopPropagation(); setPays((prev) => prev.filter((x) => x.key !== p.key)); }} disabled={!!busy} className="text-[#C22A39] text-base"><Icon name="x" size={16} /></button>}
                </div>
              </div>))}
          </div>
          {(payProblem || (unpaid && signsWhy)) && <div className="text-sm text-[#C22A39]">{payProblem || signsWhy}</div>}
          <div className="flex gap-4 items-start">
            <div className="w-72">{pad([['1', '1'], ['2', '2'], ['3', '3'], ['+10', '+10'], ['4', '4'], ['5', '5'], ['6', '6'], ['+20', '+20'], ['7', '7'], ['8', '8'], ['9', '9'], ['+50', '+50'], ['.', '.'], ['0', '0'], ['back', <Icon name="erase" size={16} />], ['+100', '+100']], pressPayPad, '')}</div>
            <div className="flex-1 flex flex-col gap-2">
              <textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="Customer note (optional)" className="border rounded-lg p-2 text-sm h-16" />
              <button onClick={validate} disabled={!canValidate} className={'py-4 rounded-xl font-bold text-xl ' + (canValidate ? 'bg-[#1677FF] text-white' : 'bg-[#C1C7CF] text-[#4E535C]')}>
                {busy || (payOut ? 'Validate refund' : 'Validate')}</button>
              {!selling && <div className="text-xs text-[#7A5200]">Open a session for this POS before taking payment.</div>}
            </div>
          </div>
        </div>
      </div>
      {toastEl}{modalEl}
    </div>);

  const selLine = cart.find((l) => l.key === sel);
  return (
    <div className={shell + ' select-none'}>
      {header}
      <div className="flex flex-1 overflow-hidden">
        <div className="w-[40%] flex flex-col bg-white border-r min-h-0">
          <div className="flex-1 overflow-y-auto min-h-0">
            {cart.length === 0 && <div className="h-full flex items-center justify-center text-[#767A80] text-sm p-4 text-center">Tap a product or scan a barcode to start.</div>}
            {all.map((l) => { const bad = lotsMissing(l); return (
              <div key={l.key} onClick={() => { if (l.kind) { setToast(l.kind === 'fee' ? 'The service charge follows the order.' : 'You cannot edit a discount line.'); return; } setSel(l.comboParent && !l.tracked && cart.some((x) => x.key === l.comboParent) ? l.comboParent : l.key); setBuf(''); }}
                className={'px-3 py-1.5 border-b ' + (l.kind ? 'bg-[#F5F9FE] ' : 'cursor-pointer ') + (sel === l.key ? 'bg-[#CADFFD] border-l-4 border-l-[#1677FF]' : '')}>
                <div className="flex justify-between gap-2"><span className={'text-sm ' + (l.comboParent ? 'text-[#4E535C] pl-3' : 'font-medium')}>{l.name}</span>{!l.comboParent && <span className="tabular-nums text-sm">{shownFor(l).toFixed(2)}</span>}</div>
                <div className={'text-xs text-[#4E535C] ' + (l.comboParent ? 'pl-3' : '')}>{l.comboParent ? l.qty + ' ×' + moreFor(l.piece) : l.qty + ' × ' + unitOf(l).toFixed(2)}{l.disc && !l.comboParent ? ' · ' + l.disc + '% off' : ''}{l.manualPrice ? ' · price set' : ''}{l.rates.included ? ' · tax included' : ''}
                  {(l.lots || []).length > 0 && <span className="text-[#4E535C]"> · {l.lots.map((x) => x.name).join(', ')}</span>}
                  {bad && <span className="text-[#C22A39] font-bold"> · {l.tracked === 'Serial' ? 'serials needed: ' + Math.abs(l.qty) : 'lot needed'}</span>}</div>
                {l.note && <div className={'text-xs italic text-[#4E535C] ' + (l.comboParent ? 'pl-3' : '')}>{l.note}</div>}
              </div>); })}
          </div>
          <div className="px-3 py-1.5 border-t text-sm">
            {listName && <div className="text-xs text-[#4E535C]">Pricelist: {listName}</div>}
            <div className="flex justify-between text-[#4E535C]"><span>Taxes</span><span>{money(totals.tax)}</span></div>
            <div className="flex justify-between font-bold text-base"><span>{payOut ? 'Refund' : 'Total'}</span><span>{money(payOut ? Math.abs(totals.total) : totals.total)}</span></div>
            {signsWhy && <div className="text-xs text-[#C22A39]">{signsWhy}</div>}
          </div>
          <div className="p-2 border-t">{pad([['1', '1'], ['2', '2'], ['3', '3'], ['qty', 'Qty'], ['4', '4'], ['5', '5'], ['6', '6'], ['disc', mayPrice ? '% Disc' : <><Icon name="lock" size={14} /> Disc</>], ['7', '7'], ['8', '8'], ['9', '9'], ['price', mayPrice ? 'Price' : <><Icon name="lock" size={14} /> Price</>], [isRefund ? '' : 'sign', isRefund ? '' : '+/-'], ['0', '0'], ['.', '.'], ['back', <Icon name="erase" size={16} />]], pressPad, mode)}</div>
          <div className="p-2 pt-0 flex gap-1.5">
            <button onClick={clearOrder} disabled={readOnly || (cart.length === 0 && !customer)} className="px-3 py-3 rounded-lg border text-sm">Clear</button>
            <button onClick={parkOrder} disabled={readOnly || cart.length === 0 || isRefund} className="px-3 py-3 rounded-lg border text-sm">Park</button>
            {selLine && selLine.tracked && !selLine.refundedLine && <button onClick={() => { const p = sh.products[selLine.productId]; if (p) openLots(p, selLine.key); }} className="px-3 py-3 rounded-lg border text-sm">Serials</button>}
            {selLine && selLine.picks && <button onClick={() => openCombo(sh.products[selLine.productId], selLine)} disabled={readOnly || !sh.products[selLine.productId]} className="px-3 py-3 rounded-lg border text-sm">Choices</button>}
            <button onClick={goPay} disabled={readOnly || !signsOk}
              className={'flex-1 py-3 rounded-lg font-bold text-base ' + (signsOk && !readOnly ? 'bg-[#1677FF] text-white' : 'bg-[#C1C7CF] text-[#4E535C]')}>{payOut ? 'Refund' : 'Payment'}</button>
          </div>
        </div>
        <div className="flex-1 flex flex-col p-2.5 overflow-hidden min-h-0">
          <div className="flex gap-2 mb-2">
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products, reference or barcode" className="flex-1 border rounded-lg px-3 py-1.5 text-sm bg-white" />
            {search && <button onClick={() => setSearch('')} className="px-3 rounded-lg border bg-white text-sm"><Icon name="x" size={16} /></button>}
          </div>
          {tabRows.map((r, i) => (
            <div key={i} className="flex gap-1.5 overflow-x-auto pb-2 shrink-0">
              {r.map((t) => { const on = t.id === chosen || (byTabs && chosen && above(chosen).includes(t.id));
                return <button key={t.id || 'all'} onClick={() => setTab(t.id)} style={!on && t.color ? { borderColor: t.color, background: t.color + '22' } : on && t.color ? { background: t.color, borderColor: t.color } : undefined}
                  className={'px-3 py-1 rounded-full text-sm whitespace-nowrap border ' + (on ? 'bg-[#1677FF] text-white border-[#1677FF]' : 'bg-white')}>{t.name}</button>; })}
            </div>))}
          <div className="flex-1 overflow-y-auto grid grid-cols-4 gap-2 content-start min-h-0">
            {tiles.map((l) => { const many = l.length > 1, p = l.slice().sort((a, b) => priceFor(a, 1) - priceFor(b, 1))[0], pr = priceFor(p, 1), name = many ? p.family : p.name; return (
              <button key={p.tmplId} title={name} onClick={() => (many ? tapFamily(l) : tapProduct(p))} disabled={readOnly} className="bg-white rounded-lg border p-2 text-left hover:border-[#1677FF] active:scale-95 transition flex flex-col h-32">
                <div className="h-8 w-8 rounded bg-[#CADFFD] text-[#004DBA] font-bold flex items-center justify-center text-xs mb-1">{initials(name)}</div>
                <div className="text-xs font-medium leading-tight line-clamp-2 flex-1 break-words">{name}</div>
                <div className="flex justify-between items-end"><span className="text-xs font-bold">{many && l.some((x) => priceFor(x, 1) !== pr) && 'from '}{pr !== p.price && <s className="text-[#767A80] mr-1">{p.price.toFixed(2)}</s>}{money(pr)}</span>
                  {(many || p.tracked || p.isCombo) && <span className="text-xs text-[#7A5200]">{many ? l.length + ' kinds' : p.isCombo ? 'Combo' : p.tracked}</span>}</div>
              </button>); })}
            {shown.length === 0 && <div className="col-span-4 text-center text-sm text-[#767A80] py-10">{sh.catalog.length ? 'No products match.' : 'No product is sold here. Tick "Available in POS" on the products to sell.'}</div>}
          </div>
        </div>
      </div>
      {toastEl}{modalEl}
    </div>);
}

// '08:30' in minutes after midnight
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
// Printed from the receipt, only the receipt comes out, whatever page the register stands on: a copy of it stands alone on the paper.
function printReceiptOnly() {
  const all = document.documentElement; let copy = null;
  const off = () => { if (copy) copy.remove(); copy = null; all.classList.remove('pos-till-prints'); };
  const on = () => {
    off();
    const receipt = document.getElementById('pos-receipt');
    if (!receipt || !receipt.getClientRects().length) return;                      // another page is on the screen: it prints as it is
    copy = document.createElement('div'); copy.className = 'pos-till pos-till-paper'; copy.appendChild(receipt.cloneNode(true));
    document.body.appendChild(copy); all.classList.add('pos-till-prints');
  };
  window.addEventListener('beforeprint', on); window.addEventListener('afterprint', off);
  return () => { off(); window.removeEventListener('beforeprint', on); window.removeEventListener('afterprint', off); };
}
// Every rule of till.css stands under .pos-till, so the register brings its own look and touches nothing around it.
export default function Register(props) {
  useEffect(printReceiptOnly, []);
  return <div className="pos-till"><Till {...props} /></div>;
}

// a shop before it is read
function nothing() { return { name: '', manager: false, methods: [], products: {}, catalog: [], packs: {}, combos: {}, taxes: {}, rules: [], tabs: [], tabUp: {}, lists: [], list: '', position: '', rounding: null, presets: [], contacts: [], stock: '', unread: [] }; }
