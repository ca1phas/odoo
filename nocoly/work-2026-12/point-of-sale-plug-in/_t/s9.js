const open = (await api.find('Sessions', 'POS/2026/00', ['Session ID', 'Status', 'POS Configuration'])).filter(x => x.Status !== 'Closed & Posted'); log(J(open.map(x => [x['Session ID'], x.Status, x['POS Configuration']])));
if (!open.some(x => x['POS Configuration'] === 'TEST UAT POS Shop')) { const s = await openShop(); globalThis.SESN = s.id; log(J(s)); }
