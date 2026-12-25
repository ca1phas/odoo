// Point of Sale: the shops with their sessions, orders, payments, deliveries, products, reports, set-up. Only configuration; names as they
// stand in the app. Drawn by hand, in dash/: the dashboard, the count of the drawer (posCash), the lines of an order, payments by method, a
// customer's purchases and the receipt (posParts), the reports (posReports), the price check, the till itself (posRegister over register/).
import inventory from './inventory.js';
import sales from './sales.js';
import { contactForm, contacts } from './shared/contacts.js';
import { productForm, products, variants } from './shared/products.js';

const ORDER = { New: 'info', Paid: 'success', Posted: 'success', Cancelled: 'muted' }; const STOCK = { 'Not Applicable': 'muted', 'To Deliver': 'warning', Delivered: 'success', Failed: 'danger' };
const SESSION = { 'Opening Control': 'info', 'In Progress': 'success', 'Closing Control': 'warning', 'Closed & Posted': 'muted' }; const EINVOICE = { 'Validation In Progress': 'info', Valid: 'success', Rejected: 'danger', Invalid: 'danger', Cancelled: 'muted' };
const F = (label, domain) => ({ label, domain }); const q = { dot: 2 }; const rm = { widget: 'money' };
export const SOLD = [['Status', 'in', ['Paid', 'Posted']]]; export const UNPAID = [['Status', '=', 'New']]; export const LIVE = [['Status', '!=', 'Closed & Posted']]; // the dashboard counts with the same ones
export const TILL = [['Source Document', 'contains', 'POS/']]; // a delivery made for a till order
const day = (f) => [F('Today', [[f, '=', 'today']]), F('Last 7 Days', [[f, '>=', 'today-6']]), F('Last 30 Days', [[f, '>=', 'today-29']]), '-', { label: f === 'Order date (Service)' ? 'Date' : f, date: f }];
const back = { or: [['Refund Of', 'set'], ['Total', '<', 0]] }; const waiting = [['Inventory Status', 'in', ['To Deliver', 'Failed']]];

const orders = {
  ws: 'POS Orders', views: ['list', 'kanban', 'pivot', 'graph'], sort: '-Order Date', create: false, badge: { Status: ORDER, 'Inventory Status': STOCK, 'MyInvois State': EINVOICE, 'Invoice Status': { 'To Invoice': 'muted', 'Fully Invoiced': 'success' } }, measures: ['Total', 'Untaxed Amount', 'Taxes', 'Margin', 'Amount Paid'],
  list: {
    columns: [{ f: 'Order Reference|Order', width: 168 }, { f: 'Session', optional: 'show', width: 138 }, { f: 'Order Date|Date', width: 148 }, { f: 'Point of Sale', optional: 'show' }, { f: 'Ticket Code|Receipt Code', optional: 'hide', width: 116 }, 'Customer', { f: 'Cashier', optional: 'show', width: 166 }, { f: 'Refund Of', optional: 'hide' }, { f: 'Inventory Status|Delivery', optional: 'show', width: 112, if: [['Inventory Status', '!=', 'Not Applicable']] }, { f: 'Total', width: 112 }, { f: 'Status', width: 100 }, { f: 'Invoice Status', optional: 'hide', if: [['Invoice Status', '=', 'Fully Invoiced']] }],
    sums: ['Total'], tones: [{ when: UNPAID, tone: 'info' }, { when: [['Status', '=', 'Cancelled']], tone: 'muted' }],
  },
  kanban: { title: 'Order Reference', amount: 'Total', amountRight: true, zero: true, lines: ['Customer', 'Point of Sale', { f: 'Order Date', icon: 'clock' }], badge: 'Status', avatar: 'Cashier', drag: false, sum: 'Total', quickCreate: false },
  pivot: { rows: ['Order Date:month'], cols: ['Point of Sale'], measures: ['Total', '#'] }, graph: { type: 'bar', groupBy: ['Order Date:day'], measure: 'Total' },
  search: {
    fields: ['Order Reference|Order', 'Ticket Code|Receipt Code', 'Customer', 'Cashier', 'Session', 'Point of Sale'],
    filters: [F('To Pay', UNPAID), F('Paid', [['Status', '=', 'Paid']]), F('Posted', [['Status', '=', 'Posted']]), F('Invoiced', [['Invoice', 'set']]), F('Cancelled', [['Status', '=', 'Cancelled']]), '-', F('Refunds', [back]), '-', F('Not Delivered', [...SOLD, ...waiting]), '-', ...day('Order Date')],
    groupBy: ['Session', 'Cashier', 'Point of Sale', 'Customer', 'Status', 'Order Date'],
  },
  form: {
    title: 'Order Reference', status: { field: 'Status', steps: ['New', 'Paid', 'Posted'] },
    buttons: {
      primary: ['Cancel Order'], more: ['Invoice', 'Send Receipt'], ask: { Invoice: 'Create the invoice of this order now? It is posted at once and sent to LHDN as an e-invoice.' }, hide: ['Create Invoices'],
      // money is taken and given back in one place, the till: it rounds cash and checks a payment as the shop does. The app's own buttons for it
      // (Register Payment, Refund) are shown in no view of the app; these ask the same conditions
      own: [
        { label: 'Take Payment', desc: 'Opens the till with this order on its payment screen.', if: [...UNPAID, ['Total', '>', 0], ['Balance Due', '>', 0]], to: 'pos.register', give: { kind: 'pay' } }, { label: 'Pay Out Refund', desc: 'Opens the till with this refund on its payment screen.', if: [...UNPAID, ['Total', '<', 0], ['Balance Due', '<', 0]], to: 'pos.register', give: { kind: 'pay' } },
        { label: 'Refund', desc: 'Opens the till with the goods of this order to take back. All of them, or some.', if: [...SOLD, ['Refund Of', 'not set'], ['Total', '>', 0], ['Refundable Qty', '>', 0]], to: 'pos.register', give: { kind: 'refund' } }, { label: 'Print Receipt', dash: 'posReceipt', more: true }],
    },
    banners: [{ when: [['Inventory Error', 'set'], ['Inventory Status', 'in', ['To Deliver', 'Failed']]], field: 'Inventory Error', text: '' }, { when: [...UNPAID, ['Refund Of', 'set']], text: 'This refund is not paid yet. For a partial refund press Edit and lower a quantity or take a line out, then pay it out.', tone: 'info' }],
    ribbons: [{ label: 'Refund', tone: 'warning', when: [['Refund Of', 'set']] }, { label: 'Invoiced', when: [['Invoice', 'set']] }],
    stats: [
      { label: 'Delivery', icon: 'truck', relation: 'Delivery Transfer', to: 'pos.deliveries' }, { label: 'Return', icon: 'refresh', relation: 'Return Transfer', to: 'pos.deliveries' }, { label: 'Invoice', icon: 'file', relation: 'Invoice', to: 'invoicing.invoices' }, { label: 'Refunds', icon: 'refresh', relation: 'Refunds', to: 'pos.orders' }, { label: 'Refunded Order', icon: 'cart', relation: 'Refund Of', to: 'pos.orders' },
      { label: 'E-Invoice Requests', icon: 'mail', ws: 'E-Invoice Requests', where: [['POS Order', '=', '$id']], to: 'pos.requests', tally: true }],
    groups: [
      ['Order Date', 'Session', 'Cashier', 'Customer', { f: 'POS Preset|Preset', if: [['POS Preset', 'set']] }, { f: 'Preset Time', if: [['Preset Time', 'set']] }],
      ['Point of Sale', { f: 'Pricelist', if: [['Pricelist', 'set']] }, { f: 'Fiscal Position', if: [['Fiscal Position', 'set']] }, { f: 'Inventory Status|Delivery', if: SOLD }, { f: 'Invoice Status', if: SOLD }, { f: 'MyInvois State', if: [['MyInvois State', 'set']] }],
    ],
    tabs: [
      { label: 'Products', part: 'posOrderLines', totals: ['Untaxed Amount', 'Taxes', { f: 'Total', big: true }, { f: 'Rounding', if: [['Rounding', '!=', 0]] }, 'Amount Paid|Total Paid', { f: 'Change Given', if: [['Change Given', '>', 0]] }, { f: 'Balance Due', if: [['Balance Due', '!=', 0]] }, 'Margin'] },
      { label: 'Payments', list: 'POS Payments', columns: [{ f: 'Payment Date|Date' }, 'Payment Method|Method', 'Card / Payment Ref|Reference', 'Cashier', 'Amount'], sums: ['Amount'], empty: 'No payment yet.', totals: [{ f: 'Total', big: true }, { f: 'Rounding', if: [['Rounding', '!=', 0]] }, 'Amount Paid|Total Paid', { f: 'Change Given', if: [['Change Given', '>', 0]] }, { f: 'Balance Due', if: [['Balance Due', '!=', 0]] }] },
      { label: 'Extra Info', groups: [{ title: 'Accounting', fields: ['Closing Entry', 'Invoice', 'Margin', 'Margin (%)'] }, { title: 'Other Information', fields: ['Ticket Code|Receipt Code', 'Company', 'Pricelist', 'POS Preset|Preset', { f: 'Consolidated Invoices', widget: 'links' }] }, { title: 'Contact Info', fields: ['Email', 'Receipt Sent'] }] },
      { label: 'Notes', groups: [['Customer Note'], ['Internal Note']] }],
  },
  empty: { title: 'No orders found', help: 'To record new orders, start a new session.' },
};
const sessions = {
  ws: 'Sessions', views: ['list', 'kanban', 'pivot', 'graph'], sort: '-Opening Date', create: false, badge: { Status: SESSION }, measures: ['Total Sales', 'Orders Count', 'Total Payments', 'Closing Difference'],
  list: { columns: [{ f: 'Session ID|Session', width: 146 }, 'POS Configuration|Point of Sale', { f: 'Opened By', width: 176 }, { f: 'Opening Date', width: 148 }, { f: 'Closing Date', optional: 'show', width: 148 }, { f: 'Opening Cash Counted|Starting Balance', optional: 'hide' }, { f: 'Expected Cash in Drawer|Expected Balance', ...rm, optional: 'hide' }, { f: 'Closing Cash Counted|Ending Balance', optional: 'hide', if: [['Status', 'in', ['Closing Control', 'Closed & Posted']]] }, { f: 'Orders Count|Orders', width: 76 }, { f: 'Total Sales|Sales', width: 112 }, { f: 'Closing Difference|Difference', ...rm, optional: 'show', width: 108, if: [['Status', 'in', ['Closing Control', 'Closed & Posted']]] }, { f: 'Status', width: 136 }], sums: ['Total Sales', 'Orders Count'] },
  kanban: { title: 'POS Configuration', amount: 'Total Sales', amountRight: true, zero: true, lines: ['Session ID', { f: 'Opening Date', icon: 'clock' }], badge: 'Status', avatar: 'Opened By', drag: false, quickCreate: false },
  pivot: { rows: ['POS Configuration|Point of Sale'], cols: ['Opening Date:month'], measures: ['Total Sales', 'Orders Count'] }, graph: { type: 'bar', groupBy: ['POS Configuration|Point of Sale'], measure: 'Total Sales', order: 'desc' },
  search: { fields: ['Session ID|Session', 'POS Configuration|Point of Sale', 'Opened By'], filters: [F('My Sessions', [['Opened By', '=', 'me']]), '-', F('In Progress', [['Status', '=', 'In Progress']]), F('Opening Control', [['Status', '=', 'Opening Control']]), F('Closing Control', [['Status', '=', 'Closing Control']]), F('Closed', [['Status', '=', 'Closed & Posted']]), '-', F('With a Difference', [['Status', 'in', ['Closing Control', 'Closed & Posted']], ['Closing Difference', '!=', 0]]), '-', { label: 'Opening Date', date: 'Opening Date' }], groupBy: ['Opened By', 'POS Configuration|Point of Sale', 'Status', 'Opening Date', 'Closing Date'] },
  form: {
    title: 'Session ID', status: { field: 'Status', steps: ['Opening Control', 'In Progress', 'Closing Control', 'Closed & Posted'] },
    buttons: {
      primary: ['Confirm Opening', 'Close & Reconcile', 'Accept Difference & Close', 'Cash In / Out', 'Cancel Session'],
      own: [
        { label: 'Continue Selling', desc: 'Opens the till of this shop.', if: [['Status', '=', 'In Progress']], to: 'pos.register' }, { for: 'Confirm Opening', label: 'Open Register', desc: 'Count the cash in the drawer, then sell.', dash: 'posOpen' },
        { for: 'Close & Reconcile', label: 'Close Session', desc: 'Count the drawer, compare with what is expected, and post the orders.', dash: 'posClose' }, { for: 'Accept Difference & Close', label: 'Accept Difference & Close', desc: 'For a manager: closes the session with the difference that was counted.', dash: 'posClose' }, { label: 'Sales Report', if: [['Status', '!=', 'Opening Control']], to: 'pos.sessionReport', more: true }],
    },
    banners: [{ when: [['Failed Pickings', '>', 0]], field: 'Failed Pickings', text: 'Deliveries of this session that Inventory still has to finish:' }],
    stats: [
      { label: 'Orders', icon: 'cart', relation: 'POS Orders', count: 'Orders Count', to: 'pos.orders', domain: SOLD, always: true, asList: true }, { label: 'Deliveries', icon: 'truck', relation: 'POS Orders', count: 'Pickings', to: 'pos.orders', domain: [['Inventory Status', 'in', ['To Deliver', 'Delivered', 'Failed']]], asList: true }, { label: 'Payments', icon: 'dollar', relation: 'POS Payments', field: 'Total Payments', to: 'pos.payments', groups: ['Payment Method'], always: true, asList: true },
      { label: 'Journal Entries', icon: 'book', relation: 'Journal Entries', to: 'invoicing.entries' }, { label: 'Cash In / Out', icon: 'swap', relation: 'Cash Moves', to: 'pos.cashMoves', asList: true }],
    groups: [['POS Configuration|Point of Sale', 'Opened By', 'Opening Date', { f: 'Closing Date', if: [['Closing Date', 'set']] }], ['Total Sales', 'Orders Count|Orders', { f: 'Orders to Post', if: [['Orders to Post', '>', 0]] }, { f: 'Expected Cash in Drawer', ...rm, if: [['Status', '!=', 'Opening Control']] }, { f: 'Closing Difference|Difference', ...rm, if: [['Status', 'in', ['Closing Control', 'Closed & Posted']]] }]],
    tabs: [
      { label: 'Cash Control', groups: [{ title: 'Opening', fields: [{ f: 'Opening Cash Expected|Expected' }, { f: 'Opening Cash Counted|Counted', if: [['Status', '!=', 'Opening Control']] }, { f: 'Opening Difference|Difference', ...rm, if: [['Status', '!=', 'Opening Control']] }, { f: 'Opening Notes|Note', if: [['Opening Notes', 'set']] }] }, { title: 'Closing', fields: [{ f: 'Cash Payments Received|Cash received', ...rm }, { f: 'Change Given', ...rm }, { f: 'Cash In', ...rm, if: [['Cash In', '>', 0]] }, { f: 'Cash Out', ...rm, if: [['Cash Out', '>', 0]] }, { f: 'Expected Cash in Drawer|Expected', ...rm }, { f: 'Closing Cash Counted|Counted', if: [['Status', 'in', ['Closing Control', 'Closed & Posted']]] }, { f: 'Closing Difference|Difference', ...rm, if: [['Status', 'in', ['Closing Control', 'Closed & Posted']]] }, { f: 'Difference Accepted By', if: [['Difference Accepted By', 'set']] }, { f: 'Bank Payments Received|Card / bank', ...rm }, { f: 'Closing Notes|Note', if: [['Closing Notes', 'set']] }] }] },
      { label: 'Orders', list: 'POS Orders', sort: '-Order Date', columns: ['Order Reference|Order', 'Order Date|Date', 'Customer', 'Cashier', { f: 'Inventory Status|Delivery', badge: STOCK, if: [['Inventory Status', '!=', 'Not Applicable']] }, 'Total', { f: 'Status', badge: ORDER }], sums: ['Total'], tones: [{ when: UNPAID, tone: 'info' }, { when: [['Status', '=', 'Cancelled']], tone: 'muted' }], empty: 'Nothing sold in this session yet.' },
      { label: 'Payments', part: 'posByMethod', list: 'POS Payments', sort: '-Payment Date', columns: ['Payment Date|Date', 'POS Order|Order', 'Payment Method|Method', 'Card / Payment Ref|Reference', 'Cashier', 'Amount'], sums: ['Amount'], empty: 'No payment in this session yet.' },
      { label: 'Counted by Method', lines: 'Counted by Method', columns: ['Payment Method', 'Expected', 'Counted', { f: 'Difference', widget: 'money' }], empty: 'Only the methods that are paid into a bank are counted here.' },
      { label: 'Cash In / Out', list: 'Cash Moves', columns: ['Reason', { f: 'Type', badge: { 'Cash In': 'success', 'Cash Out': 'warning' } }, 'Journal Entry', 'Amount'], empty: 'No cash was put in or taken out.' }],
  },
  empty: { title: 'No sessions found', help: 'A session is a period of time, usually one day, during which you sell through the Point of Sale.' },
};
const moved = inventory.actions.transfers; const done = ['Done', 'Cancelled'];
const line = {
  title: 'Orders Analysis', menu: 'Orders', ws: 'POS Order Lines', views: ['graph', 'pivot', 'list'], create: false, open: 'Order', sort: '-Order date (Service)', measures: [{ f: 'Quantity', label: 'Product Quantity' }, { f: 'Total (Tax Incl.)', label: 'Total' }, { f: 'Subtotal (Tax Excl.)', label: 'Untaxed Total' }, { f: 'Tax Amount', label: 'Taxes' }, 'Margin'],
  list: { columns: [{ f: 'Order date (Service)|Date', width: 156 }, 'Order', 'Product', { f: 'Category in Reports|Product Category', optional: 'show' }, { f: 'Quantity', ...q }, { f: 'Discount (%)|Disc.%', optional: 'hide' }, { f: 'Total (Tax Incl.)|Total' }, { f: 'Order State|Status', width: 100, badge: ORDER }], sums: ['Quantity', 'Total (Tax Incl.)'] },
  graph: { type: 'bar', groupBy: ['Category in Reports|Product Category'], measure: 'Total (Tax Incl.)', order: 'desc' }, pivot: { rows: ['Category in Reports|Product Category'], cols: ['Order date (Service):month|Date'], measures: ['#', 'Quantity', 'Total (Tax Incl.)'] },
  search: { fields: ['Product', 'Order'], filters: [F('Not Cancelled', [['Order State', '!=', 'Cancelled']]), '-', F('Refunds', [['Quantity', '<', 0]]), '-', ...day('Order date (Service)')], groupBy: ['Product', 'Category in Reports|Product Category', 'Order', 'Order State|Status', 'Order date (Service)|Date'], default: ['Not Cancelled'] },
  empty: { title: 'No data yet!', help: 'What is sold at the till shows here.' },
};
export const address = { used: false }; const setup = (o) => ({ sort: 'Sequence', ...o }); const shopsOf = { f: 'Linked POS Terminals|Point of Sales', widget: 'links' };

export default {
  key: 'pos', name: 'Point of Sale', color: '#EE8F3B', home: 'dashboard',
  // ?pos=<id of a terminal> in the address opens its till at once, the first time
  start() { let id = ''; if (address.used) return null; for (const w of [window, window.parent]) { try { id = id || new URLSearchParams(w.location.search).get('pos') || ''; } catch (e) { /* another address */ } } return /^[0-9a-f-]{36}$/i.test(id) ? { action: 'register', from: { ws: 'POS Terminals', rowId: id } } : null; },
  menus: [
    { label: 'Dashboard', action: 'dashboard' },
    { label: 'Orders', items: ['orders', 'sessions', 'payments', 'deliveries', 'requests', 'customers'] },
    { label: 'Products', items: ['products', 'variants', 'combos', 'pricelists', 'priceRules', 'priceCheck'] },
    { label: 'Reporting', items: ['analysis', 'salesDetails', 'sessionReport'] },
    { label: 'Configuration', items: ['methods', 'presets', 'bills', 'shops', 'terminals', 'notes', 'printers', { label: 'Products', items: ['categories', 'common.productCategories', 'common.attributes', 'common.productTags'] }] },
  ],
  actions: {
    dashboard: { dash: 'posDashboard', title: 'Point of Sale', menu: 'Dashboard', search: { fields: ['Point of Sale Name|Point of Sale', 'Operation Type'], filters: [F('Archived', [['Active', '=', false]])] } },
    register: { dash: 'posRegister', title: 'Register' },
    orders: { ...orders, title: 'Orders' },
    sessions: { ...sessions, title: 'Sessions' },
    payments: {
      title: 'Payments', ws: 'POS Payments', views: ['list', 'pivot', 'graph'], sort: '-Payment Date', create: false, measures: ['Amount'],
      list: { columns: [{ f: 'Payment Date|Date', width: 156 }, 'Payment Method|Method', { f: 'POS Order|Order', width: 168 }, { f: 'Session', optional: 'show', width: 138 }, { f: 'Cashier|User', optional: 'show', width: 176 }, { f: 'Card / Payment Ref|Reference', optional: 'show', width: 130 }, { f: 'Payment Reference|Payment', optional: 'hide' }, 'Amount'], sums: ['Amount'] },
      pivot: { rows: ['Payment Method'], cols: ['Payment Date:month'], measures: ['Amount', '#'] }, graph: { type: 'bar', groupBy: ['Payment Method'], measure: 'Amount', order: 'desc' },
      search: { fields: ['Payment Reference|Payment', 'POS Order|Order', 'Payment Method', 'Session', 'Cashier', 'Card / Payment Ref|Reference'], filters: [F('Cash', [['Payment Type', '=', 'Cash']]), F('Bank', [['Payment Type', '=', 'Bank']]), F('On Account', [['Payment Type', '=', 'Customer Account']]), '-', F('Refunds', [['Amount', '<', 0]]), '-', ...day('Payment Date')], groupBy: ['Payment Method', 'Session', 'Cashier', 'Payment Date'], defaultGroup: ['Payment Method'] },
      form: { title: 'Payment Reference', stats: [{ label: 'Order', icon: 'cart', relation: 'POS Order', to: 'pos.orders' }], groups: [['Session', 'POS Order|Order', 'Amount', 'Payment Method', 'Payment Type'], ['Payment Date|Date', 'Cashier|User', { f: 'Card / Payment Ref|Reference', if: [['Card / Payment Ref', 'set']] }]] },
      empty: { title: 'No payments found', help: 'To record new orders, start a new session.' },
    },
    deliveries: {
      ...moved, title: 'Deliveries', domain: TILL, create: false, sort: '-Scheduled Date',
      list: { ...moved.list, columns: ['Reference', { f: 'Source Document|Order', width: 168 }, { f: 'Contact', optional: 'hide' }, { f: 'Source Location|From', optional: 'show' }, { f: 'Destination Location|To', optional: 'show' }, { f: 'Scheduled Date', width: 156 }, { f: 'Return Of', optional: 'show' }, { f: 'Stock Validation Message|Note', optional: 'show', if: [['Stock Validation Message', '!=', 'OK'], ['Status', 'not in', done]] }, 'Status'] },
      search: { ...moved.search, filters: [F('To Process', [['Status', 'not in', done]]), F('Done', [['Status', '=', 'Done']]), F('Cancelled', [['Status', '=', 'Cancelled']]), '-', F('Returns', [{ or: [['Return Of', 'set'], ['Operation Category', '=', 'Receipt']] }]), '-', F('Late', [['Status', 'not in', done], ['Scheduled Date', '<', 'today']]), '-', { label: 'Scheduled Date', date: 'Scheduled Date' }], default: ['To Process'] },
      form: { ...moved.form, stats: [{ label: 'Till Order', icon: 'cart', ws: 'POS Orders', where: [['Order Reference', '=', '$Source Document']], to: 'pos.orders', if: TILL, tally: true }, ...moved.form.stats] }, empty: { title: 'Nothing to deliver', help: 'A delivery is made for every order the till sells, and a return for every refund.' },
    },
    cashMoves: { title: 'Cash In / Out', ws: 'Cash Moves', create: false, list: { columns: ['Reason', 'Session', { f: 'Type', badge: { 'Cash In': 'success', 'Cash Out': 'warning' } }, 'Journal Entry', 'Amount'], sums: ['Amount'] }, search: { fields: ['Reason', 'Session'], filters: [F('Cash In', [['Type', '=', 'Cash In']]), F('Cash Out', [['Type', '=', 'Cash Out']])], groupBy: ['Session', 'Type'] }, open: 'window', empty: 'No cash was put in or taken out' },
    requests: {
      title: 'E-Invoice Requests', ws: 'E-Invoice Requests', create: false, badge: { Status: { New: 'info', 'Waiting for LHDN': 'warning', Sent: 'success', Refused: 'danger', 'To look at': 'danger' } },
      list: { columns: ['Receipt Number', 'Name', 'Email', { f: 'Phone', optional: 'hide' }, 'POS Order|Order', 'Invoice', { f: 'What the shop has to know|Note', optional: 'show' }, { f: 'Status', width: 140 }] },
      search: { fields: ['Receipt Number', 'Name', 'Email', 'POS Order|Order'], filters: [F('To look at', [['Status', '=', 'To look at']]), F('Waiting for LHDN', [['Status', 'in', ['New', 'Waiting for LHDN']]]), F('Sent', [['Status', '=', 'Sent']]), F('Refused', [['Status', '=', 'Refused']])], groupBy: ['Status'] },
      form: { title: 'Name', subtitle: ['Receipt Number'], status: { field: 'Status', steps: ['New', 'Waiting for LHDN', 'Sent'] }, banners: [{ when: [['What the shop has to know', 'set']], field: 'What the shop has to know', text: '' }, { when: [['Answer', 'set']], field: 'Answer', text: 'The customer was told:', tone: 'info' }], stats: [{ label: 'Order', icon: 'cart', relation: 'POS Order', to: 'pos.orders' }, { label: 'Invoice', icon: 'file', relation: 'Invoice', to: 'invoicing.invoices' }], groups: [{ title: 'Who asks', fields: ['ID Type', 'ID Number', 'Malaysian TIN|TIN', { f: 'SST', if: [['SST', 'set']] }, 'Email', 'Phone', 'Customer'] }, { title: 'Address', fields: ['Street', { f: 'Street 2', if: [['Street 2', 'set']] }, 'ZIP', 'City', 'State', 'Country', 'Receipt Code'] }] },
      empty: { title: 'No request yet', help: 'A customer who scans the code on the receipt and asks for an e-invoice shows here.' },
    },
    customers: {
      ...contacts, title: 'Customers', list: { columns: ['Display Name|Name', 'Phone', 'Email', { f: 'City', optional: 'show' }, { f: 'Pricelist', optional: 'show' }, { f: 'Country', optional: 'hide' }, { f: 'Tags', optional: 'hide' }, { f: 'Tax ID', optional: 'hide' }] },
      form: { ...contactForm, stats: [{ label: 'PoS Orders', icon: 'cart', ws: 'POS Orders', where: [['Customer', '=', '$id'], ['Status', '!=', 'Cancelled']], to: 'pos.orders', tally: true, always: true }, ...contactForm.stats], tabs: [...contactForm.tabs.slice(0, 1), { label: 'Point of Sale', part: 'posCustomer' }, ...contactForm.tabs.slice(1)] },
    },
    products: {
      ...products, title: 'Products', defaults: { 'Available in POS': true },
      list: { columns: ['Name', { f: 'Internal Reference', optional: 'show' }, { f: 'Point of Sale Category', optional: 'show' }, 'Sales Price', { f: 'Sales Taxes', optional: 'show' }, { f: 'Cost', optional: 'hide' }, { f: 'Category', optional: 'hide' }, { f: 'Product Type', optional: 'hide' }, { f: 'Tracking', optional: 'hide' }, { f: 'On Hand', optional: 'show' }, { f: 'Unit', optional: 'show' }] },
      search: { ...products.search, fields: [...products.search.fields, 'Point of Sale Category'], groupBy: [...products.search.groupBy, 'Point of Sale Category'], default: ['Available in POS'] },
      form: { ...productForm, tabs: [{ label: 'Combo Choices', list: 'Combo Choices', if: [['Product Type', '=', 'Combo']], columns: ['Combo Choice Name', { f: 'Free Quantity|Includes' }, { f: 'Maximum Quantity|Maximum' }, { f: 'Combo Price', widget: 'money' }], empty: 'No choice yet. Press Edit to add one.' }, ...productForm.tabs] },
    },
    variants: { ...variants, title: 'Product Variants', domain: [['Sales', '=', true]], list: { columns: ['Display Name|Name', { f: 'Internal Reference', optional: 'show' }, { f: 'Barcode', optional: 'show' }, { f: 'Variant Values', optional: 'hide' }, 'Sales Price', { f: 'Cost', optional: 'hide' }, 'On Hand', { f: 'Unit', optional: 'show' }] } },
    combos: {
      title: 'Combo Choices', ws: 'Product Combos', sort: 'Sequence', list: { columns: ['Combo Choice Name', { f: 'Number of Products|Products', width: 100 }, { f: 'Free Quantity|Includes', width: 100 }, { f: 'Maximum Quantity|Maximum', width: 104 }, { f: 'Is Upsell', optional: 'show' }, { f: 'Combo Price', widget: 'money' }] }, search: { fields: ['Combo Choice Name'] },
      form: { chatter: false, stats: [{ label: 'Products', icon: 'box', relation: 'Combo Items', to: 'pos.comboItems', always: true, asList: true }], groups: [['Free Quantity|Includes', 'Maximum Quantity|Maximum'], [{ f: 'Combo Price', widget: 'money' }, 'Is Upsell']], tabs: [{ label: 'Products', list: 'Combo Items', count: false, columns: ['Product Variant|Product', 'Original Price', 'Extra Price Surcharge|Extra Price'], empty: 'No product yet. Press Edit to add one.' }] },
      empty: { title: 'Create a combo choice', help: 'What a customer may choose from in one part of a combo: the drink, the side dish.' },
    },
    comboItems: { title: 'Combo Items', ws: 'Combo Items', list: { columns: ['Combo Choice Slot|Combo Choice', 'Product Variant|Product', 'Original Price', 'Extra Price Surcharge|Extra Price'] }, search: { fields: ['Combo Choice Slot|Combo Choice', 'Product Variant|Product'], groupBy: ['Combo Choice Slot|Combo Choice'] }, open: 'window' },
    pricelists: { ...sales.actions.pricelists, search: { fields: ['Pricelist Name'], filters: [], groupBy: ['Currency'] }, form: { ...sales.actions.pricelists.form, stats: [{ label: 'Rules', icon: 'list', relation: 'Rules', to: 'pos.priceRules', always: true, asList: true }] } },
    priceRules: { title: 'Price Rules', ws: 'Price Rules', sort: ['Pricelist', 'Rule No.'], open: 'window', list: { columns: ['Pricelist', 'Applied On', { f: 'Apply', widget: 'text' }, { f: 'Fixed Price', if: [['Apply', '=', 'Fixed Price']] }, { f: 'Discount', widget: 'num', if: [['Apply', '=', 'Discount']] }, { f: 'Surcharge', widget: 'num', optional: 'hide', if: [['Apply', '=', 'Surcharge']] }, { f: 'Based on', optional: 'show', widget: 'text' }, { f: 'Min. Quantity', optional: 'show' }, { f: 'Start Date', optional: 'hide' }, { f: 'End Date', optional: 'hide' }, { f: 'Rule No.', optional: 'hide' }] }, search: { fields: ['Pricelist', 'Product', 'Variant', 'Category'], filters: [F('Discount', [['Apply', '=', 'Discount']]), F('Surcharge', [['Apply', '=', 'Surcharge']]), F('Fixed Price', [['Apply', '=', 'Fixed Price']])], groupBy: ['Pricelist', 'Apply', 'Product', 'Category'], defaultGroup: ['Pricelist'] } },
    priceCheck: { dash: 'posPriceCheck', title: 'Price Check' },
    analysis: line,
    salesDetails: { dash: 'posSalesDetails', title: 'Sales Details' },
    sessionReport: { dash: 'posSessionReport', title: 'Session Report' },
    methods: setup({
      title: 'Payment Methods', ws: 'POS Payment Methods', active: 'Active', list: { columns: ['Method Name|Method', { f: 'Payment Type|Type', width: 140 }, 'Journal', { f: 'Integration', optional: 'hide' }, { f: 'POS Configs|Point of Sales', optional: 'show' }, { f: 'Company', optional: 'show' }] }, search: { fields: ['Method Name|Method', 'Journal'], filters: [], groupBy: ['Payment Type', 'Journal', 'POS Configs|Point of Sale'] },
      form: { ribbons: [{ label: 'Archived', tone: 'danger', when: [['Active', '=', false]] }], groups: [['Payment Type|Type', 'Journal', { f: 'Outstanding Account', if: [['Payment Type', '=', 'Bank']] }, 'Intermediary Account', 'Company'], ['Integration', { f: 'POS Configs|Point of Sales', widget: 'links' }, 'Open Sessions', 'Remarks']] }, empty: { title: 'Add a new payment method', help: 'How the customers of your shops pay: cash, card, on account.' },
    }),
    presets: {
      title: 'Presets', ws: 'POS Presets', sort: 'Preset Label', list: { columns: ['Preset Label|Preset', 'Customer Identification|Identification', { f: 'Pricelist', optional: 'show' }, { f: 'Return Mode', width: 110 }, { f: 'Manage Orders by Time|By Time', width: 90 }, { f: 'Apply Service Fee|Service Fee', optional: 'show' }] }, search: { fields: ['Preset Label|Preset'] },
      form: { stats: [{ label: 'Orders', icon: 'cart', ws: 'POS Orders', where: [['POS Preset', '=', '$id']], to: 'pos.orders', tally: true }], groups: [['Pricelist', 'Fiscal Position', 'Customer Identification|Identification', 'Return Mode', shopsOf], [{ f: 'Apply Service Fee' }, { f: 'Service Fee Type', if: [['Apply Service Fee', '=', true]] }, { f: 'Service Fee Amount', widget: 'num', if: [['Apply Service Fee', '=', true]] }, { f: 'Manage Orders by Time' }, { f: 'Slots per Interval|Orders per interval', if: [['Manage Orders by Time', '=', true]] }, { f: 'Interval (Minutes)', if: [['Manage Orders by Time', '=', true]] }, { f: 'Days of Week|Days', if: [['Manage Orders by Time', '=', true]] }, { f: 'Work from', if: [['Manage Orders by Time', '=', true]] }, { f: 'Work to', if: [['Manage Orders by Time', '=', true]] }]] }, empty: { title: 'Add a new preset', help: 'Eat in, take away, delivery: each with its own pricelist, taxes and times.' },
    },
    bills: { title: 'Coins/Bills', ws: 'Coins & Bills', sort: 'Denomination Value', list: { columns: ['Denomination Name|Name', 'Denomination Value|Value', { f: 'Linked POS Terminals|Point of Sales' }] }, search: { fields: ['Denomination Name|Name'] }, open: 'window', empty: { title: 'Add a coin or a note', help: 'The drawer is counted with them at opening and closing. One without a shop counts for all.' } },
    shops: {
      title: 'Point of Sales', ws: 'POS Configs', sort: 'Point of Sale Name', active: 'Active', list: { columns: ['Point of Sale Name|Point of Sale', { f: 'Company', optional: 'hide' }, { f: 'Payment Methods', optional: 'show' }, { f: 'Operation Type', optional: 'show' }, { f: 'Current Session', optional: 'hide' }, { f: 'Last Closing Date|Closing', width: 110 }, { f: 'Last Closing Cash Balance|Balance', width: 120 }] },
      search: { fields: ['Point of Sale Name|Point of Sale', 'Operation Type'], groupBy: ['Company', 'Operation Type', 'Warehouse'] },
      form: {
        title: 'Point of Sale Name', buttons: { primary: ['Open Session'], more: ['Consolidate Orders'], own: [{ for: 'Open Session', label: 'Open Register', desc: 'Opens a session, counts the drawer and shows the till.', dash: 'posOpen' }] }, ribbons: [{ label: 'Archived', tone: 'danger', when: [['Active', '=', false]] }],
        banners: [{ when: [['Last Validation Error', 'set']], field: 'Last Validation Error', text: '' }, { when: [['Current Session', 'set']], text: 'A session is open for this shop. Some settings can only be changed after it is closed.', tone: 'info' }],
        stats: [{ label: 'Sessions', icon: 'clock', ws: 'Sessions', where: [['POS Configuration', '=', '$id']], to: 'pos.sessions', tally: true, always: true }, { label: 'Orders', icon: 'cart', ws: 'POS Orders', where: [['Point of Sale', '=', '$id']], to: 'pos.orders', tally: true, always: true }, { label: 'Terminals', icon: 'sliders', ws: 'POS Terminals', where: [['POS Configuration', '=', '$id']], to: 'pos.terminals', tally: true, always: true }, { label: 'E-Invoices', icon: 'file', relation: 'Consolidated Invoices' }],
        groups: [['Company', 'Operation Type', 'Warehouse', 'Default Customer'], ['Current Session', { f: 'Last Closing Date|Last closing' }, { f: 'Last Closing Cash Balance|Balance' }]],
        tabs: [
          { label: 'Payment', groups: [{ title: 'Payment Methods', fields: [{ f: 'Payment Methods', widget: 'links' }, 'Total Rounding|Cash Rounding', { f: 'Rounding Method', if: [['Total Rounding', '=', true]] }, { f: 'Apply only on cash methods|Only on cash', if: [['Total Rounding', '=', true]] }] }, { title: 'Cash Control', fields: ['Advanced Cash Control', 'Set Maximum Difference', { f: 'Authorized Difference', if: [['Set Maximum Difference', '=', true]] }] }] },
          { label: 'Pricing', groups: [{ title: 'Pricelists', fields: ['Default Pricelist', { f: 'Available Pricelists', widget: 'links' }, 'Price Control', 'Default Fiscal Position'] }, { title: 'Discounts and Tips', fields: ['Global Discounts', { f: 'Discount Product', if: [['Global Discounts', '=', true]] }, { f: 'Discount Value|Discount %', if: [['Global Discounts', '=', true]] }, 'Tips', { f: 'Tip Product', if: [['Tips', '=', true]] }, 'Service Charge Product'] }] },
          { label: 'Products', groups: [['Restrict Categories'], [{ f: 'Available PoS Product Categories|Categories', widget: 'links', if: [['Restrict Categories', '=', true]] }]] },
          { label: 'Accounting', groups: [['Sales Journal', 'Closing Journal'], []] },
          { label: 'Receipt', groups: [['Receipt Header'], ['Receipt Footer']] }],
      },
      empty: { title: 'Create a new PoS', help: 'Configure at least one Point of Sale.' },
    },
    terminals: {
      title: 'Terminals', ws: 'POS Terminals', sort: 'Terminal Name', list: { columns: ['Terminal Name|Terminal', 'POS Configuration|Point of Sale', { f: 'Active Customer|Default Customer', optional: 'show' }, { f: 'Active Preset|Preset', optional: 'hide' }, { f: 'Last Receipt No.|Last Order', optional: 'show' }, { f: "Today's Sales Count|Orders", optional: 'hide' }, { f: "Today's Total Sales|Sales", optional: 'hide' }] }, search: { fields: ['Terminal Name|Terminal', 'POS Configuration|Point of Sale'], groupBy: ['POS Configuration|Point of Sale'] },
      form: { title: 'Terminal Name', buttons: { own: [{ label: 'Open Register', desc: 'Shows the till of this terminal.', to: 'pos.register' }] }, groups: [['POS Configuration|Point of Sale', 'Active Customer|Default Customer', 'Active Preset|Preset'], [{ f: 'Last Receipt No.|Last order' }, { f: "Today's Sales Count|Orders on its last day" }, { f: "Today's Total Sales|Sales on its last day" }, 'Cashier / Operator']] }, empty: { title: 'Create a terminal', help: 'A till stands on a terminal of a shop. A shop may have several.' },
    },
    notes: { title: 'Note Models', ws: 'POS Notes', sort: 'Sequence', list: { columns: ['Note Text|Name', { f: 'Color Tag|Color', badge: { Default: 'muted', Warning: 'warning', Urgent: 'danger', Special: 'info' } }, { f: 'Linked POS Terminals|Point of Sales', optional: 'show' }] }, search: { fields: ['Note Text|Name'] }, open: 'window', empty: { title: 'Add a note model', help: 'Notes the cashier can put on an order with one press.' } },
    printers: { title: 'Preparation Printers', ws: 'POS Printers', sort: 'Printer Name', list: { columns: ['Printer Name|Name', { f: 'Printed Product Categories|Categories' }, { f: 'Printer Use|Use', widget: 'text' }, { f: 'Printer Type|Type', optional: 'hide', widget: 'text' }, { f: 'Printer IP / Domain|IP Address', optional: 'show' }, { f: 'Linked POS Terminals|Point of Sales', optional: 'show' }] }, search: { fields: ['Printer Name|Name'] }, form: { chatter: false, groups: [['Printer Use|Use', 'Printer Type|Type', 'Printer IP / Domain|IP Address', 'Paper Size'], [{ f: 'Printed Product Categories|Categories', widget: 'links' }, shopsOf, 'Link Cashdrawer', 'Timeout (ms)']] }, empty: { title: 'Add a new preparation printer', help: 'Preparation printers are typically used by restaurants and bars to print the orders at the kitchen or bar.' } },
    categories: {
      title: 'PoS Product Categories', ws: 'POS Categories', sort: 'Sequence', active: 'Active', list: { columns: ['Category Name|PoS Product Category', { f: 'Parent Category', optional: 'show' }, { f: 'Color', widget: 'badge' }, { f: 'Linked POS Terminals|Point of Sales', optional: 'hide' }] }, search: { fields: ['Category Name|PoS Product Category', 'Parent Category'], groupBy: ['Parent Category', 'Color'] },
      form: { chatter: false, stats: [{ label: 'Products', icon: 'box', ws: 'Products', where: [['Point of Sale Category', '=', '$id'], ['Active', '=', true]], to: 'pos.products', tally: true, always: true }], groups: [['Parent Category', 'Color', shopsOf], [{ f: 'Availability After (Hour)|Available after (hour)', if: [['Availability After (Hour)', 'set']] }, { f: 'Availability Until (Hour)|Available until (hour)', if: [['Availability Until (Hour)', 'set']] }]], tabs: [{ label: 'Child Categories', list: 'Child Categories', columns: ['Category Name', 'Color'], empty: 'No category inside this one.' }] }, empty: { title: 'Define a new category', help: 'Categories are used to browse your products through the touchscreen interface.' },
    },
  },
};
