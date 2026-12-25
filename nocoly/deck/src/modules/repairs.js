// Repairs: orders by status with their parts and services, the quotation and the invoice they lead to, reporting. Only configuration; names as they stand in the app.
import { products, variants } from './shared/products.js';

const STATUS = { New: 'muted', Confirmed: 'info', 'Under Repair': 'warning', Repaired: 'success', Cancelled: 'danger' }; const undone = [['Status', 'in', ['New', 'Confirmed', 'Under Repair']]]; const F = (label, domain) => ({ label, domain: domain || [['Status', '=', label]] });
const MOVE = { Draft: 'muted', 'Waiting Another Operation': 'warning', Waiting: 'warning', 'Partially Available': 'warning', Ready: 'info', Done: 'success', Cancelled: 'danger' };
const order = {
  ws: 'Repair Orders', sort: ['-Scheduled Date', '-Repair Reference'], badge: { Status: STATUS }, measures: ['Product Quantity'],
  list: { columns: [{ f: 'Repair Reference', width: 130 }, { f: 'Scheduled Date', widget: 'date', optional: 'show', width: 128 }, { f: 'Product to Repair', optional: 'show' }, { f: 'Repair Description', optional: 'show' }, { f: 'Product Quantity|Quantity', optional: 'hide' }, { f: 'Unit', optional: 'hide' }, { f: 'Responsible', optional: 'hide' }, { f: 'Customer', optional: 'show' }, { f: 'Under Warranty', optional: 'hide' }, { f: 'Tags', optional: 'hide' }, { f: 'Sales Order|Sale Order', optional: 'show' }, { f: 'Location', optional: 'hide' }, { f: 'Creation Time|Created on', optional: 'hide' }, { f: 'Status', optional: 'show' }], tones: [{ when: [['Status', '=', 'New']], tone: 'info' }, { when: [['Status', '=', 'Cancelled']], tone: 'muted' }] },
  kanban: { groupBy: 'Status', title: 'Repair Reference', stars: 'Priority', lines: ['Product to Repair', { f: 'Customer', icon: 'user' }, { f: 'Repair Description' }, { f: 'Scheduled Date', widget: 'remaining', icon: 'clock', if: undone }], tags: 'Tags', avatar: 'Responsible', drag: false, quickCreate: false },
  graph: { type: 'bar', groupBy: ['Creation Time:month|Created on', 'Product to Repair|Product'], measure: '#' }, pivot: { rows: ['Product to Repair|Product'], cols: ['Creation Time:month|Created on'], measures: ['#'] },
  search: {
    fields: ['Repair Reference|Repair Order', 'Product to Repair|Product', 'Customer', 'Sales Order|Sale Order', 'Parts|Part', 'Repair Description'],
    filters: [F('New'), F('Confirmed'), F('Under Repair'), F('Repaired'), F('Cancelled'), '-', F('Late', [['Status', 'in', ['Confirmed', 'Under Repair']], ['Scheduled Date', '<', 'today']]), F('Starred', [['Priority', '=', 'Urgent']]), F('Under Warranty', [['Under Warranty', '=', true]]), '-', F('My Repairs', [['Responsible', '=', 'me']]), '-', { label: 'Creation Date', date: 'Creation Time' }, { label: 'Scheduled Date', date: 'Scheduled Date' }],
    groupBy: ['Customer', 'Product to Repair|Product', 'Status', 'Responsible', 'Scheduled Date', 'Creation Time|Created on'],
  },
  form: {
    title: 'Repair Reference', stars: 'Priority', status: { field: 'Status', steps: ['New', 'Confirmed', 'Under Repair', 'Repaired'] }, buttons: { primary: ['Confirm Repair', 'Start Repair', 'End Repair', 'Create Quotation', 'Create Invoice'] },
    ribbons: [{ label: 'Warranty', tone: 'info', when: [['Under Warranty', '=', true]] }],
    stats: [{ label: 'Sale Order', icon: 'dollar', relation: 'Sales Order', to: 'sales.orders' }, { label: 'Invoices', icon: 'file', relation: 'Invoices', to: 'invoicing.invoices' }, { label: 'Parts', icon: 'truck', relation: 'Parts Transfer', to: 'inventory.transfers' }, { label: 'Removed Parts', icon: 'truck', relation: 'Removed Parts Transfer', to: 'inventory.transfers' }, { label: 'Recycled Parts', icon: 'refresh', relation: 'Recycled Parts Transfer', to: 'inventory.transfers' }],
    groups: [['Customer', 'Product to Repair', 'Product Quantity', 'Unit', { f: 'Repair Description', if: [['Repair Description', 'set']] }, 'Under Warranty'], ['Scheduled Date', 'Responsible', { f: 'Tags', if: [['Tags', 'set']] }, { f: 'Sales Order|Sale Order', if: [['Sales Order', 'set']] }]],
    tabs: [
      { label: 'Parts', lines: 'Parts', columns: [{ f: 'Type', widget: 'text' }, 'Product', 'Demand', 'Unit', { f: 'Stock Move Status|Status', badge: MOVE }], empty: 'No part yet. Press Edit to add what is added, removed or recycled.' }, { label: 'Services', lines: 'Services', sort: 'Sequence', columns: ['Service', 'Description', 'Quantity', 'Unit'], empty: 'No service yet, such as the working hours.' },
      { label: 'Repair Notes', html: 'Internal Notes', blank: 'Add internal notes.' }, { label: 'Miscellaneous', groups: [['Operation Type', 'Location'], ['Creation Time|Created on']] }],
  },
  empty: { title: "No repair order found. Let's create one!", help: 'In a repair order, you can detail the components you remove, add or replace and record the time you spent on the different operations.' },
};

export default {
  key: 'repairs', name: 'Repairs', color: '#8A6D3B', home: 'orders',
  menus: [{ label: 'Orders', action: 'orders' }, { label: 'Reporting', items: ['analysis'] }, { label: 'Configuration', items: ['products', 'variants', 'tags'] }],
  actions: {
    orders: { ...order, title: 'Repair Orders', menu: 'Orders', views: ['list', 'kanban', 'graph', 'pivot'] },
    analysis: { ...order, title: 'Repair Orders Analysis', menu: 'Repairs', views: ['graph', 'pivot', 'list', 'kanban'], create: false },
    products: { ...products, title: 'Products', search: { ...products.search, default: ['Goods'] } }, variants: { ...variants, title: 'Product Variants', search: { ...variants.search, default: ['Goods'] } },
    tags: { title: 'Tags', menu: 'Repair Orders Tags', ws: 'Repair Tags', sort: 'Tag Name', list: { columns: ['Tag Name'] }, open: 'window', empty: { title: 'Create a new tag', help: 'Tags help to sort the repair orders.' } },
  },
};
