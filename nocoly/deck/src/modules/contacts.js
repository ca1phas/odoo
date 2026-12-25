// Contacts: customers, vendors and their people, with addresses and bank accounts. Only configuration; names as they stand in the app.
import { contactForm, contacts } from './shared/contacts.js';

// a company's numbers count its people too: each opens the same records as the app counts
const its = (f, key) => ({ or: [[f, '=', '$id'], [key, '=', '$id']] }); const kinds = (...l) => ['Type', 'in', l];
const stats = [
  { label: 'Opportunities', icon: 'star', relation: 'Its opportunities', count: 'Opportunity Count', to: 'crm.pipeline', where: [its('Contact', "Contact's company key")], always: true },
  { label: 'Sales', icon: 'dollar', relation: 'Its orders', count: 'Sales Order Count', to: 'sales.orders', where: [['Is Template', '=', false], its('Customer', "Customer's company key")], always: true },
  { label: 'Purchases', icon: 'cart', relation: 'Its purchase orders', count: 'Purchase Order Count', to: 'purchase.orders', where: [its('Vendor', "Vendor's company key")] },
  { label: 'Invoiced', icon: 'file', relation: 'Its invoices', field: 'Total Invoiced', to: 'invoicing.invoices', where: [kinds('Customer Invoice', 'Customer Credit Note'), its('Customer / Vendor', "Customer's company key")], always: true },
  { label: 'Vendor Bills', icon: 'receipt', relation: 'Its invoices', count: 'Vendor Bill Count', to: 'invoicing.bills', where: [kinds('Vendor Bill', 'Vendor Credit Note'), its('Customer / Vendor', "Customer's company key")] }];
const tab = (label) => contactForm.tabs.find((t) => t.label === label);
const form = {
  ...contactForm, stats,
  tabs: [
    tab('Contacts'),
    { ...tab('Sales & Purchase'), groups: [...tab('Sales & Purchase').groups.slice(0, 3), { title: 'Misc', fields: ['Industry', 'Reference'] }] },
    { label: 'Invoicing', list: 'Bank Accounts', count: false, columns: ['Account Number', 'Bank', 'Holder Name', 'BIC/SWIFT', 'Trust Bank Account|Trusted'], sort: 'Sequence', empty: 'No bank account yet. Press Edit to add one.', groups: [
      { title: 'E-Invoicing', fields: ['Malaysian TIN', 'ID Type', 'ID Number', { f: 'Tin Validation State', label: 'TIN Validation', if: [['Tin Validation State', 'set']] }, 'Ind. Classification', { f: 'SST', if: [['SST', 'set']] }, { f: 'TTx', if: [['TTx', 'set']] }] },
      { title: 'Accounting Entries', fields: ['Account Receivable', 'Account Payable'] },
      { title: 'Credit Limits', fields: [{ f: 'Total Receivable', widget: 'money' }, { f: 'Still to Invoice', widget: 'money' }, 'Partner Limit', { f: 'Credit Limit', widget: 'money', if: [['Partner Limit', '=', true]] }] }] },
    { ...tab('Notes'), groups: [{ title: 'Warnings', fields: [{ f: 'Message for Sales Order', label: 'On sales orders' }, { f: 'Message for Purchase Order', label: 'On purchase orders' }, { f: 'Message for Stock Picking', label: 'On transfers' }] }] }],
};
const window = (title, ws, sort, columns, o) => ({ title, ws, sort, open: 'window', list: { columns }, ...o });

export default {
  key: 'contacts', name: 'Contacts', color: '#2C8C99', home: 'contacts',
  menus: [
    { label: 'Contacts', action: 'contacts' },
    { label: 'Configuration', items: ['contactTags', 'industries', { label: 'Localization', items: ['countries', 'states', 'countryGroups', 'msicCodes'] }, { label: 'Bank Accounts', items: ['bankAccounts'] }, { label: 'Import', items: ['common.importCheck'] }] },
  ],
  actions: {
    contacts: {
      ...contacts, title: 'Contacts', form, sort: 'Display Name',
      kanban: { ...contacts.kanban, lines: ['Job Position', { f: 'City', icon: 'home' }, { f: 'Country', icon: 'flag' }, { f: 'Email', icon: 'mail' }, { f: 'Phone', icon: 'phone' }] },
      search: { ...contacts.search, fields: [...contacts.search.fields, 'Tax ID', 'Reference'], filters: [...contacts.search.filters, '-', { label: 'MyInvois Details Missing', domain: [['Company', 'not set'], { or: [['ID Number', 'not set'], { and: [['Malaysian TIN', 'not set'], ['Tax ID', 'not set']] }] }] }], groupBy: [...contacts.search.groupBy, 'Tags'] },
    },
    contactTags: window('Contact Tags', 'Contact Tags', 'Complete Name', ['Complete Name|Name', 'Category|Parent Tag', 'Color'], { active: 'Active', search: { fields: ['Complete Name|Tag'], groupBy: ['Category|Parent Tag'] } }),
    industries: window('Industries', 'Industries', 'Name', ['Name', 'Full Name'], { active: 'Active' }),
    countries: window('Countries', 'Countries', 'Country Name', ['Country Name', 'Country Code', 'Phone Prefix|Country Calling Code', { f: 'Vat Label', optional: 'hide' }, { f: 'Zip', optional: 'hide' }, { f: 'State Required', optional: 'hide' }], { search: { fields: ['Country Name|Country', 'Country Code'] } }),
    states: window('Fed. States', 'States', ['Country', 'State Name'], ['State Name', 'State Code', 'Country'], { search: { fields: ['State Name|State', 'State Code', 'Country'], filters: [{ label: 'Malaysia', domain: [['Country', '=', 'Malaysia']] }], groupBy: ['Country'] } }),
    countryGroups: window('Country Group', 'Country Groups', 'Group Name', ['Group Name', 'Code', 'Countries']),
    msicCodes: window('MSIC Codes', 'MSIC Codes', 'Code', ['Code', 'Name'], { search: { fields: ['Code', 'Name'] } }),
    bankAccounts: window('Bank Accounts', 'Bank Accounts', 'Account Number', ['Account Number', 'Bank', 'Account Holder', { f: 'Holder Name', optional: 'hide' }, { f: 'BIC/SWIFT', optional: 'show' }, 'Trust Bank Account|Trusted', { f: 'Journal', optional: 'show' }], { active: 'Active', search: { fields: ['Account Number', 'Bank', 'Account Holder'], filters: [{ label: 'Trusted', domain: [['Trust Bank Account', '=', true]] }, { label: 'To Check', domain: [['Trust Bank Account', '=', false]] }], groupBy: ['Account Holder', 'Bank'] }, empty: { title: 'Create a Bank Account', help: 'From here you can manage all bank accounts linked to you and your contacts.' } }),
  },
};
