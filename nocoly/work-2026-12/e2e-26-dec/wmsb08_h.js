const RR = 'Reordering Rules', PO = 'Purchase Orders', ONCE = '6b2da331e4b29d3f7d8fea03', BACK = '6b2bcf70f628c04aa3ab6b4d', ORDER = '6ac5be1dacc2cad9b036c5d4';
const ruleName = async id => (await api.get(RR, id, ['Name'])).Name;
// a new reordering rule, typed as a user does; Location is read when the form has filled it
const newRule = async (c, v) => { await fresh(RR, 'Reordering Rules'); await ems.fill(v); let at = ''; if (!v.Location) for (const t0 = Date.now(); Date.now() - t0 < 15000 && !at; await sleep(700)) at = await ems.value('Location'); const r = await ems.submit(); return {...r, at}; };
const listedRules = async (view, name) => { await ems.list(RR, view); const r = await search(name); return (Array.isArray(r) ? r : []).filter(x => x.Product === name); };
const orders = async () => (await api.find(PO, '', ['Order Reference', 'Status', 'Untaxed Amount'], {where: {'Vendor': T.need('vendor')}, pageSize: 50}));
const poOf = async ref => ((await api.find(PO, ref, ['Order Reference'])).find(x => x['Order Reference'] === ref) || {})._rowid;
// press a button of a rule and wait until the rule has the values
const onRule = async (c, id, button, want, secs = 90) => { await ems.open(RR, id); await press(c, button); if (want) await c.until(RR, id, want, secs); };
const buy = async (c, id) => { await c.until(PO, id, {'Status': /RFQ|Purchase Order/}, 30); if (/RFQ/.test((await api.get(PO, id, ['Status'])).Status)) { await ems.open(PO, id); await press(c, 'Confirm Order'); } await c.until(PO, id, {'Status': 'Purchase Order'}, 90); const r = await born(PO, id, 'Receipts'); await c.until(TR, r, {'Status': 'Ready'}, 90); return r; };
