// Sales: quotations, orders, what is to invoice, products, analysis. Only configuration; names as they stand in the app.
import { contacts } from './shared/contacts.js';
import { products, variants } from './shared/products.js';

const STATUS = { Quotation: 'info', 'Quotation Sent': 'primary', 'Sales Order': 'success', Cancelled: 'muted' };
const INVOICED = { 'To Invoice': 'warning', 'Fully Invoiced': 'success', 'Upselling Opportunity': 'info', 'Nothing to Invoice': 'muted' };
const DELIVERY = { 'Not Delivered': 'warning', 'Partially Delivered': 'info', 'Fully Delivered': 'success', 'Nothing to Deliver': 'muted', Cancelled: 'muted' };
const date = 'Quotation/Order Date|Order Date';
const common = [{ f: 'Sales Teams', label: 'Sales Team', optional: 'hide' }, { f: 'Untaxed Amount', optional: 'hide' }, { f: 'Tax', label: 'Taxes', optional: 'hide' }];

const order = {
  ws: 'Orders', sort: '-Quotation/Order Date', currency: 'Currency symbol', defaults: { Create: 'Create Quotation' },
  views: ['list', 'kanban', 'calendar', 'pivot', 'graph'], measures: ['Total (MYR)', 'Untaxed Amount (MYR)', 'Hours Recorded'], badge: { Status: STATUS, 'Invoice Status': INVOICED, 'Delivery Status': DELIVERY },
  kanban: { title: 'Customer', amount: 'Total', amountRight: true, zero: true, lines: ['Number', { f: date, widget: 'date' }], badge: 'Status', activity: true, avatar: 'Salesperson', drag: false, sum: 'Total (MYR)', quickCreate: false },
  calendar: { start: 'Quotation/Order Date', title: 'Customer', color: 'Salesperson', lines: ['Number', 'Total', 'Salesperson', 'Status'] },
  graph: { type: 'bar', groupBy: ['Customer'], measure: 'Total (MYR)', order: 'desc' },
  pivot: { rows: ['Quotation/Order Date:month|Order Date'], cols: ['Salesperson'], measures: ['Total (MYR)', '#'] },
  form: {
    title: 'Number', stars: undefined,
    status: { field: 'Status', steps: ['Quotation', 'Quotation Sent', 'Sales Order'] },
    buttons: { primary: ['Create Invoice', 'Confirm', 'Send', 'Set to Quotation', 'Cancel'], more: ['Down Payment', 'Apply Discount', 'Add Shipping', 'Mark as Sent', 'Share for Signature', 'Send Pro-Forma Invoice', 'Schedule Activity', 'Launch Plan'] },
    ribbons: [{ label: 'Template', tone: 'info', when: [['Is Template', '=', true]] }],
    banners: [{ when: [['Credit Warning', 'set']], field: 'Credit Warning', text: '' }, { when: [['Sales Warning', 'set']], field: 'Sales Warning', text: '', tone: 'info' }],
    stats: [
      { label: 'Invoices', icon: 'file', relation: 'Invoices', to: 'invoicing.invoices' }, { label: 'Delivery', icon: 'truck', relation: 'Deliveries', to: 'inventory.transfers' }, { label: 'Manufacturing', icon: 'wrench', relation: 'Manufacturing Orders', to: 'manufacturing.orders' }, { label: 'Repairs', icon: 'wrench', relation: 'Repairs', to: 'repairs.orders' },
      { label: 'Tasks', icon: 'check', relation: 'Tasks', to: 'project.tasks' }, { label: 'Projects', icon: 'kanban', relation: 'Projects', to: 'project.projects' }, { label: 'Recorded', icon: 'clock', relation: 'Timesheets', field: 'Hours Recorded', to: 'project.timesheets' }, { label: 'Expenses', icon: 'receipt', relation: 'Expenses', to: 'expenses.expenses' }],
    groups: [
      ['Customer', 'Invoice Address', 'Delivery Address', { f: 'Quotation Template', if: [['Quotation Template', 'set']] }, { f: 'Opportunity', if: [['Opportunity', 'set']] }],
      [{ f: 'Expiration', if: [['Status', 'in', ['Quotation', 'Quotation Sent']]] }, { f: date, label: 'Quotation Date', if: [['Status', 'in', ['Quotation', 'Quotation Sent']]] }, { f: date, if: [['Status', 'in', ['Sales Order', 'Cancelled']]] }, 'Pricelist', 'Payment Terms', { f: 'Invoice Status', if: [['Status', '=', 'Sales Order']] }, { f: 'Delivery Status', if: [['Status', '=', 'Sales Order']] }],
    ],
    tabs: [
      { label: 'Order Lines', lines: 'Order Lines', sort: 'Sequence', section: { field: 'Display Type', section: 'Section', sub: 'Subsection', note: 'Note', text: 'Description' }, columns: ['Product', 'Description', 'Quantity', { f: 'Quantity Delivered', label: 'Delivered' }, { f: 'Quantity Invoiced', label: 'Invoiced' }, 'Unit', 'Unit Price', { f: 'Discount', label: 'Disc.%' }, 'Taxes', { f: 'Subtotal', label: 'Amount' }], totals: ['Untaxed Amount', { f: 'Tax', label: 'Taxes' }, 'Total'], html: 'Terms and conditions', blank: 'Terms and conditions...', empty: 'No product yet. Press Edit to add one.' },
      { label: 'Other Info', groups: [
        { title: 'Sales', fields: ['Salesperson', 'Sales Teams|Sales Team', 'Online Signature', 'Prepayment Percentage|Prepayment %', 'Customer Reference', 'Tags', { f: 'Project', if: [['Project', 'set']] }] },
        { title: 'Invoicing', fields: ['Fiscal Position', 'Journal', 'Payment Method', 'Company'] },
        { title: 'Shipping', fields: ['Warehouse', 'Incoterm', 'Incoterm Location', 'Shipping Policy', 'Delivery Method', 'Delivery Date', 'Expected Delivery'] },
        { title: 'Tracking', fields: ['Source Document', 'Opportunity', 'Campaign', 'Medium', 'Source'] }] },
      { label: 'Customer Signature', if: [['Signed By', 'set']], groups: [['Signed By', 'Signed On'], ['Signature']] }],
  },
};
const mine = (label) => ({ label, domain: [['Salesperson', '=', 'me']] }); const groupBy = ['Salesperson', 'Customer', 'Quotation/Order Date|Order Date', 'Sales Teams|Sales Team', 'Status']; const fields = ['Number|Order', 'Customer', 'Salesperson', 'Sales Teams|Sales Team', 'Customer Reference', 'Opportunity', 'Campaign'];
const real = [['Is Template', '=', false]]; const sold = [...real, ['Status', '=', 'Sales Order']];
const orders = {
  ...order, domain: sold, list: { columns: ['Number', date, { f: 'Delivery Date', optional: 'hide' }, 'Customer', { f: 'Salesperson', optional: 'show' }, '@activity', ...common, 'Total', { f: 'Tags', optional: 'hide' }, { f: 'Delivery Status', optional: 'hide' }, 'Invoice Status'], sums: ['Untaxed Amount', 'Tax', 'Total'] }, kanban: { ...order.kanban, badge: 'Invoice Status' },
  search: { fields, filters: [mine('My Orders'), '-', { label: 'To Invoice', domain: [['Invoice Status', '=', 'To Invoice']] }, { label: 'To Upsell', domain: [['Invoice Status', '=', 'Upselling Opportunity']] }, '-', { label: 'To Deliver', domain: [['Delivery Status', 'in', ['Not Delivered', 'Partially Delivered']]] }, '-', { label: 'Order Date', date: 'Quotation/Order Date' }], groupBy: [...groupBy.slice(0, 4), 'Invoice Status', 'Delivery Status'] },
};
// Reporting reads the lines of the orders
const line = {
  ws: 'Order Lines', views: ['graph', 'pivot', 'list'], domain: [['Display Type', '=', 'Product']], sort: '-Order Date', create: false, open: 'Orders', measures: ['Quantity', { f: 'Quantity Delivered', label: 'Qty Delivered' }, { f: 'Quantity Invoiced', label: 'Qty Invoiced' }, { f: 'Subtotal (MYR)', label: 'Untaxed Total' }],
  list: { columns: ['Order Date', 'Orders|Order', 'Product', 'Customer', 'Salesperson', 'Quantity', { f: 'Subtotal (MYR)', label: 'Untaxed Total' }, { f: 'Order Status', widget: 'badge', optional: 'show' }], sums: ['Quantity', 'Subtotal (MYR)'], badge: { 'Order Status': STATUS } },
  search: { fields: ['Product', 'Orders|Order'], filters: [{ label: 'Quotations', domain: [['Order Status', 'in', ['Quotation', 'Quotation Sent']]] }, { label: 'Sales Orders', domain: [['Order Status', '=', 'Sales Order']] }, '-', { label: 'Order Date', date: 'Order Date' }], groupBy: ['Salesperson', 'Customer', 'Product', 'Category in Reports|Product Category', 'Order Status', 'Order Date'], default: ['Sales Orders'] },
  graph: { type: 'line', groupBy: ['Order Date:month'], measure: 'Subtotal (MYR)' }, pivot: { rows: ['Order Date:month'], cols: ['Salesperson'], measures: ['Subtotal (MYR)'] },
};

export default {
  key: 'sales', name: 'Sales', color: '#E46F43', home: 'quotations',
  menus: [
    { label: 'Orders', items: ['quotations', 'orders', 'teams', 'customers'] },
    { label: 'To Invoice', items: ['toInvoice', 'toUpsell'] },
    { label: 'Products', items: ['products', 'variants', 'pricelists'] },
    { label: 'Reporting', items: ['analysis', 'bySalesperson', 'byProduct', 'byCustomer'] },
    { label: 'Configuration', items: ['common.salesTeams', { label: 'Sales Orders', items: ['templates', 'common.tags'] }, { label: 'Products', items: ['common.attributes', 'common.combos', 'common.productCategories', 'common.productTags', 'common.units'] }, { label: 'Activities', items: ['common.activityTypes', 'common.activityPlans'] }, { label: 'Import', items: ['common.importCheck'] }] },
  ],
  actions: {
    quotations: {
      ...order, title: 'Quotations', domain: [...real, ['Status', '!=', 'Sales Order']],
      list: { columns: ['Number', 'Quotation/Order Date|Creation Date', 'Customer', { f: 'Salesperson', optional: 'show' }, '@activity', { f: 'Expiration', optional: 'hide' }, ...common, 'Total', { f: 'Tags', optional: 'hide' }, 'Status'], sums: ['Untaxed Amount', 'Tax', 'Total'], tones: [{ when: [['Status', '=', 'Cancelled']], tone: 'muted' }] },
      search: { fields, filters: [mine('My Quotations'), '-', { label: 'Quotations', domain: [['Status', 'in', ['Quotation', 'Quotation Sent']]] }, { label: 'Cancelled', domain: [['Status', '=', 'Cancelled']] }, '-', { label: 'Expired', domain: [['Status', 'in', ['Quotation', 'Quotation Sent']], ['Expiration', '<', 'today']] }, '-', { label: 'Create Date', date: 'Creation Time' }], groupBy, default: ['My Quotations'] },
      empty: { title: 'Create a new quotation, the first step of a new sale!', help: 'Once the quotation is confirmed, it becomes a sales order. You can then make the invoice and collect the payment.' },
    },
    orders: { ...orders, title: 'Sales Orders', menu: 'Orders', empty: { title: 'Create a new quotation, the first step of a new sale!', help: 'Once the quotation is confirmed by the customer, it becomes a sales order.' } },
    toInvoice: { ...orders, title: 'Orders to Invoice', domain: [...sold, ['Invoice Status', '=', 'To Invoice']], create: false, empty: { title: 'No orders to invoice found', help: 'You can select all orders and invoice them in batch, or check every order and invoice them one by one.' } },
    toUpsell: { ...orders, title: 'Orders to Upsell', domain: [...sold, ['Invoice Status', '=', 'Upselling Opportunity']], create: false, empty: { title: 'No orders to upsell found.', help: 'An order is to upsell when more was delivered than ordered, and ordered quantities are what you invoice.' } },
    teams: {
      title: 'Sales Teams', ws: 'Sales Teams', views: ['cards', 'list'], sort: 'Sales Team', active: 'Active', list: { columns: ['Sales Team', 'Team Leader', 'Members', 'Invoicing Target'] },
      cards: {
        title: 'Sales Team', avatar: 'Team Leader', button: { label: 'Quotations', ws: 'Orders', by: 'Sales Teams', to: 'sales.quotations', domain: [...real, ['Status', 'in', ['Quotation', 'Quotation Sent']]] },
        counts: [
          { label: 'Quotations', main: true, ws: 'Orders', by: 'Sales Teams', domain: [...real, ['Status', 'in', ['Quotation', 'Quotation Sent']]], sum: 'Total (MYR)', to: 'sales.quotations' },
          { label: 'Sales Orders', ws: 'Orders', by: 'Sales Teams', domain: sold, sum: 'Total (MYR)', to: 'sales.orders' },
          { label: 'Orders to Invoice', ws: 'Orders', by: 'Sales Teams', domain: [...sold, ['Invoice Status', '=', 'To Invoice']], sum: 'Total (MYR)', to: 'sales.toInvoice' },
          { label: 'Open Opportunities', ws: 'Leads', by: 'Sales Team', domain: [['Status', '=', 'Open'], ['Active', '=', true]], sum: 'Expected Revenue', to: 'crm.pipeline' }],
        chart: { label: 'Sales per month', ws: 'Orders', by: 'Sales Teams', date: 'Quotation/Order Date', interval: 'month', measure: 'Total (MYR)', domain: sold },
      },
      search: { fields: ['Sales Team', 'Team Leader'] },
    },
    customers: { ...contacts, title: 'Customers' },
    products: { ...products, title: 'Products', domain: [['Sales', '=', true]] },
    variants: { ...variants, title: 'Product Variants', domain: [['Sales', '=', true]] },
    pricelists: { title: 'Pricelists', ws: 'Pricelists', sort: 'Sequence', active: 'Active', list: { columns: ['Pricelist Name', 'Currency', { f: 'Status', optional: 'hide' }] }, form: { groups: [['Currency'], ['Status', { f: 'Reason', if: [['Reason', 'set']] }]], buttons: { more: ['Archive', 'Unarchive'] }, tabs: [{ label: 'Price Rules', lines: 'Rules', columns: ['Applied On', 'Apply', 'Fixed Price', 'Discount', 'Based on', 'Min. Quantity', 'Start Date', 'End Date'], parentCurrency: false }] } },
    templates: { ...order, title: 'Quotation Templates', domain: [['Is Template', '=', true]], views: ['list'], defaults: { Create: 'Create Template' }, list: { columns: ['Template Name', 'Quotation Duration', 'Pricelist', 'Total'] }, search: { fields: ['Template Name'] }, form: { ...order.form, title: 'Template Name' }, empty: 'No quotation template yet' },
    analysis: { ...line, title: 'Sales Analysis', menu: 'Sales' },
    bySalesperson: { ...line, title: 'Sales Analysis by Salespersons', menu: 'Salespersons', graph: { type: 'bar', groupBy: ['Salesperson'], measure: 'Subtotal (MYR)', order: 'desc' }, pivot: { rows: ['Salesperson'], cols: ['Order Date:month'], measures: ['Subtotal (MYR)'] } },
    byProduct: { ...line, title: 'Sales Analysis by Products', menu: 'Products', graph: { type: 'pie', groupBy: ['Product'], measure: 'Quantity', order: 'desc' }, pivot: { rows: ['Category in Reports|Product Category', 'Product'], cols: [], measures: ['Quantity', 'Subtotal (MYR)'] } },
    byCustomer: { ...line, title: 'Sales Analysis by Customers', menu: 'Customers', graph: { type: 'bar', groupBy: ['Customer'], measure: 'Subtotal (MYR)', order: 'desc' }, pivot: { rows: ['Customer'], cols: ['Order Date:month'], measures: ['Subtotal (MYR)'] } },
  },
};
