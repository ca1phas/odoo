import React, { useState, useEffect, useRef } from 'react';
import { callWs, currentUser, pushUniqueId, runButton, appId } from './hap';
import { useNav } from './ui/nav';

// Live POS cashier screen, ported from the "Terminal Cashier Screen" custom field
// (POS Terminal Workbench) to a custom view. `terminal` is the full workbench row
// (GetRowDetail rowData + rowid) picked on the terminal picker screen.
export default function POSTerminal({ terminal, onBack, visible, readOnly: ro }) {
  const { go } = useNav();
  const W = {
    sessions: '6ad9aacbcf181d9d863397cc', configs: '6ad9aab28b55cec05721f228',
    methods: '6ad9aa9f021d1ae0606ccf5b', variants: '6aa90c161204328eb1af1b82',
    products: '6aa8ea0c4a22ad87b728cf0b', taxes: '6aad1034805aef703286ac2f',
    contacts: '6aa8a3b34a22ad87b728c4fe', orders: '6ad9d4a58b55cec05721fde6',
    lines: '6ad9d4bfcf181d9d8633a2aa', payments: '6ad9d4d8fe0c0b51fb8e347c',
    presets: '6adaee45cf181d9d8633c39c', combos: '6adaf89a8b55cec057221db5',
    comboItems: '6adaf8aa021d1ae0606cf66c', packLots: '6adaffb2021d1ae0606cf78b',
    lots: '6ac3227691143e1169ecc09f', rules: '6abd1f790e590eb436fdd8af',
    categs: '6aaa60e17d58b0f44930f052', workbench: '6ae057d18b55cec05722b722',
    quants: '6ac323b20e590eb436fe2e1c',
  };
  const F = {
    wbConfig: '6ae057d2cf693fce891b8b4a', wbCustomer: '6ae057d2cf693fce891b8b4f',
    wbPreset: '6ae057d2cf693fce891b8b52', wbName: '6ae057d2cf693fce891b8b48',
    wbStatus: '6ae057d2cf693fce891b8b49', wbSession: '6ae057d2cf693fce891b8b4c',
    wbCurRef: '6ae057d2cf693fce891b8b51', wbLast: '6ae057d2cf693fce891b8b54',
    wbCount: '6ae057d2cf693fce891b8b55', wbTotal: '6ae057d2cf693fce891b8b56',
    wbCart: '6ae057d2cf693fce891b8b57', wbParked: '6ae057d2cf693fce891b8b58',
    cfgName: '6ad9aab2fe0c0b51fb8e2607', cfgCompany: '6ad9aab2fe0c0b51fb8e2608',
    cfgMethods: '6ad9aab2fe0c0b51fb8e260c', cfgFeeProduct: '6aeb10edcf181d9d8636a38b',
    sesName: '6ad9aacb8b55cec05721f232', sesConfig: '6ad9aacb8b55cec05721f233',
    sesState: '6ad9aacb8b55cec05721f236', sesCount: '6adae87f021d1ae0606cf4ec',
    sesTotal: '6adae87f021d1ae0606cf4ed',
    pmName: '6ad9aa9fcf181d9d8633979c', pmType: '6ad9aa9fcf181d9d8633979d',
    pmSeq: '6ad9aa9fcf181d9d8633979e', pmActive: '6ad9aa9fcf181d9d8633979f',
    vCode: '6aa90c161204328eb1af1b83', vBarcode: '6aa90c161204328eb1af1b84',
    vActive: '6aa90c69f363582dd37a622e', vTmpl: '6aa90c7d4a22ad87b728e9f0',
    vDisplay: '6aa90cd04720c515252bf923', vSale: '6aa90d9c4720c515252bf93c',
    vCost: '6aa90c69f363582dd37a6229',
    pName: '6aa8ea0c4a22ad87b728cf0c', pType: '6aa8ea161204328eb1af1017',
    pPrice: '6aa8ea161204328eb1af1018', pActive: '6aa8ea161204328eb1af1021',
    pCateg: '6aaa612ee43d174ab374a1e5', pTaxes: '6aad156dbd43f55762c758c2',
    pTrack: '6ac668b35e337edf2bf21647', pCost: '6aa8ea161204328eb1af1019',
    tName: '6aad104e7d58b0f4493141f9', tAmount: '6aad104e7d58b0f4493141fc',
    cName: '6aa8a3b34a22ad87b728c4ff', cPhone: '6aa8a452f363582dd37a50da',
    cEmail: '6aa8a452f363582dd37a50d9', cPricelist: '6abd23f80e590eb436fdd8de',
    catParent: '6aaa62f67d58b0f44930f094',
    oName: '6ad9d4a68b55cec05721fdf0', oSession: '6ad9d4a68b55cec05721fdf1',
    oPartner: '6ad9d4a68b55cec05721fdf3', oDate: '6ad9d4a68b55cec05721fdf5',
    oUser: '6ad9d4a68b55cec05721fdf6', oState: '6ad9d4a68b55cec05721fdf7',
    oCompany: '6ad9d4a68b55cec05721fdf8', oNote: '6ad9d4a68b55cec05721fdfa',
    oPreset: '6adaee72fe0c0b51fb8e5483', oTotal: '6ad9d4f8021d1ae0606cd7bb',
    oChange: '6ae9d8a3cf693fce891ca7d3', oRefundOf: '6ae993d1cf181d9d86356ac4',
    oRefundable: '6ae9da43fe0c0b51fb900ac8',
    lOrder: '6ad9d4bfcf181d9d8633a2b5', lProduct: '6ad9d4bfcf181d9d8633a2b7',
    lPrice: '6ad9d4bfcf181d9d8633a2b9', lQty: '6ad9d4bfcf181d9d8633a2ba',
    lDisc: '6ad9d4bfcf181d9d8633a2bb', lTax: '6ad9d4bfcf181d9d8633a2bc',
    lNote: '6ad9d4bfcf181d9d8633a2be', lName: '6ad9d4bfcf181d9d8633a2b4',
    lComboParent: '6adaf90dcf181d9d8633c436', lComboItem: '6adaf90dcf181d9d8633c438',
    lIsComboParent: '6adaf90dcf181d9d8633c43a', lRefunded: '6ae993d4cf693fce891c9aa8',
    lRefundable: '6ae9da3bcf693fce891ca817',
    pyOrder: '6ad9d4d8cf693fce891ab866', pyMethod: '6ad9d4d8cf693fce891ab868',
    pyAmount: '6ad9d4d8cf693fce891ab86a', pyDate: '6ad9d4d8cf693fce891ab86b',
    pyUser: '6ad9d4d8cf693fce891ab86c', pySession: '6adae743cf181d9d8633c2c3',
    prName: '6adaee45cf693fce891ad87d', prReturn: '6adaee45cf693fce891ad87e',
    prFee: '6adaee45cf693fce891ad880', prFeeType: '6adaee45cf693fce891ad881',
    prFeeAmt: '6adaee45cf693fce891ad882', prConfigs: '6adaee45cf693fce891ad886',
    cbName: '6adaf89a8b55cec057221dbf', cbSeq: '6adaf89a8b55cec057221dc0',
    cbMax: '6adaf89a8b55cec057221dc3', cbProducts: '6adaf89a8b55cec057221dc5',
    ciName: '6adaf8aacf693fce891ad91f', ciCombo: '6adaf8aacf693fce891ad920',
    ciProduct: '6adaf8aacf693fce891ad922', ciExtra: '6adaf8aacf693fce891ad924',
    plName: '6adaffb2cf693fce891ada5c', plLine: '6adaffb2cf693fce891ada5d',
    plProduct: '6adaffb2cf693fce891ada5f', plLot: '6adaffb2cf693fce891ada61',
    plQty: '6adaffb2cf693fce891ada63', plOrder: '6adaffea8b55cec057221ed5',
    lotName: '6ac322ae6f62fbbb4fe6e61f', lotProduct: '6ac327550e590eb436fe2f76',
    lotActive: '6ac322ae6f62fbbb4fe6e623',
    rCompute: '6abd21b591143e1169ec64db', rFixed: '6abd21b591143e1169ec64dc',
    rDisc: '6abd21b591143e1169ec64dd', rMarkup: '6abd21b591143e1169ec64de',
    rBase: '6abd21b591143e1169ec64df', rRound: '6abd21b591143e1169ec64e0',
    rExtra: '6abd21b591143e1169ec64e1', rMinQty: '6abd21b591143e1169ec64e4',
    rStart: '6abd21b591143e1169ec64e5', rEnd: '6abd21b591143e1169ec64e6',
    rCateg: '6abd21b90e590eb436fdd8b9', rTmpl: '6abd21b90e590eb436fdd8bb',
    rVariant: '6abd21b90e590eb436fdd8bd', rBasePl: '6abd21b90e590eb436fdd8bf',
    rPricelist: '6abd220d5e337edf2bf15940',
    qProduct: '6ac3276091143e1169ecc22d', qLot: '6ac3276091143e1169ecc227',
    qQty: '6ac323b70e590eb436fe2e28', qUsage: '6ac3cb640e590eb436fe40e7',
  };
  const K = {
    inProgress: '6d774597-6396-4d6e-9640-ee4fe3cd1ac6', orderNew: 'b73e3f4d-9bc6-4012-8061-3d36df953cff',
    orderPaid: '33b849b3-2374-43a8-a253-f34446a64f47', orderPosted: '06ac3f60-8ac2-496d-98e7-d994a578666b',
    combo: '7be25a99-cd29-4d30-a0bd-7fe88692267c', cash: 'af7ae9dd-0516-42fd-9c5b-c8d566c4987e',
    serial: '6b007aa7-9beb-499b-a879-34994f220fdf', lots: 'd36d1a50-fe71-4740-bb56-f0cea3a35b7b',
    feePct: '4f0c2fad-6d8d-4fe6-8203-041803c46cd4',
    rDiscount: '9d95eb54-dfe1-410b-a513-32963b60ffb7', rSurcharge: '40d29df9-471d-447e-bc9b-720a58438316',
    rFixed: 'ddd0ab60-6b1e-4546-ba03-fc5842f68b7d', rBaseCost: '728a7720-b1c1-494f-a4c7-54fc0c4e6d0f',
    rBaseOther: '79ae8927-49f8-4a4f-9cc0-4dccd166fd71',
    wbOpen: '56d6f668-09db-4953-9d3c-d79f62109d66', wbBusy: '31088e67-b16f-4c09-bfec-6d51727abda2',
    wbClosed: 'd5fb895a-ae69-4601-bca7-42c49f3a2c8f', orderCancelled: '36e1fd7e-e1fa-4ef8-903f-4a5c76a98daa', internal: '0dd190ef-13b5-416f-8ef0-cb9345fcdb6c',
  };

  const fd = terminal || {};
  const fval = (id) => fd[id] || '';
  const recordId = fd.rowid || '';
  const configId = (rel(fval(F.wbConfig))[0] || {}).sid || '';
  const wbCustomer = rel(fval(F.wbCustomer))[0] || null;
  const wbPresetId = (rel(fval(F.wbPreset))[0] || {}).sid || '';
  const readOnly = !!ro;

  const [boot, setBoot] = useState({ loading: true, error: '' });
  const [config, setConfig] = useState(null);
  const [session, setSession] = useState(null);
  const [methods, setMethods] = useState([]);
  const [catalog, setCatalog] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [presets, setPresets] = useState([]);
  const [combos, setCombos] = useState({});
  const [rules, setRules] = useState([]);
  const [catParents, setCatParents] = useState({});
  const [feeProduct, setFeeProduct] = useState(null);
  const [cart, setCart] = useState([]);
  const [refundOf, setRefundOf] = useState(null);
  const [isManager, setIsManager] = useState(false);
  const [sel, setSel] = useState(null);
  const [mode, setMode] = useState('qty');
  const [buf, setBuf] = useState('');
  const [cat, setCat] = useState('All');
  const [search, setSearch] = useState('');
  const [customer, setCustomer] = useState(null);
  const [presetId, setPresetId] = useState('');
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
  const scanRef = useRef({ buf: '', t: 0 });
  const wbRef = useRef({ status: '', cart: '' });
  const cartKey = 'pos-cart-' + (recordId || 'new');
  const txnKey = 'pos-txn-' + (recordId || 'new');

  useEffect(() => { setCustomer(wbCustomer ? { id: wbCustomer.sid, name: wbCustomer.name, pricelist: '' } : null); if (wbCustomer) loadCustomer(wbCustomer.sid, wbCustomer.name); }, [fval(F.wbCustomer)]);
  useEffect(() => { setPresetId(wbPresetId); }, [wbPresetId]);
  // Read parked orders from the record itself, so it works when the field is hidden on the form.
  useEffect(() => {
    if (!recordId) { setParked([]); return; }
    detail(W.workbench, recordId).then((d) => { try { setParked(JSON.parse(d[F.wbParked] || '[]') || []); } catch (e) { setParked([]); } }).catch(() => {});
  }, [recordId]);
  useEffect(() => { load(); }, [configId]);
  // Coming back to the register (e.g. after opening a session) picks up the current session.
  const seenRef = useRef(false);
  useEffect(() => { if (!visible) return; if (seenRef.current && !boot.loading) refreshSession(); seenRef.current = true; }, [visible]);
  useEffect(() => { try { const c = JSON.parse(localStorage.getItem(cartKey) || 'null'); if (c && Array.isArray(c.cart)) { setCart(c.cart); setRefundOf(c.refundOf || null); } } catch (e) {} }, [cartKey]);
  useEffect(() => { try { localStorage.setItem(cartKey, JSON.stringify({ cart, refundOf })); } catch (e) {} }, [cart, refundOf]);
  useEffect(() => { if (toast) { const t = setTimeout(() => setToast(''), 2800); return () => clearTimeout(t); } }, [toast]);
  // Keep the terminal record's live fields in step with the screen (debounced).
  useEffect(() => {
    if (!recordId || readOnly || boot.loading) return;
    const t = setTimeout(() => {
      const status = !session ? K.wbClosed : cart.length ? K.wbBusy : K.wbOpen;
      const cartJson = cart.length ? JSON.stringify({ refundOf: refundOf ? refundOf.name : '', lines: cart.map((l) => ({ product: l.name, qty: l.qty, price: l.price, disc: l.disc, lots: (l.lots || []).map((x) => x.name) })) }) : '';
      const ctl2 = [];
      if (status !== wbRef.current.status) ctl2.push(ctl(F.wbStatus, 9, JSON.stringify([status])));
      if (cartJson !== wbRef.current.cart) ctl2.push(ctl(F.wbCart, 2, cartJson));
      if (!ctl2.length) return;
      wbRef.current = { status, cart: cartJson };
      updateWb(ctl2);
    }, 1500);
    return () => clearTimeout(t);
  }, [cart, session, boot.loading]);

  const api = callWs;
  async function rows(worksheetId, filterControls, keyWords) {
    let out = [], page = 1;
    while (page < 20) {
      const r = await api('GetFilterRows', { worksheetId, pageSize: 500, pageIndex: page, searchType: 1, status: 1, keyWords: keyWords || '', filterControls: filterControls || [] });
      if (!r || r.resultCode !== 1) throw new Error('Could not read worksheet ' + worksheetId + ' (code ' + (r && r.resultCode) + ')');
      out = out.concat(r.data || []);
      if (!r.data || r.data.length < 500) break;
      page++;
    }
    return out;
  }
  const relEq = (controlId, id) => [{ controlId, dataType: 29, spliceType: 1, filterType: 24, values: [id] }];
  async function detail(worksheetId, rowId) {
    const r = await api('GetRowDetail', { worksheetId, rowId, getType: 1 });
    try { return JSON.parse(r.rowData || '{}'); } catch (e) { return {}; }
  }
  // The list endpoint returns only some fields per row; read each row in full.
  async function full(worksheetId, list) {
    const ids = list.map((r) => r.rowid);
    const out = [];
    for (let i = 0; i < ids.length; i += 8) {
      const part = await Promise.all(ids.slice(i, i + 8).map((id) => detail(worksheetId, id).then((d) => ({ ...d, rowid: id }))));
      out.push(...part);
    }
    return out;
  }
  const rowsFull = async (ws, fc) => full(ws, await rows(ws, fc));
  async function add(worksheetId, controls) {
    const r = await api('AddWorksheetRow', { worksheetId, rowStatus: 1, receiveControls: controls.filter(Boolean),
      pushUniqueId: pushUniqueId() });
    if (!r || r.resultCode !== 1 || !r.data || !r.data.rowid) throw new Error('Saving to ' + worksheetId + ' failed (code ' + (r && r.resultCode) + ')');
    return r.data;
  }
  async function del(worksheetId, rowIds) {
    if (!rowIds.length) return;
    const r = await api('DeleteWorksheetRows', { appId: appId(), worksheetId, rowIds });
    if (r && r.resultCode !== undefined && r.resultCode !== 1) throw new Error('Could not remove records from ' + worksheetId);
  }
  // Sale journal: every record a sale creates is noted here (and in localStorage) until all
  // payments are recorded, so a failed or interrupted sale can be fully undone.
  const jRead = () => { try { return JSON.parse(localStorage.getItem(txnKey) || 'null'); } catch (e) { return null; } };
  const jWrite = (j) => { try { if (j) localStorage.setItem(txnKey, JSON.stringify(j)); else localStorage.removeItem(txnKey); } catch (e) {} };
  async function rollback(j) {
    if (!j || !j.created || !j.created.length) { jWrite(null); return 0; }
    // Never undo an order the server already marked paid.
    const ord = j.created.find((c) => c.ws === W.orders);
    if (ord) {
      try { const d = await detail(W.orders, ord.id); const st = keys(d[F.oState])[0]; if (st === K.orderPaid || st === K.orderPosted) { jWrite(null); return -1; } } catch (e) {}
    }
    let n = 0;
    for (const ws of [W.payments, W.packLots, W.lines, W.orders]) {
      const ids = j.created.filter((c) => c.ws === ws).map((c) => c.id);
      if (ids.length) { await del(ws, ids); n += ids.length; }
    }
    jWrite(null);
    return n;
  }
  async function updateWb(controls) {
    try { await api('UpdateWorksheetRow', { worksheetId: W.workbench, rowId: recordId, newOldControl: controls }); } catch (e) {}
  }

  async function load() {
    setBoot({ loading: true, error: '' });
    try {
      const pending = jRead();
      if (pending && pending.created && pending.created.length) {
        try { const n = await rollback(pending); if (n > 0) setToast('An unfinished sale from ' + String(pending.at || '').slice(11, 16) + ' was undone (' + n + ' records removed).'); }
        catch (e) { setToast('An unfinished sale could not be undone: ' + e.message); }
      }
      // Manager rights = may edit this POS Configuration (POS Manager role or app admin).
      try { const pr = await api('GetRowDetail', { worksheetId: W.configs, rowId: configId, getType: 1 }); setIsManager(!!pr && pr.allowEdit === true); } catch (e) { setIsManager(false); }
      if (!configId) throw new Error('Pick a POS Configuration on this terminal record first.');
      const [cfgs, sess, pms, vars, prods, taxes, ctcs, prs, cbs, cis, rls, cats] = await Promise.all([
        rowsFull(W.configs), rows(W.sessions), rowsFull(W.methods), rowsFull(W.variants), rowsFull(W.products), rowsFull(W.taxes),
        rows(W.contacts), rowsFull(W.presets), rowsFull(W.combos), rowsFull(W.comboItems), rowsFull(W.rules), rowsFull(W.categs)]);
      const cfg = cfgs.find((r) => r.rowid === configId);
      if (!cfg) throw new Error('The linked POS Configuration was not found or you cannot see it.');
      setConfig({ id: cfg.rowid, name: cfg[F.cfgName], company: (rel(cfg[F.cfgCompany])[0] || {}).sid || '' });
      pickSession(sess);
      const allowed = rel(cfg[F.cfgMethods]).map((x) => x.sid);
      setMethods(pms.filter((m) => allowed.includes(m.rowid) && m[F.pmActive] === '1')
        .map((m) => ({ id: m.rowid, name: m[F.pmName], isCash: keys(m[F.pmType])[0] === K.cash, seq: num(m[F.pmSeq]) }))
        .sort((a, b) => a.seq - b.seq));
      const taxMap = {};
      taxes.forEach((t) => { const pct = num(t[F.tAmount]) || num((String(t[F.tName] || '').match(/^\s*([\d.]+)\s*%/) || [])[1]); taxMap[t.rowid] = { name: t[F.tName], rate: pct }; });
      const tmplMap = {};
      prods.forEach((p) => { tmplMap[p.rowid] = p; });
      const parents = {};
      cats.forEach((c) => { parents[c.rowid] = (rel(c[F.catParent])[0] || {}).sid || ''; });
      setCatParents(parents);
      const all = [];
      vars.forEach((v) => {
        const t = tmplMap[(rel(v[F.vTmpl])[0] || {}).sid];
        if (!t) return;
        const tax = rel(t[F.pTaxes])[0];
        const categ = rel(t[F.pCateg])[0] || {};
        const track = keys(t[F.pTrack])[0];
        all.push({ id: v.rowid, tmplId: t.rowid, name: v[F.vDisplay] || t[F.pName], code: v[F.vCode] || '', barcode: v[F.vBarcode] || '',
          price: num(t[F.pPrice]), cost: num(v[F.vCost]) || num(t[F.pCost]), taxId: tax ? tax.sid : '', taxRate: tax && taxMap[tax.sid] ? taxMap[tax.sid].rate : 0,
          categId: categ.sid || '', categ: String(categ.name || 'Other').split('/').pop().trim(),
          tracked: track === K.serial ? 'Serial' : track === K.lots ? 'Lot' : '', isCombo: keys(t[F.pType])[0] === K.combo,
          sellable: v[F.vActive] === '1' && v[F.vSale] === '1' && t[F.pActive] === '1' });
      });
      // combos: slot -> items, keyed by combo product variant
      const itemsBySlot = {};
      cis.forEach((it) => { const slot = (rel(it[F.ciCombo])[0] || {}).sid; const pv = (rel(it[F.ciProduct])[0] || {}).sid; if (!slot || !pv) return;
        (itemsBySlot[slot] = itemsBySlot[slot] || []).push({ id: it.rowid, name: it[F.ciName], productId: pv, extra: num(it[F.ciExtra]) }); });
      const comboMap = {};
      cbs.sort((a, b) => num(a[F.cbSeq]) - num(b[F.cbSeq])).forEach((c) => {
        const slot = { id: c.rowid, name: c[F.cbName], max: Math.max(1, num(c[F.cbMax]) || 1), items: itemsBySlot[c.rowid] || [] };
        if (!slot.items.length) return;
        rel(c[F.cbProducts]).forEach((p) => { (comboMap[p.sid] = comboMap[p.sid] || []).push(slot); });
      });
      setCombos(comboMap);
      const list = all.filter((p) => p.sellable && (!p.isCombo || comboMap[p.id])).sort((a, b) => a.name.localeCompare(b.name));
      setCatalog(list);
      const feeId = (rel(cfg[F.cfgFeeProduct])[0] || {}).sid;
      setFeeProduct(feeId ? all.find((p) => p.id === feeId) || null : null);
      setPresets(prs.filter((p) => rel(p[F.prConfigs]).some((x) => x.sid === configId)).map((p) => ({ id: p.rowid, name: p[F.prName], isReturn: p[F.prReturn] === '1',
        fee: p[F.prFee] === '1', feePct: keys(p[F.prFeeType])[0] === K.feePct, feeAmt: num(p[F.prFeeAmt]) })));
      setRules(rls.map((r) => ({ id: r.rowid, pricelist: (rel(r[F.rPricelist])[0] || {}).sid, compute: keys(r[F.rCompute])[0], base: keys(r[F.rBase])[0],
        fixed: num(r[F.rFixed]), disc: num(r[F.rDisc]), markup: num(r[F.rMarkup]), extra: num(r[F.rExtra]), round: num(r[F.rRound]), minQty: num(r[F.rMinQty]),
        start: r[F.rStart] || '', end: r[F.rEnd] || '', categ: (rel(r[F.rCateg])[0] || {}).sid || '', tmpl: (rel(r[F.rTmpl])[0] || {}).sid || '',
        variant: (rel(r[F.rVariant])[0] || {}).sid || '', basePl: (rel(r[F.rBasePl])[0] || {}).sid || '' })));
      setContacts(ctcs.map((c) => ({ id: c.rowid, name: c[F.cName] || '(no name)', phone: c[F.cPhone] || '', email: c[F.cEmail] || '' }))
        .sort((a, b) => a.name.localeCompare(b.name)));
      setBoot({ loading: false, error: '' });
    } catch (e) {
      setBoot({ loading: false, error: e.message || String(e) });
    }
  }
  function pickSession(sess) {
    const open = sess.filter((s) => (rel(s[F.sesConfig])[0] || {}).sid === configId && keys(s[F.sesState])[0] === K.inProgress)
      .sort((a, b) => String(b.ctime).localeCompare(String(a.ctime)));
    const s = open[0];
    setSession(s ? { id: s.rowid, name: s[F.sesName], count: 0, total: 0 } : null);
    if (s) detail(W.sessions, s.rowid).then((d) => setSession({ id: s.rowid, name: d[F.sesName] || s[F.sesName], count: num(d[F.sesCount]), total: num(d[F.sesTotal]) })).catch(() => {});
  }
  async function refreshSession() { try { pickSession(await rows(W.sessions)); } catch (e) {} }
  async function loadCustomer(id, name) {
    try { const d = await detail(W.contacts, id); const c = { id, name: name || d[F.cName], pricelist: (rel(d[F.cPricelist])[0] || {}).sid || '', pricelistName: (rel(d[F.cPricelist])[0] || {}).name || '' };
      setCustomer(c); repriceAll(c.pricelist); } catch (e) {}
  }

  // ---------- pricelists (Odoo product.pricelist._compute_price_rule, simplified) ----------
  function categChain(id) { const out = []; let c = id, n = 0; while (c && n++ < 20) { out.push(c); c = catParents[c]; } return out; }
  function rulePrice(pricelistId, p, qty, depth) {
    if (!pricelistId || depth > 5) return null;
    const today = stamp(new Date()).slice(0, 10);
    const chain = categChain(p.categId);
    const cands = rules.filter((r) => r.pricelist === pricelistId && Math.abs(qty) >= (r.minQty || 0)
      && (!r.start || r.start.slice(0, 10) <= today) && (!r.end || r.end.slice(0, 10) >= today)
      && (r.variant ? r.variant === p.id : r.tmpl ? r.tmpl === p.tmplId : r.categ ? chain.includes(r.categ) : true));
    if (!cands.length) return null;
    const rank = (r) => (r.variant ? 0 : r.tmpl ? 1 : r.categ ? 2 + chain.indexOf(r.categ) / 100 : 3);
    cands.sort((a, b) => rank(a) - rank(b) || b.minQty - a.minQty);
    const r = cands[0];
    if (r.compute === K.rFixed) return r.fixed;
    let base = r.base === K.rBaseCost ? p.cost : p.price;
    if (r.base === K.rBaseOther && r.basePl) { const o = rulePrice(r.basePl, p, qty, depth + 1); base = o === null ? p.price : o; }
    let price = r.compute === K.rSurcharge ? base * (1 + (r.markup || 0) / 100) : base * (1 - (r.disc || 0) / 100);
    if (r.round) price = Math.round(price / r.round) * r.round;
    price += r.extra || 0;
    return round2(price);
  }
  const priceFor = (p, qty, pl) => { const v = rulePrice(pl === undefined ? (customer && customer.pricelist) : pl, p, qty, 0); return v === null ? p.price : v; };
  function repriceAll(pl) {
    setCart((prev) => prev.map((l) => {
      if (l.manualPrice || l.comboParent || l.refundedLine) return l;
      const p = catalog.find((x) => x.id === l.productId);
      return p ? { ...l, price: priceFor(p, l.qty, pl) } : l;
    }));
  }

  // ---------- cart ----------
  const preset = presets.find((p) => p.id === presetId) || null;
  const lineCalc = (l) => { const sub = round2(l.price * l.qty * (1 - l.disc / 100)); const tax = round2(sub * l.taxRate / 100); return { sub, tax, total: round2(sub + tax) }; };
  const goodsSub = round2(cart.reduce((a, l) => a + lineCalc(l).sub, 0));
  const feeLine = (() => {
    if (!preset || !preset.fee || !feeProduct || !cart.length || refundOf) return null;
    const amt = round2(preset.feePct ? goodsSub * preset.feeAmt / 100 : preset.feeAmt);
    if (!amt) return null;
    return { key: 'fee', productId: feeProduct.id, name: feeProduct.name + (preset.feePct ? ' (' + preset.feeAmt + '%)' : ''), price: amt, qty: 1, disc: 0, taxId: feeProduct.taxId, taxRate: feeProduct.taxRate, isFee: true };
  })();
  const allLines = feeLine ? cart.concat([feeLine]) : cart;
  const totals = allLines.reduce((a, l) => { const c = lineCalc(l); return { sub: a.sub + c.sub, tax: a.tax + c.tax, total: a.total + c.total }; }, { sub: 0, tax: 0, total: 0 });
  totals.sub = round2(totals.sub); totals.tax = round2(totals.tax); totals.total = round2(totals.total);
  const isRefund = !!refundOf;
  const newKey = () => 'l' + Date.now() + Math.random().toString(36).slice(2, 7);

  function tapProduct(p) {
    if (readOnly) return;
    if (isRefund) { setToast('Finish or clear the refund first.'); return; }
    if (p.isCombo) { setModal({ type: 'combo', product: p, picks: {} }); return; }
    if (p.tracked) { openLots(p, null); return; }
    addLine(p, []);
  }
  function addLine(p, lots) {
    setCart((prev) => {
      const ex = prev.find((l) => l.productId === p.id && !l.manualPrice && l.disc === 0 && !l.comboParent && !l.isComboParent && !l.refundedLine && (p.tracked !== 'Lot'));
      if (ex && !(p.tracked === 'Serial' && !lots.length)) {
        setSel(ex.key);
        return prev.map((l) => (l.key === ex.key ? { ...l, qty: l.qty + 1, price: priceFor(p, l.qty + 1), lots: (l.lots || []).concat(lots) } : l));
      }
      const key = newKey();
      setSel(key);
      return prev.concat([{ key, productId: p.id, name: p.name, price: priceFor(p, 1), qty: 1, disc: 0, taxId: p.taxId, taxRate: p.taxRate, tracked: p.tracked, lots }]);
    });
    setBuf(''); setMode('qty');
  }
  function addCombo(p, picks) {
    const parentKey = newKey();
    const slots = combos[p.id] || [];
    const children = [];
    slots.forEach((s) => (picks[s.id] || []).forEach((itId) => {
      const it = s.items.find((x) => x.id === itId); const cp = catalog.find((x) => x.id === it.productId) || {};
      children.push({ key: newKey(), productId: it.productId, name: '  ↳ ' + (cp.name || it.name), price: it.extra, qty: 1, disc: 0, taxId: cp.taxId || p.taxId, taxRate: cp.taxId ? cp.taxRate : p.taxRate,
        tracked: cp.tracked || '', lots: [], comboParent: parentKey, comboItem: it.id });
    }));
    setCart((prev) => prev.concat([{ key: parentKey, productId: p.id, name: p.name, price: priceFor(p, 1), qty: 1, disc: 0, taxId: p.taxId, taxRate: p.taxRate, isComboParent: true, lots: [] }], children));
    setSel(parentKey); setBuf(''); setMode('qty');
    const needLots = children.find((c) => c.tracked);
    if (needLots) setToast('Pick the serial/lot for ' + needLots.name.trim() + ' (select the line, then "Serials").');
  }
  async function openLots(p, lineKey) {
    setModal({ type: 'lots', product: p, lineKey, loading: true, list: [], q: '', all: false });
    try {
      const [ls, bals] = await Promise.all([rows(W.lots, relEq(F.lotProduct, p.id)), rowsFull(W.quants, relEq(F.qProduct, p.id))]);
      const stock = {};
      bals.forEach((b) => { const lot = (rel(b[F.qLot])[0] || {}).sid; const u = String(b[F.qUsage] || ''); if (lot && (u.includes(K.internal) || u.includes('Internal'))) stock[lot] = (stock[lot] || 0) + num(b[F.qQty]); });
      const used = new Set(cart.flatMap((l) => (l.lots || []).map((x) => x.id)));
      const list = ls.map((x) => ({ id: x.rowid, name: x[F.lotName] || x.rowid, onHand: stock[x.rowid] || 0 })).filter((x) => !used.has(x.id))
        .sort((a, b) => (b.onHand > 0) - (a.onHand > 0) || a.name.localeCompare(b.name));
      setModal({ type: 'lots', product: p, lineKey, loading: false, q: '', list, all: !list.some((x) => x.onHand > 0) });
    } catch (e) { setModal(null); setToast(e.message); }
  }
  function chooseLot(m, lot) {
    setModal(null);
    if (!m.lineKey) { addLine(m.product, [lot]); return; }
    setCart((prev) => prev.map((l) => {
      if (l.key !== m.lineKey) return l;
      if (l.tracked === 'Lot') return { ...l, lots: [lot] };
      const lots = (l.lots || []).concat([lot]);
      return { ...l, lots, qty: Math.max(l.qty, lots.length) };
    }));
  }
  function pressPad(k) {
    if (readOnly || !sel) return;
    const line = cart.find((l) => l.key === sel);
    if (!line) return;
    if (k === 'qty' || k === 'disc' || k === 'price') {
      if (line.comboParent && k !== 'qty') return;
      if ((k === 'disc' || k === 'price') && !isManager) { setToast('Only a POS manager can change prices or discounts.'); return; }
      if ((k === 'disc' || k === 'price') && line.refundedLine) { setToast('Refund lines keep the original price.'); return; }
      setMode(k); setBuf(''); return;
    }
    let nb = buf;
    if (k === 'back') {
      if (!buf) { if (mode === 'qty') removeLine(sel); else applyLine(line, 0); return; }
      nb = buf.slice(0, -1);
    } else if (k === '+/-') {
      if (mode !== 'qty') return;
      nb = buf.startsWith('-') ? buf.slice(1) : '-' + (buf || String(line.qty));
    } else if (k === '.') { if (buf.includes('.')) return; nb = (buf || '0') + '.'; }
    else nb = buf + k;
    setBuf(nb);
    applyLine(line, nb === '' || nb === '-' ? 0 : parseFloat(nb));
  }
  function applyLine(line, n) {
    if (isNaN(n)) return;
    setCart((prev) => prev.map((l) => {
      if (mode === 'qty' && line.isComboParent && l.comboParent === line.key) return { ...l, qty: n };
      if (l.key !== line.key) return l;
      if (mode === 'qty') {
        if (l.refundedLine && (n > 0 || -n > l.maxRefund)) return { ...l, qty: -Math.min(Math.abs(n) || 0, l.maxRefund) };
        const p = catalog.find((x) => x.id === l.productId);
        return { ...l, qty: n, price: l.manualPrice || l.isComboParent || l.comboParent || l.refundedLine || !p ? l.price : priceFor(p, n) };
      }
      const who = currentUser().fullname || 'manager', lp = l.listPrice !== undefined ? l.listPrice : l.price;
      if (mode === 'disc') return { ...l, disc: Math.max(0, Math.min(100, n)), overrideBy: who, listPrice: lp };
      return { ...l, price: Math.max(0, n), manualPrice: true, overrideBy: who, listPrice: lp };
    }));
  }
  function removeLine(key) { setCart((prev) => prev.filter((l) => l.key !== key && l.comboParent !== key)); setSel(null); setBuf(''); }
  function clearOrder() {
    if (refundOf && refundOf.orderId && cart.length) {
      const nm = refundOf.orderName || '';
      api('UpdateWorksheetRow', { worksheetId: W.orders, rowId: refundOf.orderId, newOldControl: [ctl(F.oState, 11, JSON.stringify([K.orderCancelled]))] })
        .then(() => setToast('Refund ' + nm + ' cancelled')).catch(() => {});
    }
    setCart([]); setRefundOf(null); setSel(null); setBuf(''); setPays([]); setNote(''); setScreen('products'); setResult(null);
    setPresetId(wbPresetId);
    if (wbCustomer) loadCustomer(wbCustomer.sid, wbCustomer.name); else setCustomer(null);
  }
  const lotProblem = cart.find((l) => l.tracked && !l.refundedLine && (l.tracked === 'Serial' ? (l.lots || []).length !== Math.abs(l.qty) : !(l.lots || []).length));

  // ---------- parked orders (Parked Tickets JSON on the terminal record) ----------
  function parkOrder() {
    if (!cart.length || isRefund) return;
    const t = { id: 'T' + Date.now(), at: stamp(new Date()), customer, presetId, note, cart, total: totals.total };
    const list = parked.concat([t]);
    setParked(list); updateWb([ctl(F.wbParked, 2, JSON.stringify(list))]);
    setCart([]); setSel(null); setNote(''); setToast('Order parked');
  }
  function resumeOrder(t) {
    const list = parked.filter((x) => x.id !== t.id);
    if (cart.length && !isRefund) list.push({ id: 'T' + Date.now(), at: stamp(new Date()), customer, presetId, note, cart, total: totals.total });
    setParked(list); updateWb([ctl(F.wbParked, 2, JSON.stringify(list))]);
    setCart(t.cart || []); setCustomer(t.customer || null); setPresetId(t.presetId || ''); setNote(t.note || ''); setRefundOf(null); setModal(null); setSel(null);
  }

  // ---------- refunds ----------
  async function searchOrders(q) {
    setModal((m) => ({ ...m, loading: true, q }));
    try {
      const list = (await rows(W.orders, [], q || '')).filter((o) => { const st = keys(o[F.oState])[0]; return (st === K.orderPaid || st === K.orderPosted) && num(o[F.oTotal]) > 0; })
        .sort((a, b) => String(b.ctime).localeCompare(String(a.ctime))).slice(0, 30);
      setModal((m) => ({ ...m, loading: false, list: list.map((o) => ({ id: o.rowid, name: o[F.oName], total: num(o[F.oTotal]), date: o[F.oDate] || o.ctime })) }));
    } catch (e) { setModal((m) => ({ ...m, loading: false, error: e.message })); }
  }
  // Refunds use the same server workflow as the Orders screen (Refund button): it creates the
  // refund order with the refundable lines and serials; the register only adjusts and pays it.
  const REFUND_BTN = '6ae993eccf181d9d86356ad7';
  async function findOpenRefund(origId) {
    const list = await rows(W.orders, relEq(F.oRefundOf, origId));
    for (const r of list) { const d = await detail(W.orders, r.rowid); if (keys(d[F.oState])[0] === K.orderNew) return { ...d, rowid: r.rowid }; }
    return null;
  }
  async function pickRefund(o) {
    setModal((m) => ({ ...m, loading: true, error: '' }));
    try {
      const od = await detail(W.orders, o.id);
      if (rel(od[F.oRefundOf]).length) throw new Error('That order is itself a refund.');
      let ref = await findOpenRefund(o.id);
      if (!ref) {
        if (num(od[F.oRefundable]) <= 0) throw new Error('Everything on ' + o.name + ' has already been refunded.');
        await runButton(W.orders, o.id, REFUND_BTN);
        for (let i = 0; i < 15 && !ref; i++) { await new Promise((r) => setTimeout(r, 1000)); ref = await findOpenRefund(o.id); }
        if (!ref) throw new Error('No refund was created. Is a session open for this shop?');
      }
      let ls = [];
      for (let i = 0; i < 10 && !ls.length; i++) {
        ls = await full(W.lines, await rows(W.lines, relEq(F.lOrder, ref.rowid)));
        if (!ls.length) await new Promise((r) => setTimeout(r, 1000));
      }
      if (!ls.length) throw new Error('The refund has no lines yet. Try again in a moment.');
      const out = [];
      for (const l of ls) {
        const pid = (rel(l[F.lProduct])[0] || {}).sid; const p = catalog.find((x) => x.id === pid) || {};
        const pl = await rows(W.packLots, relEq(F.plLine, l.rowid));
        const q = num(l[F.lQty]);
        const taxName = String((rel(l[F.lTax])[0] || {}).name || '');
        const rate = num((taxName.match(/^\s*([\d.]+)\s*%/) || [])[1]) || p.taxRate || 0;
        out.push({ key: newKey(), existingLineId: l.rowid, origQty: q, productId: pid, name: (rel(l[F.lProduct])[0] || {}).name || p.name || 'Product',
          price: num(l[F.lPrice]), qty: q, maxRefund: Math.abs(q), disc: num(l[F.lDisc]), taxId: (rel(l[F.lTax])[0] || {}).sid || '', taxRate: rate,
          tracked: p.tracked || '', lots: pl.map((x) => ({ id: (rel(x[F.plLot])[0] || {}).sid || '', name: x[F.plName] })),
          refundedLine: (rel(l[F.lRefunded])[0] || {}).sid || l.rowid, isComboParent: l[F.lIsComboParent] === '1' });
      }
      const cust = rel(od[F.oPartner])[0];
      setCart(out); setRefundOf({ id: o.id, name: o.name, orderId: ref.rowid, orderName: ref[F.oName] || '', lineIds: ls.map((l) => l.rowid) });
      setSel(out[0].key); setMode('qty'); setBuf('');
      setCustomer(cust ? { id: cust.sid, name: cust.name, pricelist: '' } : null);
      const ret = presets.find((p) => p.isReturn); setPresetId(ret ? ret.id : '');
      setModal(null); setScreen('products'); setToast('Refund ' + (ref[F.oName] || '') + ' ready. Lower quantities or remove lines for a partial refund.');
    } catch (e) { setModal((m) => ({ ...m, loading: false, error: e.message })); }
  }

  // barcode scanner: fast keystrokes ending in Enter
  useEffect(() => {
    const onKey = (e) => {
      if (screen !== 'products' || readOnly || modal) return;
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      const now = Date.now(), s = scanRef.current;
      if (now - s.t > 80) s.buf = '';
      s.t = now;
      if (e.key === 'Enter') {
        const code = s.buf.trim(); s.buf = '';
        if (code.length >= 4) {
          const p = catalog.find((x) => x.barcode === code || x.code === code);
          if (p) { tapProduct(p); setToast('Scanned ' + p.name); } else setToast('No product with barcode ' + code);
        }
      } else if (e.key.length === 1) s.buf += e.key;
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [catalog, screen, readOnly, modal, cart]);

  // ---------- payment ----------
  const paid = round2(pays.reduce((a, p) => a + (num(p.amount) || 0), 0));
  const nonCash = round2(pays.filter((p) => !p.isCash).reduce((a, p) => a + (num(p.amount) || 0), 0));
  const remaining = round2(totals.total - paid);
  const change = !isRefund && remaining < 0 ? -remaining : 0;
  const payOk = isRefund ? totals.total < 0 && Math.abs(remaining) < 0.005 && pays.every((p) => num(p.amount) <= 0)
    : totals.total > 0 && remaining <= 0 && nonCash <= totals.total + 0.001;
  const canValidate = cart.length > 0 && payOk && !!session && !busy && !lotProblem
    && cart.every((l) => (isRefund ? l.qty < 0 : l.qty > 0));

  function addPay(m) {
    const amt = isRefund ? remaining : remaining > 0 ? remaining : 0;
    const key = 'p' + Date.now();
    setPays((prev) => prev.concat([{ key, methodId: m.id, name: m.name, isCash: m.isCash, amount: amt.toFixed(2) }]));
    setPaySel(key); setPayBuf('');
  }
  function pressPayPad(k) {
    if (!paySel) return;
    let nb = payBuf;
    const sign = isRefund ? '-' : '';
    if (k === 'back') nb = payBuf.slice(0, -1);
    else if (k === '.') { if (payBuf.includes('.')) return; nb = (payBuf || '0') + '.'; }
    else if (k.startsWith('+')) { const cur = Math.abs(num((pays.find((p) => p.key === paySel) || {}).amount)); nb = String(round2(cur + num(k.slice(1)))); }
    else nb = payBuf + k;
    setPayBuf(nb);
    setPays((prev) => prev.map((p) => (p.key === paySel ? { ...p, amount: nb === '' ? '0' : sign + nb } : p)));
  }

  async function validate() {
    if (!canValidate) return;
    const me = currentUser();
    const now = stamp(new Date());
    const real = pays.filter((p) => num(p.amount) !== 0);
    const isExistingRefund = !!(refundOf && refundOf.orderId);
    const j = { at: now, created: [] };
    const track = (ws, id) => { j.created.push({ ws, id }); jWrite(j); };
    let oid = null, orderName = '', committed = false;
    try {
      if (isExistingRefund) {
        // The refund order already exists (made by the Refund workflow): apply the cashier's changes.
        oid = refundOf.orderId; orderName = refundOf.orderName;
        setBusy('Updating refund lines…');
        const keep = new Set(cart.map((l) => l.existingLineId).filter(Boolean));
        await del(W.lines, (refundOf.lineIds || []).filter((id) => !keep.has(id)));
        await Promise.all(cart.filter((l) => l.existingLineId && Math.abs(l.qty - l.origQty) > 1e-9)
          .map((l) => api('UpdateWorksheetRow', { worksheetId: W.lines, rowId: l.existingLineId, newOldControl: [ctl(F.lQty, 6, String(l.qty))] })));
      } else {
        setBusy('Creating order…');
        const orderRow = await add(W.orders, [
          ctl(F.oSession, 29, JSON.stringify([{ sid: session.id }])),
          customer ? ctl(F.oPartner, 29, JSON.stringify([{ sid: customer.id }])) : null,
          ctl(F.oDate, 16, now),
          me.accountId ? ctl(F.oUser, 26, JSON.stringify([{ accountId: me.accountId }])) : null,
          ctl(F.oState, 11, JSON.stringify([K.orderNew])),
          config.company ? ctl(F.oCompany, 29, JSON.stringify([{ sid: config.company }])) : null,
          presetId ? ctl(F.oPreset, 29, JSON.stringify([{ sid: presetId }])) : null,
          note ? ctl(F.oNote, 2, note) : null,
        ]);
        oid = orderRow.rowid; orderName = orderRow[F.oName] || '';
        track(W.orders, oid);
        const keyToRow = {};
        const saveLine = async (l) => {
          let ov = '';
          if (l.overrideBy) {
            const parts = [];
            if (l.manualPrice) parts.push('Price set to ' + Number(l.price).toFixed(2) + ' (list ' + Number(l.listPrice).toFixed(2) + ')');
            if (l.disc) parts.push(l.disc + '% discount');
            if (parts.length) ov = parts.join(', ') + ' by ' + l.overrideBy;
          }
          const row = await add(W.lines, [
            ctl(F.lOrder, 29, JSON.stringify([{ sid: oid }])),
            ctl(F.lProduct, 29, JSON.stringify([{ sid: l.productId }])),
            ctl(F.lPrice, 8, String(l.price)),
            ctl(F.lQty, 6, String(l.qty)),
            ctl(F.lDisc, 6, String(l.disc || 0)),
            l.taxId ? ctl(F.lTax, 29, JSON.stringify([{ sid: l.taxId }])) : null,
            l.isComboParent ? ctl(F.lIsComboParent, 36, '1') : null,
            l.comboParent && keyToRow[l.comboParent] ? ctl(F.lComboParent, 29, JSON.stringify([{ sid: keyToRow[l.comboParent] }])) : null,
            l.comboItem ? ctl(F.lComboItem, 29, JSON.stringify([{ sid: l.comboItem }])) : null,
            ov ? ctl(F.lNote, 2, ov) : null,
          ]);
          track(W.lines, row.rowid);
          keyToRow[l.key] = row.rowid;
          await Promise.all((l.lots || []).filter((x) => x.name).map(async (lot) => {
            const pl = await add(W.packLots, [
              ctl(F.plName, 2, lot.name),
              ctl(F.plLine, 29, JSON.stringify([{ sid: row.rowid }])),
              ctl(F.plProduct, 29, JSON.stringify([{ sid: l.productId }])),
              lot.id ? ctl(F.plLot, 29, JSON.stringify([{ sid: lot.id }])) : null,
              ctl(F.plQty, 6, String(l.tracked === 'Lot' ? Math.abs(l.qty) : 1)),
              ctl(F.plOrder, 29, JSON.stringify([{ sid: oid }])),
            ]);
            track(W.packLots, pl.rowid);
          }));
        };
        // Combo children need their parent's row id, so parents go first; up to 6 lines at a time.
        const parents = allLines.filter((l) => !l.comboParent), children = allLines.filter((l) => l.comboParent);
        setBusy('Saving ' + allLines.length + ' line(s)…');
        for (let i = 0; i < parents.length; i += 6) await Promise.all(parents.slice(i, i + 6).map(saveLine));
        for (let i = 0; i < children.length; i += 6) await Promise.all(children.slice(i, i + 6).map(saveLine));
      }
      setBusy('Checking totals…');
      const ok = await waitFor(async () => Math.abs(num((await detail(W.orders, oid))[F.oTotal]) - totals.total) < 0.01, 15);
      if (!ok) throw new Error('The order total on the server does not match the screen (RM ' + totals.total.toFixed(2) + ').');
      for (let i = 0; i < real.length; i++) {
        const p = real[i];
        setBusy('Recording ' + p.name + ' payment…');
        const pr = await add(W.payments, [
          ctl(F.pyOrder, 29, JSON.stringify([{ sid: oid }])),
          ctl(F.pyMethod, 29, JSON.stringify([{ sid: p.methodId }])),
          ctl(F.pyAmount, 8, String(round2(num(p.amount)))),
          ctl(F.pyDate, 16, now),
          me.accountId ? ctl(F.pyUser, 26, JSON.stringify([{ accountId: me.accountId }])) : null,
          ctl(F.pySession, 29, JSON.stringify([{ sid: session.id }])),
        ]);
        track(W.payments, pr.rowid);
      }
      // Every payment is recorded: from here on the sale is kept, even if confirming is slow.
      committed = true; jWrite(null);
      setBusy('Confirming payment…');
      let o = {};
      await waitFor(async () => { o = await detail(W.orders, oid); return keys(o[F.oState])[0] === K.orderPaid; }, 20);
      const isPaid = keys(o[F.oState])[0] === K.orderPaid;
      const name = o[F.oName] || orderName;
      setResult({ ok: true, isPaid, isRefund, refundOf: refundOf && refundOf.name, id: oid, name, date: now, lines: allLines.map((l) => ({ ...l, calc: lineCalc(l) })),
        totals: { ...totals }, pays: real.map((p) => ({ name: p.name, amount: round2(num(p.amount)) })), change: num(o[F.oChange]) || change,
        customer: customer ? customer.name : '', cashier: me.fullname || '', session: session.name, shop: config.name, preset: preset ? preset.name : '' });
      setCart([]); setRefundOf(null); setSel(null); setPays([]); setNote('');
      setScreen('receipt');
      refreshSession();
      afterSale(name);
    } catch (e) {
      let undo = '';
      if (!committed && j.created.length) {
        setBusy('Undoing…');
        try { const n = await rollback(j); if (n > 0) undo = ' Nothing was saved: the ' + n + ' record(s) already written were removed.'; }
        catch (e2) { undo = ' Some records could not be removed (' + e2.message + '); this register will retry when it next opens.'; }
      } else if (!committed && isExistingRefund) {
        undo = ' Refund ' + orderName + ' is still open and unpaid; you can try again or clear it.';
      }
      const keepRef = committed || isExistingRefund;
      setResult({ ok: false, error: ((e && e.message) || String(e)) + undo, id: keepRef ? oid : null, name: keepRef ? orderName : null });
      setScreen('receipt');
    } finally { setBusy(''); }
  }
  async function afterSale(name) {
    try {
      const today = stamp(new Date()).slice(0, 10);
      const sess = (await rows(W.sessions)).filter((s) => (rel(s[F.sesConfig])[0] || {}).sid === configId && (keys(s[F.sesState])[0] === K.inProgress || String(s.ctime).slice(0, 10) === today));
      let count = 0, total = 0;
      for (const s of sess) {
        const os = await rows(W.orders, relEq(F.oSession, s.rowid));
        os.forEach((o) => { const st = keys(o[F.oState])[0]; const t = num(o[F.oTotal]);
          if ((st === K.orderPaid || st === K.orderPosted) && String(o.ctime).slice(0, 10) === today) { total += t; if (t > 0) count++; } });
      }
      await updateWb([ctl(F.wbLast, 2, name), ctl(F.wbCurRef, 2, ''), ctl(F.wbCount, 6, String(count)), ctl(F.wbTotal, 8, String(round2(total))),
        session ? ctl(F.wbSession, 29, JSON.stringify([{ sid: session.id }])) : null].filter(Boolean));
    } catch (e) {}
  }

  // ---------- UI ----------
  const cats = ['All'].concat(Array.from(new Set(catalog.map((p) => p.categ))).sort());
  const shown = catalog.filter((p) => (cat === 'All' || p.categ === cat) && (!search || (p.name + ' ' + p.code + ' ' + p.barcode).toLowerCase().includes(search.toLowerCase())));
  const money = (n) => 'RM ' + (Number(n) || 0).toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const shell = 'h-full min-h-[560px] flex flex-col bg-slate-100 rounded-xl overflow-hidden text-slate-800 relative';

  if (boot.loading) return <div className="h-full flex items-center justify-center bg-slate-100 text-slate-500 text-sm rounded-xl">Loading products, payment methods and session…</div>;
  if (boot.error) return (
    <div className="h-full flex flex-col items-center justify-center bg-slate-100 rounded-xl gap-3 p-6 text-center">
      <div className="text-rose-600 font-semibold">{boot.error}</div>
      <div className="flex gap-2">
        {onBack && <button onClick={onBack} className="px-4 py-2 rounded-lg border border-slate-300 bg-white text-sm">← Terminals</button>}
        <button onClick={load} className="px-4 py-2 rounded-lg bg-slate-800 text-white text-sm">Try again</button>
      </div>
    </div>);

  const header = (
    <header className="h-11 bg-[#714B67] text-white px-3 flex items-center justify-between shrink-0 gap-2">
      <div className="flex items-center gap-2 min-w-0 text-xs">
        {onBack && <button onClick={onBack} disabled={!!busy} className="bg-white/15 hover:bg-white/25 px-2 py-1 rounded whitespace-nowrap" title="Back to terminals">← Terminals</button>}
        <span className="font-bold text-sm whitespace-nowrap">{fval(F.wbName) || config.name}</span>
        {fval(F.wbName) && fval(F.wbName) !== config.name && <span className="opacity-75 whitespace-nowrap">{config.name}</span>}
        {session
          ? <span className="flex items-center gap-1 whitespace-nowrap"><span className="w-2 h-2 rounded-full bg-emerald-400"></span>{session.name} · {session.count} · {money(session.total)}</span>
          : <button onClick={() => go('sessions')} className="bg-amber-400 hover:bg-amber-300 text-slate-900 px-2 py-0.5 rounded font-semibold truncate">No open session — open one in Sessions →</button>}
        {isRefund && <span className="bg-rose-500 px-2 py-0.5 rounded font-semibold whitespace-nowrap">Refund of {refundOf.name}</span>}
      </div>
      <div className="flex items-center gap-1.5 text-xs">
        {presets.length > 0 && (
          <select value={presetId} onChange={(e) => setPresetId(e.target.value)} disabled={readOnly || screen === 'receipt'} className="bg-white/15 rounded px-1.5 py-1 text-white">
            <option value="" className="text-slate-900">No preset</option>
            {presets.map((p) => <option key={p.id} value={p.id} className="text-slate-900">{p.name}{p.fee ? ' (+' + (p.feePct ? p.feeAmt + '%' : 'RM ' + p.feeAmt) + ')' : ''}</option>)}
          </select>)}
        <button onClick={() => setModal({ type: 'customer', q: '' })} disabled={readOnly || screen === 'receipt' || isRefund} className="bg-white/15 hover:bg-white/25 px-2 py-1 rounded max-w-[160px] truncate">
          {customer ? '👤 ' + customer.name : '👤 Customer'}</button>
        <button onClick={() => { setModal({ type: 'refund', q: '', list: [], loading: false }); searchOrders(''); }} disabled={readOnly || screen !== 'products' || cart.length > 0} className="bg-white/15 hover:bg-white/25 px-2 py-1 rounded">↩ Refund</button>
        <button onClick={() => setModal({ type: 'parked' })} disabled={readOnly || screen !== 'products'} className="bg-white/15 hover:bg-white/25 px-2 py-1 rounded">🗂 {parked.length}</button>
        <button onClick={() => { refreshSession(); load(); }} className="bg-white/15 hover:bg-white/25 px-2 py-1 rounded" title="Reload">⟳</button>
      </div>
    </header>);

  const modalBox = (title, body) => (
    <div className="absolute inset-0 bg-black/40 z-40 flex items-center justify-center p-4" onClick={() => setModal(null)}>
      <div className="bg-white rounded-xl w-full max-w-lg max-h-[90%] flex flex-col overflow-hidden" onClick={(e) => e.stopPropagation()}>
        <div className="px-4 py-3 border-b font-semibold flex justify-between"><span>{title}</span><button onClick={() => setModal(null)}>✕</button></div>
        {body}
      </div>
    </div>);
  let modalEl = null;
  if (modal && modal.type === 'customer') modalEl = modalBox('Customer', (<>
    <div className="p-3 border-b flex gap-2">
      <input autoFocus value={modal.q} onChange={(e) => setModal({ ...modal, q: e.target.value })} placeholder="Search name, phone or email" className="flex-1 border rounded-lg px-3 py-2 text-sm" />
      {customer && <button onClick={() => { setCustomer(null); repriceAll(''); setModal(null); }} className="text-sm px-3 rounded-lg border">No customer</button>}
    </div>
    <div className="overflow-y-auto">
      {contacts.filter((c) => !modal.q || (c.name + ' ' + c.phone + ' ' + c.email).toLowerCase().includes(modal.q.toLowerCase())).map((c) => (
        <div key={c.id} onClick={() => { setModal(null); loadCustomer(c.id, c.name); }} className={'px-4 py-2.5 border-b cursor-pointer hover:bg-slate-50 ' + (customer && customer.id === c.id ? 'bg-[#714B67]/10' : '')}>
          <div className="text-sm font-medium">{c.name}</div>
          <div className="text-xs text-slate-500">{[c.phone, c.email].filter(Boolean).join(' · ')}</div>
        </div>))}
    </div></>));
  if (modal && modal.type === 'lots') modalEl = modalBox((modal.product.tracked === 'Serial' ? 'Serial number' : 'Lot') + ' for ' + modal.product.name, (<>
    <div className="p-3 border-b"><input autoFocus value={modal.q} onChange={(e) => setModal({ ...modal, q: e.target.value })} placeholder="Search or scan" className="w-full border rounded-lg px-3 py-2 text-sm"
      onKeyDown={(e) => { if (e.key === 'Enter') { const hit = modal.list.find((x) => x.name.toLowerCase() === modal.q.trim().toLowerCase()); if (hit) chooseLot(modal, hit); } }} /></div>
    <div className="overflow-y-auto">
      {modal.loading && <div className="p-4 text-sm text-slate-400">Loading…</div>}
      {!modal.loading && modal.list.length === 0 && <div className="p-4 text-sm text-slate-500">No {modal.product.tracked === 'Serial' ? 'serial numbers' : 'lots'} left for this product. Add them in Inventory → Lots &amp; Serial Numbers.</div>}
      {!modal.loading && modal.all && modal.list.length > 0 && !modal.list.some((x) => x.onHand > 0) && <div className="px-4 py-2 text-xs text-amber-700 bg-amber-50">None of these are on hand in an internal location.</div>}
      {modal.list.filter((x) => (modal.all || x.onHand > 0) && (!modal.q || x.name.toLowerCase().includes(modal.q.toLowerCase()))).map((x) => (
        <div key={x.id} onClick={() => chooseLot(modal, x)} className="px-4 py-2.5 border-b cursor-pointer hover:bg-slate-50 text-sm flex justify-between"><span className="font-mono">{x.name}</span><span className={'text-xs ' + (x.onHand > 0 ? 'text-emerald-700' : 'text-slate-400')}>{x.onHand > 0 ? 'On hand ' + x.onHand : 'Not on hand'}</span></div>))}
      {!modal.loading && !modal.all && modal.list.some((x) => x.onHand <= 0) && <button onClick={() => setModal({ ...modal, all: true })} className="w-full py-2 text-sm text-slate-500 border-t">Show all, including not on hand</button>}
    </div></>));
  if (modal && modal.type === 'combo') {
    const slots = combos[modal.product.id] || [];
    const ready = slots.every((s) => (modal.picks[s.id] || []).length >= 1);
    modalEl = modalBox(modal.product.name, (<>
      <div className="overflow-y-auto p-4 flex flex-col gap-4">
        {slots.map((s) => (
          <div key={s.id}>
            <div className="text-sm font-semibold mb-2">{s.name} <span className="text-xs text-slate-400">choose {s.max}</span></div>
            <div className="grid grid-cols-2 gap-2">
              {s.items.map((it) => { const on = (modal.picks[s.id] || []).includes(it.id); const cp = catalog.find((x) => x.id === it.productId);
                return (
                  <button key={it.id} onClick={() => { const cur = modal.picks[s.id] || []; const next = on ? cur.filter((x) => x !== it.id) : (s.max === 1 ? [it.id] : cur.length < s.max ? cur.concat([it.id]) : cur);
                    setModal({ ...modal, picks: { ...modal.picks, [s.id]: next } }); }}
                    className={'border rounded-lg p-2 text-left text-sm ' + (on ? 'border-[#714B67] bg-[#714B67]/10' : '')}>
                    <div className="font-medium">{(cp && cp.name) || it.name}</div>
                    <div className="text-xs text-slate-500">{it.extra ? '+ ' + money(it.extra) : 'included'}</div>
                  </button>); })}
            </div>
          </div>))}
      </div>
      <div className="p-3 border-t"><button disabled={!ready} onClick={() => { const m = modal; setModal(null); addCombo(m.product, m.picks); }}
        className={'w-full py-3 rounded-lg font-semibold ' + (ready ? 'bg-[#714B67] text-white' : 'bg-slate-200 text-slate-400')}>Add to order</button></div></>));
  }
  if (modal && modal.type === 'refund') modalEl = modalBox('Refund an order', (<>
    <div className="p-3 border-b flex gap-2">
      <input autoFocus value={modal.q} onChange={(e) => setModal({ ...modal, q: e.target.value })} onKeyDown={(e) => { if (e.key === 'Enter') searchOrders(modal.q); }} placeholder="Order reference, e.g. 00009" className="flex-1 border rounded-lg px-3 py-2 text-sm" />
      <button onClick={() => searchOrders(modal.q)} className="px-3 rounded-lg border text-sm">Search</button>
    </div>
    {modal.error && <div className="px-4 py-2 text-sm text-rose-600">{modal.error}</div>}
    <div className="overflow-y-auto">
      {modal.loading && <div className="p-4 text-sm text-slate-400">Loading…</div>}
      {!modal.loading && (modal.list || []).length === 0 && <div className="p-4 text-sm text-slate-500">No paid orders found.</div>}
      {(modal.list || []).map((o) => (
        <div key={o.id} onClick={() => pickRefund(o)} className="px-4 py-2.5 border-b cursor-pointer hover:bg-slate-50 flex justify-between text-sm">
          <span><span className="font-medium">{o.name}</span> <span className="text-xs text-slate-400">{String(o.date || '').slice(0, 16)}</span></span><span className="font-mono">{money(o.total)}</span>
        </div>))}
    </div></>));
  if (modal && modal.type === 'parked') modalEl = modalBox('Parked orders', (
    <div className="overflow-y-auto">
      {parked.length === 0 && <div className="p-4 text-sm text-slate-500">No parked orders. Use "Park" to put the current order aside.</div>}
      {parked.map((t) => (
        <div key={t.id} className="px-4 py-2.5 border-b flex justify-between items-center text-sm">
          <div><div className="font-medium">{t.customer ? t.customer.name : 'Walk-in'} · {(t.cart || []).length} lines</div><div className="text-xs text-slate-400">{t.at}</div></div>
          <div className="flex items-center gap-2"><span className="font-mono">{money(t.total)}</span>
            <button onClick={() => resumeOrder(t)} className="px-3 py-1 rounded bg-[#714B67] text-white">Resume</button>
            <button onClick={() => { const list = parked.filter((x) => x.id !== t.id); setParked(list); updateWb([ctl(F.wbParked, 2, list.length ? JSON.stringify(list) : '')]); }} className="px-2 py-1 rounded border">✕</button></div>
        </div>))}
    </div>));

  const pad = (keysList, onPress, active) => (
    <div className="grid grid-cols-4 gap-1">
      {keysList.map((k) => (
        <button key={k[0]} onClick={() => onPress(k[0])}
          className={'h-9 rounded text-sm font-semibold border ' + (active === k[0] ? 'bg-[#714B67] text-white border-[#714B67]' : 'bg-white hover:bg-slate-100 border-slate-200')}>{k[1]}</button>))}
    </div>);

  if (screen === 'receipt' && result) return (
    <div className={shell}>
      {header}
      <div className="flex-1 flex items-start justify-center gap-6 p-4 overflow-y-auto">
        {result.ok ? (
          <div id="pos-receipt" className="bg-white w-[300px] p-4 font-mono text-[12px] shadow">
            <div className="text-center font-bold text-sm">{result.shop}</div>
            <div className="text-center">{result.isRefund ? 'REFUND ' : 'Order '}{result.name || '(numbering…)'}</div>
            {result.refundOf && <div className="text-center">of {result.refundOf}</div>}
            <div className="text-center mb-2">{result.date}</div>
            <div>Session: {result.session}</div>
            <div>Cashier: {result.cashier}</div>
            {result.customer && <div>Customer: {result.customer}</div>}
            {result.preset && <div>Preset: {result.preset}</div>}
            <div className="border-t border-dashed my-2"></div>
            {result.lines.map((l) => (
              <div key={l.key} className="mb-1">
                <div>{l.name}</div>
                {(l.lots || []).length > 0 && <div className="text-[11px]">  SN/Lot: {l.lots.map((x) => x.name).join(', ')}</div>}
                <div className="flex justify-between"><span>{l.qty} x {l.price.toFixed(2)}{l.disc ? ' -' + l.disc + '%' : ''}</span><span>{l.calc.sub.toFixed(2)}</span></div>
              </div>))}
            <div className="border-t border-dashed my-2"></div>
            <div className="flex justify-between"><span>Untaxed</span><span>{result.totals.sub.toFixed(2)}</span></div>
            <div className="flex justify-between"><span>Taxes</span><span>{result.totals.tax.toFixed(2)}</span></div>
            <div className="flex justify-between font-bold text-sm"><span>TOTAL</span><span>{money(result.totals.total)}</span></div>
            <div className="border-t border-dashed my-2"></div>
            {result.pays.map((p, i) => <div key={i} className="flex justify-between"><span>{p.name}</span><span>{p.amount.toFixed(2)}</span></div>)}
            {!result.isRefund && <div className="flex justify-between"><span>CHANGE</span><span>{Number(result.change || 0).toFixed(2)}</span></div>}
            <div className="text-center mt-3">Thank you!</div>
          </div>
        ) : (
          <div className="bg-white p-6 rounded-xl max-w-md shadow">
            <div className="text-rose-600 font-semibold mb-2">The {isRefund ? 'refund' : 'sale'} was not completed</div>
            <div className="text-sm mb-3">{result.error}</div>
            {result.id && <div className="text-sm text-slate-600">An order was already created{result.name ? ' (' + result.name + ')' : ''}. Open POS Orders to finish or cancel it before trying again.</div>}
          </div>)}
        <div className="flex flex-col gap-3 w-60">
          {result.ok && <div className={'p-3 rounded-lg text-sm ' + (result.isPaid ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800')}>
            {result.isPaid ? (result.isRefund ? 'Refund paid. A return transfer is created automatically for goods.' : 'Paid. The delivery transfer is created automatically.') : 'Saved, but the order is not marked Paid yet. Check it in POS Orders.'}</div>}
          {result.ok && <button onClick={() => window.print()} className="py-3 rounded-lg bg-white border font-semibold">🖨 Print receipt</button>}
          <button onClick={clearOrder} className="py-4 rounded-lg bg-[#714B67] text-white font-bold text-lg">New Order</button>
        </div>
      </div>
      {modalEl}
    </div>);

  if (screen === 'payment') return (
    <div className={shell}>
      {header}
      <div className="flex flex-1 overflow-hidden">
        <div className="w-56 bg-white border-r p-3 flex flex-col gap-2">
          <button onClick={() => setScreen('products')} disabled={!!busy} className="text-sm text-left text-slate-600 mb-1">← Back to order</button>
          <div className="text-xs uppercase text-slate-400 font-semibold">{isRefund ? 'Pay out with' : 'Payment methods'}</div>
          {methods.length === 0 && <div className="text-sm text-rose-600">No active payment methods on this POS Configuration.</div>}
          {methods.map((m) => (
            <button key={m.id} onClick={() => addPay(m)} disabled={!!busy} className="py-2.5 px-3 rounded-lg border bg-slate-50 hover:bg-slate-100 text-left font-semibold">
              {m.isCash ? '💵 ' : '💳 '}{m.name}</button>))}
        </div>
        <div className="flex-1 flex flex-col p-4 gap-3 overflow-y-auto">
          <div className="text-center">
            <div className="text-sm text-slate-500">{isRefund ? (Math.abs(remaining) < 0.005 ? 'Ready to pay out' : 'Still to pay out') : remaining > 0 ? 'Remaining' : change > 0 ? 'Change' : 'Paid in full'}</div>
            <div className={'text-4xl font-bold ' + ((isRefund ? Math.abs(remaining) < 0.005 : remaining <= 0) ? 'text-emerald-600' : 'text-slate-900')}>{money(isRefund ? Math.abs(remaining) : remaining > 0 ? remaining : change)}</div>
            <div className="text-sm text-slate-500 mt-1">{isRefund ? 'Refund total ' : 'Total due '}{money(totals.total)}</div>
          </div>
          <div className="bg-white rounded-xl border divide-y">
            {pays.length === 0 && <div className="p-3 text-sm text-slate-400 text-center">Choose a payment method on the left.</div>}
            {pays.map((p) => (
              <div key={p.key} onClick={() => { setPaySel(p.key); setPayBuf(''); }} className={'flex items-center justify-between px-4 py-2.5 cursor-pointer ' + (paySel === p.key ? 'bg-[#714B67]/10' : '')}>
                <span className="font-medium">{p.name}</span>
                <div className="flex items-center gap-3">
                  <span className="font-mono text-lg">{num(p.amount).toFixed(2)}</span>
                  <button onClick={(e) => { e.stopPropagation(); setPays((prev) => prev.filter((x) => x.key !== p.key)); }} className="text-rose-500 text-lg">✕</button>
                </div>
              </div>))}
          </div>
          {!isRefund && nonCash > totals.total + 0.001 && <div className="text-sm text-rose-600">Card/bank payments can't exceed the total. Only cash can give change.</div>}
          {isRefund && Math.abs(remaining) >= 0.005 && pays.length > 0 && <div className="text-sm text-amber-700">Refund pay-outs must equal the refund total exactly.</div>}
          <div className="flex gap-4 items-start">
            <div className="w-72">{pad([['1', '1'], ['2', '2'], ['3', '3'], ['+10', '+10'], ['4', '4'], ['5', '5'], ['6', '6'], ['+20', '+20'], ['7', '7'], ['8', '8'], ['9', '9'], ['+50', '+50'], ['.', '.'], ['0', '0'], ['back', '⌫'], ['+100', '+100']], pressPayPad, '')}</div>
            <div className="flex-1 flex flex-col gap-2">
              <textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="Customer note (optional)" className="border rounded-lg p-2 text-sm h-16" />
              <button onClick={validate} disabled={!canValidate} className={'py-4 rounded-xl font-bold text-xl ' + (canValidate ? 'bg-[#714B67] text-white' : 'bg-slate-300 text-slate-500')}>
                {busy || (isRefund ? 'Validate refund' : 'Validate')}</button>
              {!session && <div className="text-xs text-amber-700">Open a session for this POS before taking payment.</div>}
            </div>
          </div>
        </div>
      </div>
      {modalEl}
    </div>);

  const selLine = cart.find((l) => l.key === sel);
  return (
    <div className={shell + ' select-none'}>
      {header}
      <div className="flex flex-1 overflow-hidden">
        <div className="w-[40%] flex flex-col bg-white border-r min-h-0">
          <div className="flex-1 overflow-y-auto min-h-0">
            {cart.length === 0 && <div className="h-full flex items-center justify-center text-slate-400 text-sm p-4 text-center">Tap a product or scan a barcode to start.</div>}
            {allLines.map((l) => { const c = lineCalc(l); const bad = l.tracked && !l.refundedLine && (l.tracked === 'Serial' ? (l.lots || []).length !== Math.abs(l.qty) : !(l.lots || []).length); return (
              <div key={l.key} onClick={() => { if (l.isFee) return; setSel(l.comboParent || l.key); setBuf(''); }} className={'px-3 py-1.5 border-b ' + (l.isFee ? 'bg-slate-50' : 'cursor-pointer ') + (sel === l.key ? 'bg-[#714B67]/10 border-l-4 border-l-[#714B67]' : '')}>
                <div className="flex justify-between gap-2"><span className={'text-sm ' + (l.comboParent ? 'text-slate-600' : 'font-medium')}>{l.name}</span><span className="font-mono text-sm">{c.sub.toFixed(2)}</span></div>
                <div className="text-xs text-slate-500">{l.qty} × {l.price.toFixed(2)}{l.disc ? ' · ' + l.disc + '% off' : ''}{l.manualPrice ? ' · price set' : ''}
                  {(l.lots || []).length > 0 && <span className="text-slate-600"> · {l.lots.map((x) => x.name).join(', ')}</span>}
                  {bad && <span className="text-rose-600 font-semibold"> · {l.tracked === 'Serial' ? 'serials needed: ' + Math.abs(l.qty) : 'lot needed'}</span>}</div>
              </div>); })}
          </div>
          <div className="px-3 py-1.5 border-t text-sm">
            {customer && customer.pricelistName && <div className="text-xs text-slate-500">Pricelist: {customer.pricelistName}</div>}
            <div className="flex justify-between text-slate-500"><span>Taxes</span><span>{money(totals.tax)}</span></div>
            <div className="flex justify-between font-bold text-lg"><span>{isRefund ? 'Refund' : 'Total'}</span><span>{money(totals.total)}</span></div>
          </div>
          <div className="p-2 border-t">{pad([['1', '1'], ['2', '2'], ['3', '3'], ['qty', 'Qty'], ['4', '4'], ['5', '5'], ['6', '6'], ['disc', isManager ? '% Disc' : '🔒 Disc'], ['7', '7'], ['8', '8'], ['9', '9'], ['price', isManager ? 'Price' : '🔒 Price'], ['+/-', '+/-'], ['0', '0'], ['.', '.'], ['back', '⌫']], pressPad, mode)}</div>
          <div className="p-2 pt-0 flex gap-1.5">
            <button onClick={clearOrder} disabled={readOnly || cart.length === 0} className="px-3 py-3 rounded-lg border text-sm">Clear</button>
            <button onClick={parkOrder} disabled={readOnly || cart.length === 0 || isRefund} className="px-3 py-3 rounded-lg border text-sm">Park</button>
            {selLine && selLine.tracked && !selLine.refundedLine && <button onClick={() => { const p = catalog.find((x) => x.id === selLine.productId); if (p) openLots(p, selLine.key); }} className="px-3 py-3 rounded-lg border text-sm">Serials</button>}
            <button onClick={() => { if (lotProblem) { setToast('Pick the ' + (lotProblem.tracked === 'Serial' ? 'serial numbers' : 'lot') + ' for ' + lotProblem.name.trim()); return; } setScreen('payment'); if (pays.length === 0 && methods.length === 1) addPay(methods[0]); }}
              disabled={readOnly || cart.length === 0 || (isRefund ? totals.total >= 0 : totals.total <= 0)}
              className={'flex-1 py-3 rounded-lg font-bold text-lg ' + (cart.length && !readOnly ? 'bg-[#714B67] text-white' : 'bg-slate-300 text-slate-500')}>{isRefund ? 'Refund' : 'Payment'}</button>
          </div>
        </div>
        <div className="flex-1 flex flex-col p-2.5 overflow-hidden min-h-0">
          <div className="flex gap-2 mb-2">
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products, reference or barcode" className="flex-1 border rounded-lg px-3 py-1.5 text-sm bg-white" />
            {search && <button onClick={() => setSearch('')} className="px-3 rounded-lg border bg-white text-sm">✕</button>}
          </div>
          <div className="flex gap-1.5 overflow-x-auto pb-2">
            {cats.map((c) => <button key={c} onClick={() => setCat(c)} className={'px-3 py-1 rounded-full text-sm whitespace-nowrap border ' + (cat === c ? 'bg-[#714B67] text-white border-[#714B67]' : 'bg-white')}>{c}</button>)}
          </div>
          <div className="flex-1 overflow-y-auto grid grid-cols-4 gap-2 content-start min-h-0">
            {shown.map((p) => { const pr = priceFor(p, 1); return (
              <button key={p.id} onClick={() => tapProduct(p)} disabled={readOnly} className="bg-white rounded-lg border p-2 text-left hover:border-[#714B67] hover:shadow active:scale-95 transition flex flex-col h-24">
                <div className="h-8 w-8 rounded bg-[#714B67]/10 text-[#714B67] font-bold flex items-center justify-center text-xs mb-1">{initials(p.name)}</div>
                <div className="text-xs font-medium leading-tight line-clamp-2 flex-1">{p.name}</div>
                <div className="flex justify-between items-end"><span className="text-xs font-semibold">{pr !== p.price && <s className="text-slate-400 mr-1">{p.price.toFixed(0)}</s>}{money(pr)}</span>
                  {(p.tracked || p.isCombo) && <span className="text-[10px] text-amber-700">{p.isCombo ? 'Combo' : p.tracked}</span>}</div>
              </button>); })}
            {shown.length === 0 && <div className="col-span-4 text-center text-sm text-slate-400 py-10">No products match.</div>}
          </div>
        </div>
      </div>
      {toast && <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-sm px-4 py-2 rounded-lg z-50">{toast}</div>}
      {modalEl}
    </div>);
}

function rel(v) {
  if (!v) return [];
  if (Array.isArray(v)) return v;
  try { const a = JSON.parse(v); return Array.isArray(a) ? a : []; } catch (e) { return []; }
}
function keys(v) {
  if (!v) return [];
  if (Array.isArray(v)) return v;
  try { const a = JSON.parse(v); return Array.isArray(a) ? a : [String(a)]; } catch (e) { return [String(v)]; }
}
function num(v) { const n = parseFloat(v); return isNaN(n) ? 0 : n; }
function round2(n) { return Math.round((n + Number.EPSILON) * 100) / 100; }
function ctl(controlId, type, value) { return { controlId, type, value }; }
function pad2(n) { return String(n).padStart(2, '0'); }
function stamp(d) { return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes()) + ':' + pad2(d.getSeconds()); }
function initials(s) { return String(s || '?').replace(/\[[^\]]*\]/g, '').replace(/[↳]/g, '').trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase(); }
async function waitFor(fn, tries) {
  for (let i = 0; i < tries; i++) { try { if (await fn()) return true; } catch (e) {} await new Promise((r) => setTimeout(r, 1000)); }
  return false;
}
