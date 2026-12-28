await T.step(4, async c => {
  const AC = ['Accounting Administrator', 'Accountant', 'Invoicing', 'Accounting Read-only'];
  c.ok('all four open Invoice Analysis', AC.every(r => pages(r).includes('Invoice Analysis')), AC.map(r => r + ':' + pages(r).includes('Invoice Analysis')).join());
  const billing = ['Accounting Reports', 'Journal Items', 'Report Lines']; const inv = MENU.filter(x => ['Invoicing', 'Analytic Accounting'].includes(x.section) && x.type === 0).map(x => x.name); c.saw('Invoicing lacks Accounting Reports, Journal Items, Report Lines, as the billing group of Odoo does'); want(c, 'see the lists of Invoicing and Analytic Accounting', AC.flatMap(r => inv.filter(n => !open(r, n) && !(r === 'Invoicing' && billing.includes(n))).map(n => r + ': ' + n)));
  want(c, 'accounts, taxes, currencies changed by the accounting administrator only', all.filter(r => r !== 'Accounting Administrator').flatMap(r => ['Chart of Accounts', 'Taxes', 'Currencies'].filter(w => !closedOrSee(rt(r, w))).map(w => `${r}: ${w} ${rt(r, w)}`)));
  want(c, 'Read-only changes no document', changing('Accounting Read-only').filter(w => !['Activities', 'Accounting Reports'].includes(w)));
  want(c, 'only Accounting Administrator exports', all.filter(r => r !== 'Accounting Administrator' && lists(r).some(w => R[r].sheets[w].exp)));
});
await T.step(5, async c => {
  const P = 'Salesperson - Personal Pipeline', M = 'Sales Manager';
  want(c, 'the salesperson changes own leads and orders only', each([P], ['Leads', 'Orders'], x => /Eo/.test(x))); c.ok('reads own invoice lines through My Invoice Lines only', R[P].sheets['Invoice Lines'].views.join() === 'My Invoice Lines' && rt(P, 'Invoice Lines') === 'see', R[P].sheets['Invoice Lines'].views.join() + ' ' + rt(P, 'Invoice Lines'));
  want(c, 'the manager changes all leads and orders', each([M], ['Leads', 'Orders'], x => /E(?!o)/.test(x))); want(c, 'manager adds, changes, deletes delivery methods and price rules', each([M], ['Delivery Methods', 'Delivery Price Rules'], x => /^AED$/.test(x)));
  c.ok('and may archive delivery methods', shut(M, 'Delivery Methods', 'Archive') === false, shut(M, 'Delivery Methods', 'Archive')); c.ok('manager opens Sales Performance', pages(M).some(x => /Sales Performance/.test(x)), pages(M).join());
  want(c, 'neither sees Payments or Journal Items', [P, M].flatMap(r => ['Payments', 'Journal Items'].filter(w => open(r, w)).map(w => r + ': ' + w)));
});
await T.step(6, async c => {
  const PU = ['Purchase User', 'Purchase Administrator']; want(c, 'see Reordering Rules and Packaging Barcodes, no change', each(PU, ['Reordering Rules', 'Packaging Barcodes'], view));
  want(c, 'Order, Snooze, Automate, Archive closed', PU.flatMap(r => ['Order', 'Snooze', 'Automate', 'Archive'].filter(b => shut(r, 'Reordering Rules', b) !== true).map(b => `${r}: ${b} ${shut(r, 'Reordering Rules', b)}`)));
  want(c, 'bills only through the view Bills', PU.filter(r => R[r].sheets['Invoices'].views.join() !== 'Bills').map(r => r + ': ' + R[r].sheets['Invoices'].views.join()));
  want(c, 'Bank Accounts and Price Rules only seen', each(PU, ['Bank Accounts'], view).concat(each(PU, ['Price Rules'], closedOrSee)));
});
