// Actions more than one module uses. A menu names them 'common.activityTypes'. This module has no tile of its own.
import { contacts } from './shared/contacts.js';
import { products, variants } from './shared/products.js';

const LINKS = ['Lead', 'Order', 'Invoice', 'Contact', 'Purchase Order', 'Task', 'Employee', 'Applicant', 'Maintenance Request'];
export const activities = {
  title: 'My Activities', ws: 'Activities', views: ['list', 'kanban', 'calendar', 'graph', 'pivot'], domain: [['Status', '=', 'Scheduled'], ['Assigned To ', '=', 'me']], sort: 'Due Date', open: LINKS, create: false,
  list: { columns: [{ f: 'Due Date', widget: 'remaining' }, 'Activity Types|Activity', 'Summary', 'Document', { f: 'About', optional: 'hide', widget: 'text' }, { f: 'Assigned To ', optional: 'hide' }], buttons: ['Mark Done', 'Reschedule', 'Cancel'], tones: [] },
  kanban: { groupBy: 'Activity Types', drag: false, title: 'Summary', lines: ['Document', { f: 'Due Date', widget: 'remaining', icon: 'clock' }], avatar: 'Assigned To ', quickCreate: false },
  calendar: { start: 'Due Date', title: 'Summary', color: 'Activity Types', lines: ['Document', 'Activity Types', 'Assigned To ', 'Notes'] },
  graph: { type: 'bar', groupBy: ['Activity Types'], measure: '#' }, pivot: { rows: ['Activity Types'], cols: ['Due Date:month'], measures: ['#'] }, measures: [],
  search: {
    fields: ['Summary', 'Activity Types'],
    filters: [{ label: 'Late', domain: [['Due Date', '<', 'today']] }, { label: 'Today', domain: [['Due Date', '=', 'today']] }, { label: 'Future', domain: [['Due Date', '>', 'today']] }],
    groupBy: ['Activity Types', 'About', 'Due Date:month', 'Assigned To |Assigned To'],
  },
  empty: { title: 'No activity is waiting for you', help: 'Plan one from the clock on a card, or from the Activity button of a record.' },
};
export default {
  key: 'common', name: 'Shared', hidden: true, home: 'activities', menus: [],
  actions: {
    activities,
    importCheck: { dash: 'importCheck', title: 'Check an Import File' },
    contacts: { ...contacts, title: 'Contacts' },
    products: { ...products, title: 'Products' },
    variants: { ...variants, title: 'Product Variants' },
    activityTypes: {
      title: 'Activity Types', ws: 'Activity Types', sort: 'Sequence', active: 'Active', list: { columns: ['Name', 'Default Summary', { f: 'Schedule', label: 'Planned in' }, 'Delay Unit', 'Action', 'Model', { f: 'Default User', optional: 'show' }] },
      form: { chatter: false, groups: [{ title: 'Activity Settings', fields: ['Action', 'Default User', 'Default Summary', 'Create Calendar Event', 'Model'] }, { title: 'Next Activity', fields: ['Chaining Type', 'Next Activity', 'Schedule', 'Delay Unit', 'Delay Type'] }], tabs: [{ label: 'Default Note', html: 'Default Note' }] },
    },
    activityPlans: {
      title: 'Activity Plans', ws: 'Activity Plans', sort: 'Plan Name', list: { columns: ['Plan Name', 'Model', 'Activities To Create'] },
      form: { chatter: false, groups: [['Model'], []], tabs: [{ label: 'Activities To Create', lines: 'Activities To Create', columns: ['Activity Type', 'Summary', 'Assignment', 'Assigned To', 'Interval', 'Unit', 'Trigger'], sort: 'Sequence' }] },
    },
    tags: { title: 'Tags', ws: 'CRM Tags', sort: 'Tag Name', list: { columns: ['Tag Name', 'Color'] }, open: 'window' },
    campaigns: { title: 'Campaigns', ws: 'Campaigns', sort: 'Campaign Name', active: 'Active', list: { columns: ['Campaign Name', 'Campaign Identifier', 'Responsible'] }, open: 'window' },
    mediums: { title: 'Mediums', ws: 'Mediums', sort: 'Medium Name', active: 'Active', list: { columns: ['Medium Name'] }, open: 'window' },
    sources: { title: 'Sources', ws: 'Sources', sort: 'Source Name', list: { columns: ['Source Name'] }, open: 'window' },
    salesTeams: {
      title: 'Sales Teams', ws: 'Sales Teams', sort: 'Sales Team', active: 'Active', list: { columns: ['Sales Team', 'Email Alias', 'Team Leader', 'Members', 'Invoicing Target'] },
      form: { groups: [{ title: 'Team Details', fields: ['Team Leader', 'Email Alias', 'Accept Emails From', 'Invoicing Target'] }, { title: 'Members', fields: ['Members'] }], buttons: { more: ['Archive', 'Unarchive'] } },
    },
    productCategories: {
      title: 'Product Categories', ws: 'Product Categories', sort: 'Complete Name', list: { columns: ['Complete Name|Product Category', '# Products', 'Costing Method', { f: 'Inventory Valuation', optional: 'show' }] },
      form: { title: 'Name', chatter: false, groups: [{ title: 'Category', fields: ['Parent Category', '# Products'] }, { title: 'Inventory Valuation', fields: ['Costing Method', 'Inventory Valuation', 'Stock Valuation Account'] }, { title: 'Logistics', fields: ['Routes', 'Force Removal Strategy', 'Reserve Packagings'] }, { title: 'Account Properties', fields: ['Income Account', 'Expense Account'] }] },
    },
    attributes: {
      title: 'Attributes', ws: 'Attributes', sort: 'Sequence', list: { columns: ['Attribute', 'Display Type', 'Variant Creation', '# Products'] },
      form: { chatter: false, groups: [['Display Type', 'Variant Creation'], ['# Products']], tabs: [{ label: 'Attribute Values', list: 'Attribute Values', count: false }] },
    },
    productTags: { title: 'Product Tags', ws: 'Product Tags', sort: 'Sequence', active: 'Active', list: { columns: ['Name', 'Color'] }, open: 'window' },
    units: { title: 'Units & Packagings', ws: 'Units & Packagings', sort: 'Unit Name', list: { columns: ['Unit Name', 'Contains', 'Reference Unit', { f: 'UN/ECE Code', optional: 'hide' }] }, open: 'window' },
    combos: { title: 'Combo Choices', ws: 'Product Combos', sort: 'Sequence', list: { columns: ['Combo Choice Name', 'Number of Products', { f: 'Combo Price', widget: 'money' }] }, form: { chatter: false, groups: [['Free Quantity', 'Maximum Quantity'], [{ f: 'Combo Price', widget: 'money' }, 'Is Upsell']], tabs: [{ label: 'Products', list: 'Combo Items', count: false }] } },
    paymentTerms: { title: 'Payment Terms', ws: 'Payment Terms', sort: 'Sequence', list: { columns: ['Payment Terms', 'Early Discount', 'Example'] }, form: { groups: [['Early Discount', { f: 'Discount %', if: [['Early Discount', '=', true]] }, { f: 'Discount Days', if: [['Early Discount', '=', true]] }], ['Show installment dates', 'Example']], tabs: [{ label: 'Due Terms', lines: 'Due Terms' }, { label: 'Description on the Invoice', html: 'Description on the Invoice' }] } },
  },
};
