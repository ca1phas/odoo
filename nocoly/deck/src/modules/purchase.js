// Purchase: requests for quotation, orders, vendors, what is to bill, analysis. Only configuration; names as they stand in the app.
import { contacts } from './shared/contacts.js';
import { products, variants } from './shared/products.js';

const STATUS = { RFQ: 'info', 'RFQ Sent': 'primary', 'To Approve': 'warning', 'Purchase Order': 'success', Cancelled: 'muted' };
const BILLED = { 'Waiting Bills': 'info', 'Fully Billed': 'success', 'Nothing to Bill': 'muted' };
const RECEIVED = { 'Not Received': 'warning', 'Partially Received': 'info', 'Fully Received': 'success' };
const OPEN = ['RFQ', 'RFQ Sent', 'To Approve'];
const isPO = [['Status', '=', 'Purchase Order']]; const noPO = [['Status', 'in', OPEN]];
const optional = [{ f: 'Source|Source Document', optional: 'hide' }, { f: 'Untaxed Amount|Untaxed', optional: 'hide' }]; const urgent = { f: 'Priority', optional: 'hide', badge: { Urgent: 'warning', Normal: 'muted' } };

// Two of the counters above the list in Odoo lead to orders, three to requests: the same filters serve both
const LATE = { label: 'Late', domain: [...noPO, ['Order Deadline', '<', 'today']] };
export const LATE_RECEIPT = { label: 'Late Receipts', domain: [...isPO, ['Receipt Status', 'in', ['Not Received', 'Partially Received']], ['Expected Arrival', '<', 'today']] };
const NOT_ACK = { label: 'Not Acknowledged', domain: [...isPO, ['Acknowledged', '=', false]] };
const starred = { label: 'Starred', domain: [['Priority', '=', 'Urgent']] }; const fields = ['Order Reference|Order', 'Vendor', 'Buyer', 'Vendor Reference', 'Source|Source Document'];

const order = {
  ws: 'Purchase Orders', sort: ['-Urgent First (Service)', '-Order Reference'], currency: 'Currency symbol', badge: { Status: STATUS, 'Billing Status': BILLED, 'Receipt Status': RECEIVED },
  views: ['list', 'kanban', 'pivot', 'graph', 'calendar'], measures: ['Untaxed Amount (MYR)|Untaxed Amount', 'Total (MYR)|Total'],
  kanban: { title: 'Vendor', amount: 'Total', amountRight: true, zero: true, lines: ['Order Reference', { f: 'Order Deadline', widget: 'date', icon: 'clock', if: [['Status', 'in', OPEN]] }, { f: 'Expected Arrival', widget: 'date', icon: 'truck', if: isPO }, { f: 'Priority', badge: { Urgent: 'warning' }, if: [['Priority', '=', 'Urgent']] }], badge: 'Status', activity: true, avatar: 'Buyer', drag: false, sum: 'Total (MYR)', quickCreate: false },
  graph: { type: 'bar', groupBy: ['Vendor'], measure: 'Untaxed Amount (MYR)', order: 'desc' }, pivot: { rows: ['Vendor'], cols: [], measures: ['Total (MYR)', '#'] },
  form: {
    title: 'Order Reference',
    status: { field: 'Status', steps: ['RFQ', 'RFQ Sent', 'Purchase Order'] },
    buttons: { primary: ['Approve Order', 'Create Bill', 'Confirm Order', 'Send RFQ', 'Send PO', 'Acknowledge', 'Set to Draft', 'Cancel'], more: ['Send Reminder', 'Lock', 'Unlock', 'Duplicate', 'Merge', 'Schedule Activity', 'Launch Plan'], hide: ['ZZ obsolete – Create Bill'] },
    ribbons: [{ label: 'Urgent', tone: 'warning', when: [['Priority', '=', 'Urgent'], ['Status', '!=', 'Cancelled']] }],
    banners: [{ when: [['Purchase Warning', 'set']], field: 'Purchase Warning', text: '' }, { when: [['Merged Into', 'set']], field: 'Merged Into', text: 'This request was merged into', tone: 'info' }],
    stats: [
      { label: 'Receipt', icon: 'truck', relation: 'Receipts', to: 'inventory.receipts' }, { label: 'Vendor Bills', icon: 'file', relation: 'Bills', count: 'Bill Count', to: 'invoicing.bills' }, { label: 'Sale', icon: 'dollar', relation: 'Sales Order', to: 'sales.orders' }],
    groups: [
      ['Vendor', 'Vendor Reference', { f: 'Currency', if: [['Currency', 'set']] }, { f: 'Currency Rate', if: [['Currency', 'set'], ['Currency', '!=', 'MYR']] }, { f: 'Sales Order', if: [['Sales Order', 'set']] }],
      [{ f: 'Order Deadline', if: [['Status', '!=', 'Purchase Order']] }, { f: 'Confirmation Date', if: [['Confirmation Date', 'set']] }, 'Expected Arrival', { f: 'Arrival', if: [['Arrival', 'set']] }, 'Deliver To', { f: 'Dropship Address', if: [['Dropship Address', 'set']] }, { f: 'Receipt Status', if: isPO }, { f: 'Billing Status', if: isPO }],
    ],
    tabs: [
      { label: 'Products', lines: 'Order Lines', sort: 'Sequence', section: { field: 'Display Type', section: 'Section', sub: 'Subsection', note: 'Note', text: 'Description' }, columns: ['Product', 'Description', 'Quantity', { f: 'Received Qty', label: 'Received' }, { f: 'Billed Qty', label: 'Billed' }, 'Unit', 'Unit Price', 'Taxes', { f: 'Discount (%)', label: 'Disc.%' }, { f: 'Subtotal', label: 'Amount' }], totals: ['Untaxed Amount', 'Taxes', 'Total'], html: 'Terms and Conditions', blank: 'Define your terms and conditions ...', empty: 'No product yet. Press Edit to add one.' },
      { label: 'Other Information', groups: [
        { title: 'Purchase', fields: ['Buyer', 'Source|Source Document', { f: 'Project', if: [['Project', 'set']] }, { f: 'Analytic Distribution', if: [['Analytic Distribution', 'set']] }, 'Emailed to Vendor', { f: 'Acknowledged', if: isPO }, { f: 'Locked', if: isPO }] },
        { title: 'Invoicing', fields: ['Payment Terms', 'Fiscal Position'] },
        { title: 'Shipping', fields: ['Incoterm', 'Incoterm Location'] },
        { title: 'Reminder', fields: ['Receipt Reminder|Ask confirmation', { f: 'Days Before Receipt|Days before the receipt', if: [['Receipt Reminder', '=', true]] }, { f: 'Reminder Sent', if: [['Reminder Sent', 'set']] }] }] }],
  },
};
const orders = {
  ...order, domain: isPO, list: {
    columns: [{ f: 'Order Reference|Reference', width: 104 }, { f: 'Vendor Reference', optional: 'hide' }, { f: 'Confirmation Date', widget: 'date', optional: 'show', width: 134 }, 'Vendor', { f: 'Buyer', optional: 'show', width: 160 }, { f: 'Order Deadline', widget: 'date', optional: 'hide' }, '@activity', ...optional, { f: 'Total', optional: 'show' }, { f: 'Billing Status', optional: 'show' }, { f: 'Expected Arrival', widget: 'date', optional: 'show' }, { f: 'Receipt Status', optional: 'show' }, urgent],
    sums: ['Untaxed Amount', 'Total'],
  },
  calendar: { start: 'Confirmation Date', title: 'Vendor', color: 'Vendor', lines: ['Order Reference', 'Total', 'Buyer', 'Expected Arrival', 'Receipt Status'] }, kanban: { ...order.kanban, badge: 'Receipt Status' }, defaults: undefined,
  search: {
    fields, filters: [{ label: 'My Orders', domain: [['Buyer', '=', 'me']] }, starred, '-', { label: 'Waiting Bills', domain: [['Billing Status', '=', 'Waiting Bills']] }, { label: 'Bills Received', domain: [['Billing Status', '=', 'Fully Billed']] }, '-', { label: 'To Receive', domain: [['Receipt Status', 'in', ['Not Received', 'Partially Received']]] }, LATE_RECEIPT, NOT_ACK, '-', { label: 'Order Date', date: 'Order Deadline' }, { label: 'Confirmation Date', date: 'Confirmation Date' }],
    groupBy: ['Vendor', 'Buyer', 'Order Deadline|Order Date', 'Confirmation Date', 'Billing Status', 'Receipt Status'],
  },
};
// Reporting and billing read the lines of the orders
const line = {
  ws: 'Purchase Order Lines', views: ['graph', 'pivot', 'list'], domain: [['Display Type', '=', 'Product']], sort: ['-Order Reference', 'Sequence'], create: false, open: 'Order Reference', badge: { 'Order Status': STATUS }, currency: "Order's currency symbol",
  measures: ['Quantity|Qty Ordered', 'Received Qty|Qty Received', 'Billed Qty|Qty Billed', 'To Bill|Qty to be Billed', 'Subtotal (MYR)|Untaxed Total'],
  list: { columns: ['Order Reference|Order', { f: 'Confirmed On|Confirmation Date', widget: 'date' }, 'Vendor', 'Product', { f: 'Quantity|Qty Ordered', optional: 'show' }, { f: 'Received Qty|Qty Received', optional: 'show' }, { f: 'Billed Qty|Qty Billed', optional: 'show' }, { f: 'Subtotal (MYR)|Untaxed Total', optional: 'show' }, { f: 'Order Status|Status', widget: 'badge', optional: 'show' }], sums: ['Quantity', 'Received Qty', 'Billed Qty', 'Subtotal (MYR)'] },
  graph: { type: 'line', groupBy: ['Confirmed On:day'], measure: 'Subtotal (MYR)' }, pivot: { rows: ['Category in Reports|Product Category', 'Order Reference|Order'], cols: [], measures: ['Subtotal (MYR)', 'Quantity'] },
  search: {
    fields: ['Product', 'Order Reference|Order'], filters: [{ label: 'Requests for Quotation', domain: [['Order Status', 'in', ['RFQ', 'RFQ Sent']]] }, { label: 'Purchase Orders', domain: [['Order Status', '=', 'Purchase Order']] }, '-', { label: 'Confirmation Date', date: 'Confirmed On' }],
    groupBy: ['Vendor', 'Product', 'Category in Reports|Product Category', 'Order Status|Status', 'Order Reference|Order', 'Confirmed On|Confirmation Date'], default: ['Purchase Orders'],
  },
  empty: { title: 'No data yet', help: 'The analysis fills as orders are confirmed.' },
};

export default {
  key: 'purchase', name: 'Purchase', color: '#D9434E', home: 'rfqs',
  menus: [
    { label: 'Orders', items: ['rfqs', 'orders', 'vendors'] },
    { label: 'To Bill', items: ['toBill', 'toBillLines'] },
    { label: 'Products', items: ['products', 'variants'] },
    { label: 'Reporting', items: ['analysis', 'onTime', 'compare'] },
    { label: 'Configuration', items: ['vendorPrices', { label: 'Products', items: ['common.attributes', 'common.productCategories', 'common.units'] }, { label: 'Activities', items: ['common.activityTypes', 'common.activityPlans'] }, { label: 'Import', items: ['common.importCheck'] }] },
  ],
  actions: {
    rfqs: { dash: 'purchaseRfqs', title: 'Requests for Quotation' },
    rfqList: {
      ...order, title: 'Requests for Quotation', domain: [['Status', '!=', 'Purchase Order']],
      list: { columns: [{ f: 'Order Reference|Reference', width: 130 }, { f: 'Vendor Reference', optional: 'hide' }, 'Vendor', { f: 'Buyer', optional: 'show' }, { f: 'Order Deadline', widget: 'remaining', optional: 'show', if: noPO }, '@activity', ...optional, { f: 'Total', optional: 'show' }, { f: 'Status', optional: 'show' }, urgent], sums: ['Untaxed Amount', 'Total'], tones: [{ when: [['Status', '=', 'Cancelled']], tone: 'muted' }] },
      calendar: { start: 'Order Deadline', title: 'Vendor', color: 'Vendor', lines: ['Order Reference', 'Total', 'Buyer', 'Status'] },
      search: {
        fields, filters: [{ label: 'My Purchases', domain: [['Buyer', '=', 'me']] }, starred, '-', { label: 'New', domain: [['Status', '=', 'RFQ']] }, { label: 'Sent', domain: [['Status', '=', 'RFQ Sent']] }, { label: 'To Approve', domain: [['Status', '=', 'To Approve']] }, { label: 'Cancelled', domain: [['Status', '=', 'Cancelled']] }, '-', LATE, '-', { label: 'Order Date', date: 'Order Deadline' }],
        groupBy: ['Vendor', 'Buyer', 'Order Deadline|Order Date', 'Status'],
      },
      empty: { title: "No request for quotation found. Let's create one!", help: 'Requests for quotation are documents that will be sent to your suppliers to request prices for different products you consider buying. Once an agreement has been found with the supplier, they will be confirmed and turned into purchase orders.' },
    },
    orders: { ...orders, title: 'Purchase Orders', empty: { title: "No purchase order found. Let's create one!", help: 'Once you ordered your products to your supplier, confirm your request for quotation and it will turn into a purchase order.' } },
    vendors: {
      ...contacts, title: 'Vendors', list: { columns: ['Display Name|Name', { f: 'Phone', optional: 'show' }, { f: 'Email', optional: 'show' }, { f: 'Buyer', optional: 'hide' }, '@activity', { f: 'City', optional: 'show' }, { f: 'Country', optional: 'show' }, { f: 'Purchase Order Count|Purchases', optional: 'show' }, { f: 'Vendor Bill Count|Bills', optional: 'show' }] },
      search: { ...contacts.search, filters: contacts.search.filters.map((f) => (f.label === 'Vendors' ? { label: 'Vendors', domain: [{ or: [['Purchase Order Count', '>', 0], ['Vendor Bill Count', '>', 0]] }] } : f)), default: ['Vendors'], groupBy: ['Buyer', 'Country', 'State', 'Industry'] },
    },
    toBill: { ...orders, title: 'Orders to Bill', domain: [...isPO, ['Billing Status', '=', 'Waiting Bills']], create: false, empty: { title: 'No order to bill found', help: 'Orders are listed here when received or ordered products still wait for the bill of the vendor.' } },
    toBillLines: {
      ...line, title: 'Lines to Bill', views: ['list', 'pivot'], domain: [['Display Type', '=', 'Product'], ['Order Status', '=', 'Purchase Order'], ['To Bill', '!=', 0]],
      list: { columns: ['Order Reference|Order', 'Vendor', 'Product', 'Quantity', { f: 'Received Qty|Received' }, { f: 'Billed Qty|Billed' }, 'To Bill', 'Unit', 'Unit Price'], sums: ['Quantity', 'Received Qty', 'Billed Qty', 'To Bill'] }, pivot: { rows: ['Vendor', 'Product'], cols: [], measures: ['To Bill'] },
      search: { fields: ['Product', 'Order Reference|Order'], filters: [{ label: 'To Refund', domain: [['To Bill', '<', 0]] }], groupBy: ['Vendor', 'Product', 'Order Reference|Order'] }, empty: { title: 'Every line is billed', help: 'A line comes back here when more is received or ordered than billed.' },
    },
    products: { ...products, title: 'Products', search: { ...products.search, default: ['Can be Purchased'] } },
    variants: { ...variants, title: 'Product Variants', domain: [['Purchase', '=', true]] },
    analysis: { ...line, title: 'Purchase Analysis', menu: 'Purchase' },
    onTime: {
      ...line, title: 'On-time Delivery', views: ['pivot', 'graph', 'list'], domain: [['Display Type', '=', 'Product'], ['Order Status', '=', 'Purchase Order'], ['Received Qty', '>', 0]], measures: [{ f: 'On-Time (%)|On-Time Delivery Rate', avg: true }, 'Quantity On Time|On-Time Quantity', 'Received Qty|Total Quantity'],
      graph: { type: 'bar', groupBy: ['Vendor'], measure: 'On-Time (%)', order: 'desc' }, pivot: { rows: ['Vendor', 'Product'], cols: [], measures: ['On-Time (%)', 'Quantity On Time', 'Received Qty'] },
      list: { columns: ['Order Reference|Order', 'Vendor', 'Product', { f: "Order's Expected Arrival|Expected Arrival", widget: 'date' }, 'Quantity', 'Received Qty|Received', 'Quantity On Time|On Time', { f: 'On-Time (%)|On-Time Rate', widget: 'percent' }], sums: ['Quantity', 'Received Qty', 'Quantity On Time'] }, search: { ...line.search, filters: [{ label: 'Confirmation Date', date: 'Confirmed On' }], default: [], groupBy: ['Vendor', 'Product', 'Category in Reports|Product Category', 'Confirmed On|Confirmation Date'] },
    },
    compare: {
      ...line, title: 'Compare Prices', views: ['list', 'pivot', 'graph'], domain: [['Order Status', 'in', OPEN], ['Product', 'set']], sort: ['Product', 'Price to Compare (MYR)'], measures: [{ f: 'Price to Compare (MYR)|Unit Price (MYR)', avg: true }, 'Quantity', 'Subtotal (MYR)|Untaxed Total'],
      list: { columns: ['Product', 'Vendor', 'Order Reference|Order', 'Quantity', 'Unit', 'Unit Price', { f: 'Discount (%)|Disc.%' }, 'Price to Compare (MYR)|Price (MYR)', { f: 'Order Status|Status', widget: 'badge' }] }, graph: { type: 'bar', groupBy: ['Product', 'Vendor'], measure: 'Price to Compare (MYR)', stacked: false }, pivot: { rows: ['Product', 'Vendor'], cols: [], measures: ['Price to Compare (MYR)', 'Quantity'] },
      search: { fields: ['Product', 'Order Reference|Order'], groupBy: ['Product', 'Vendor', 'Order Reference|Order'] }, empty: { title: 'No price to compare', help: 'Open requests for the same product stand here side by side, the cheapest first.' },
    },
    vendorPrices: {
      title: 'Vendor Pricelists', ws: 'Vendor Pricelists', sort: ['Product', 'Sequence'], currency: 'Currency code', open: 'window',
      list: { columns: ['Vendor', 'Product', { f: 'Product Variant', optional: 'hide' }, { f: 'Vendor Product Name', optional: 'hide' }, { f: 'Vendor Product Code', optional: 'hide' }, { f: 'Start Date', optional: 'show' }, { f: 'End Date', optional: 'show' }, { f: 'Quantity|Minimal Qty', optional: 'show' }, { f: 'Unit', optional: 'show' }, 'Unit Price', { f: 'Discount (%)|Disc.%', optional: 'show' }, { f: 'Delivery Lead Time|Lead Time', optional: 'show' }] },
      search: { fields: ['Vendor', 'Product'], filters: [{ label: 'Active', domain: [{ or: [['End Date', 'not set'], ['End Date', '>=', 'today']] }] }, { label: 'Expired', domain: [['End Date', '<', 'today']] }], groupBy: ['Product', 'Vendor'] },
      empty: { title: 'No vendor pricelist found', help: 'Register the prices requested by your vendors for each product, based on the quantity and the period.' },
    },
  },
};
