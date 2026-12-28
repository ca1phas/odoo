let st = (await look(K.inv)).st; if (st === 'Draft') { await ems.open(INV, K.inv, 'Invoices'); const p = await ems.press('Confirm'); log(at(), 'Confirm', (p.errors || []).join(' ')); await poll(async () => (await look(K.inv)).st, v => v === 'Posted', 90); }
log(at(), 'invoice', JSON.stringify(await look(K.inv))); await sleep(8000);
const had = (await api.find(INV, '', ['Number'], {where: {'Reversal of': K.inv}})) .map(x => x._rowid);
await ems.open(INV, K.inv, 'Invoices'); const p = await ems.press('Credit Note', {fill: {'Reason displayed on Credit Note': 'F17 early confirm', 'Make a new draft to correct': 'off'}}); log(at(), 'Credit Note', (p.errors || []).join(' '));
const cn = await poll(async () => (await api.find(INV, '', ['Number'], {where: {'Reversal of': K.inv}})).map(x => x._rowid).filter(x => !had.includes(x))[0], v => v, 60, 700); K.cn = cn; log(at(), 'the credit note is there', cn, JSON.stringify(await look(cn)));
await ems.open(INV, cn, 'Credit Notes'); log(at(), 'open', JSON.stringify(await look(cn))); const q = await ems.press('Confirm'); log(at(), 'Confirm pressed', (q.errors || []).concat(q.messages || []).join(' '), JSON.stringify(await look(cn)));
for (let i = 0; i < 9; i++) { await sleep(6000); const g = await look(cn); log(at(), JSON.stringify(g)); if (g.st === 'Posted' && i > 5) break; }
log(at(), 'items', JSON.stringify((await api.related(INV, cn, 'Items', ['Account', 'Debit', 'Credit'])).map(x => [String(x.Account).slice(0, 22), num(x.Debit), num(x.Credit)])));
