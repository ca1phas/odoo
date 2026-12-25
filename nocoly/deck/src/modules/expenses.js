// Expenses: mine with Odoo's strip above them, what is to approve, to post, to pay, all of them, analysis, categories.
// Only configuration; names as they stand in the app. The strip is dash/expenses.js.
import { products } from './shared/products.js';

const STATUS = { Draft: 'info', Submitted: 'warning', Approved: 'success', Posted: 'success', 'In Payment': 'success', Paid: 'success', Refused: 'danger' };
const own = [['Paid By', '=', 'Employee (to reimburse)']]; const mine = [['Whose expense it is (Service)', '=', 'me']]; const company = [['Paid By', '=', 'Company']];
const F = (label, domain) => ({ label, domain }); const is = (...l) => [['Status', 'in', l]];
const filters = [
  F('My Expenses', mine), F('My Team', [['Manager', '=', 'me']]), '-', F('Paid by Company', company), F('Paid by Employee', own), '-',
  F('To Submit', is('Draft')), F('Waiting Approval', is('Submitted')), F('To Post', is('Approved')), F('Waiting Reimbursement', [...is('Approved', 'Posted'), ...own]), F('Paid', is('In Payment', 'Paid')), F('Refused', is('Refused')), '-', { label: 'Expense Date', date: 'Expense Date' }];
const expense = {
  ws: 'Expenses', views: ['list', 'kanban', 'graph', 'pivot'], sort: ['-Expense Date', '-Creation Time'], badge: { Status: STATUS }, measures: ['Total', 'Untaxed Amount', 'Tax', 'To Reimburse', 'Quantity'],
  list: {
    columns: ['Employee', 'Description', { f: 'Expense Date', optional: 'show', width: 138 }, { f: 'Category', optional: 'show' }, { f: 'Paid By', optional: 'show', widget: 'text', width: 198 }, { f: 'Analytic Distribution', optional: 'hide' }, { f: 'Account', optional: 'hide' }, { f: 'Manager', optional: 'hide' }, { f: 'Unit Price', optional: 'hide' }, { f: 'Quantity', optional: 'hide' }, { f: 'Untaxed Amount', optional: 'hide' }, { f: 'Tax', optional: 'hide' }, { f: 'Attachments|Receipt', optional: 'show', width: 96 }, 'Total', { f: 'Status', optional: 'show', width: 124 }],
    sums: ['Untaxed Amount', 'Tax', 'Total'], tones: [{ when: is('Refused'), tone: 'muted' }],
  },
  kanban: { title: 'Description', amount: 'Total', amountRight: true, zero: true, lines: ['Employee', 'Category', { f: 'Expense Date', icon: 'calendar' }], badge: 'Status', drag: false, quickCreate: false, sum: 'Total' },
  graph: { type: 'bar', groupBy: ['Employee'], measure: 'Total', order: 'desc' }, pivot: { rows: ['Employee'], cols: ['Expense Date:month'], measures: ['Total'] },
  search: { fields: ['Description|Expense', 'Employee', 'Category', 'Manager'], filters, groupBy: ['Employee', 'Category', 'Status', 'Expense Date', 'Paid By', 'Manager'] },
  form: {
    title: 'Description', status: { field: 'Status', steps: ['Draft', 'Submitted', 'Approved', 'Posted', 'Paid'] },
    buttons: { primary: ['Submit', 'Approve', 'Post Journal Entries', 'Refuse', 'Reset'], more: ['Split', 'Cap Reimbursement to Policy'], hide: ['Delete Expense'] },
    banners: [
      { when: [['Refuse Reason', 'set'], ...is('Refused')], field: 'Refuse Reason', text: '', tone: 'danger' }, { when: [['Job Position Limit', '>', 0], ['Over the Limit', '>', 0]], field: 'Over the Limit', text: 'Above the limit of this category by' },
      { when: [['Possible Duplicates', 'set'], ['Status', 'in', ['Draft', 'Submitted', 'Approved']]], field: 'Possible Duplicates', text: 'This may be a duplicate of:' }, { when: [['Message', 'set'], ['Status', '!=', 'Refused']], field: 'Message', text: '' }],
    stats: [{ label: 'Journal Entry', icon: 'book', relation: 'Journal Entry', to: 'invoicing.entries' }, { label: 'Payment', icon: 'dollar', relation: 'Payment', to: 'invoicing.payments' }, { label: 'Sales Order', icon: 'dollar', relation: 'Reinvoice to', to: 'sales.orders' }, { label: 'Split', icon: 'layers', relation: 'Split Into', to: 'expenses.expenses' }],
    groups: [
      ['Category', 'Quantity', 'Unit Price', 'Total', { f: 'Included taxes' }, 'Tax', 'Untaxed Amount', 'Employee', 'Paid By', { f: 'To Reimburse', widget: 'money', if: [...own, ...is('Approved', 'Posted', 'In Payment')] }],
      ['Expense Date', 'Manager', { f: 'Approval Date', if: [['Approval Date', 'set']] }, { f: 'Vendor', if: company }, { f: 'Payment Method', if: company }, 'Account', 'Analytic Distribution', { f: 'Reinvoice to', label: 'Customer to Reinvoice', if: [['Reinvoice to', 'set']] }, { f: 'A bill is sent separately', if: [['A bill is sent separately', '=', true]] }, { f: 'Split From', if: [['Split From', 'set']] }, 'Attachments|Receipt']],
    tabs: [{ label: 'Internal Notes', text: 'Internal Notes', blank: 'Notes...' }],
  },
  empty: { title: 'Upload an expense receipt', help: 'Press New, attach the receipt, choose the category and submit it to your manager.' },
};
const queue = (title, menu, domain, extra) => ({ ...expense, title, menu, domain, create: false, search: { ...expense.search, filters: filters.filter((f) => !['To Submit', 'Waiting Approval', 'To Post', 'Waiting Reimbursement', 'Paid', 'Refused'].includes(f.label)).filter((f, i, l) => f !== '-' || l[i - 1] !== '-') }, ...extra });

export default {
  key: 'expenses', name: 'Expenses', color: '#2C8397', home: 'myExpenses',
  menus: [
    { label: 'My Expenses', items: ['myExpenses', 'toProcess'] },
    { label: 'Expenses', items: ['toApprove', 'toPost', 'toPay', 'expenses'] },
    { label: 'Reporting', items: ['analysis', 'byCategory'] },
    { label: 'Configuration', items: ['categories', 'limits', { label: 'Activities', items: ['common.activityTypes'] }] },
  ],
  actions: {
    myExpenses: { dash: 'myExpenses', title: 'My Expenses' },
    mineList: { ...expense, title: 'My Expenses', search: { ...expense.search, default: ['My Expenses'] }, list: { ...expense.list, columns: expense.list.columns.map((c) => (c === 'Employee' ? { f: 'Employee', optional: 'show' } : c)) } },
    toProcess: { ...expense, title: 'Expenses to Process', domain: is('Submitted', 'Approved', 'Posted'), create: false, search: { ...expense.search, default: ['Waiting Approval'] }, empty: { title: 'Nothing to process', help: 'Expenses that were submitted stand here until they are approved, posted and paid.' } },
    toApprove: queue('Expenses to Approve', 'To Approve', is('Submitted'), { list: { ...expense.list, buttons: ['Approve', 'Refuse'] }, empty: { title: 'No expense to approve', help: 'Submitted expenses wait here for their manager.' } }),
    toPost: queue('Expenses to Post', 'To Post', is('Approved'), { list: { ...expense.list, buttons: ['Post Journal Entries'] }, empty: { title: 'No expense to post', help: 'Approved expenses wait here for their journal entry.' } }),
    toPay: queue('Expenses to Pay', 'To Pay', [...is('Posted'), ...own], { list: { ...expense.list, columns: expense.list.columns.filter((c) => (c.f || '') !== 'Paid By').flatMap((c) => (c === 'Total' ? ['Total', { f: 'To Reimburse', widget: 'money' }] : [c])), sums: ['Total', 'To Reimburse'] }, empty: { title: 'No expense to pay', help: 'Posted expenses that were paid by an employee wait here for the reimbursement.' } }),
    expenses: { ...expense, title: 'All Expenses', empty: { title: 'Create a new expense', help: 'Once you have created your expense, submit it to your manager who will validate it.' } },
    employeeExpenses: { ...expense, title: 'Employee Expenses', search: { ...expense.search, default: ['To Post', 'Waiting Reimbursement'] } },
    analysis: { ...expense, title: 'Expenses Analysis', views: ['graph', 'pivot', 'list'], create: false, domain: [['Status', '!=', 'Refused']], graph: { type: 'bar', groupBy: ['Expense Date:month', 'Employee'], measure: 'Total' }, empty: { title: 'No data yet!', help: 'Create new expenses to get statistics.' } },
    byCategory: { ...expense, title: 'Expenses by Category', menu: 'By Category', views: ['graph', 'pivot', 'list'], create: false, domain: [['Status', '!=', 'Refused']], graph: { type: 'pie', groupBy: ['Category'], measure: 'Total', order: 'desc' }, pivot: { rows: ['Category', 'Employee'], cols: ['Expense Date:month'], measures: ['Total', '#'] } },
    categories: {
      ...products, title: 'Expense Categories', views: ['list', 'kanban'], domain: [['Expenses', '=', true]], defaults: { Expenses: true }, list: { columns: ['Name', { f: 'Internal Reference', optional: 'show' }, { f: 'Cost', optional: 'show' }, { f: 'Unit', optional: 'show' }, { f: 'Purchase Taxes', optional: 'show' }, { f: 'Re-Invoice Costs', optional: 'show', widget: 'text' }, { f: 'Expense Account', optional: 'show' }] },
      search: { fields: ['Name', 'Internal Reference'], groupBy: ['Expense Account', 'Re-Invoice Costs', 'Product Type'] },
      form: { title: 'Name', image: 'Image', buttons: { more: ['Archive', 'Unarchive'] }, ribbons: [{ label: 'Archived', tone: 'danger', when: [['Active', '=', false]] }], groups: [{ title: 'General Information', fields: ['Cost', 'Unit', 'Internal Reference', 'Category'] }, { title: 'Accounting', fields: ['Expense Account', 'Purchase Taxes', 'Sales Taxes'] }, { title: 'Invoicing', fields: ['Invoicing Policy', 'Re-Invoice Costs'] }], tabs: [{ label: 'Limits', list: 'Expense Limits', columns: [{ f: 'Limit', widget: 'money' }, 'Job Positions'], empty: 'No limit for this category.' }, { label: 'Notes', html: 'Internal Notes', blank: 'This note will be shown to users when they select this expense product.' }] },
      empty: { title: 'No expense categories found. Let\'s create one!', help: 'Expense categories can be reinvoiced to your customers.' },
    },
    limits: { title: 'Expense Limits', ws: 'Expense Limits', sort: ['Category', 'Sequence'], open: 'window', list: { columns: ['Category', { f: 'Job Positions' }, { f: 'Limit', widget: 'money' }] }, search: { fields: ['Category'], groupBy: ['Category'] }, empty: { title: 'No limit yet', help: 'Set the most an expense of a category may cost, for everybody or for some job positions.' } },
  },
};
