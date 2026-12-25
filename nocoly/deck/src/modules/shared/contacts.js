// Contacts as every module shows them: customers in CRM and Sales, vendors in Purchase, people in Contacts.
export const contactForm = {
  title: ['Name', 'Display Name'], image: 'Image', person: true, over: ['Company'], tags: 'Tags',
  buttons: { primary: ['Schedule Activity', 'Statement of Account'], more: ['Launch Plan', 'Merge Contacts', 'Archive', 'Unarchive', 'Validate'] },
  stats: [
    { label: 'Opportunities', icon: 'star', relation: 'Its opportunities', count: 'Opportunity Count', to: 'crm.pipeline', where: { or: [['Contact', '=', '$id'], ["Contact's company key", '=', '$id']] }, always: true },
    { label: 'Sales', icon: 'dollar', relation: 'Its orders', count: 'Sales Order Count', to: 'sales.orders', where: { or: [['Customer', '=', '$id'], ["Customer's company key", '=', '$id']] }, always: true },
    { label: 'Purchases', icon: 'cart', relation: 'Its purchase orders', count: 'Purchase Order Count', to: 'purchase.orders' },
    { label: 'Invoiced', icon: 'file', relation: 'Its invoices', field: 'Total Invoiced', to: 'invoicing.invoices', always: true },
  ],
  ribbons: [{ label: 'Archived', tone: 'danger', when: [['Active', '=', false]] }],
  groups: [
    ['Address Type', 'Street', { f: 'Street 2', if: [['Street 2', 'set']] }, 'City', 'State', 'ZIP', 'Country', 'Tax ID'],
    ['Job Position', 'Phone', 'Email', 'Website', 'Company ID', 'Reference'],
  ],
  tabs: [
    { label: 'Contacts', list: 'Contacts', columns: ['Name', 'Address Type', 'Job Position', 'Email', 'Phone', 'City'], empty: 'No contact or address yet.' },
    { label: 'Sales & Purchase', groups: [
      { title: 'Sales', fields: ['Salesperson', 'Pricelist', 'Customer Payment Terms|Payment Terms', 'Customer Payment Method|Payment Method', 'Delivery Method'] },
      { title: 'Purchase', fields: ['Buyer', 'Vendor Payment Terms|Payment Terms', 'Vendor Payment Method|Payment Method', 'Supplier Currency'] },
      { title: 'Fiscal Information', fields: ['Fiscal Position', 'Incoterm', 'Incoterm Location'] },
      { title: 'Misc', fields: ['Industry', 'Malaysian TIN', 'ID Type', 'ID Number', 'Ind. Classification'] }] },
    { label: 'Invoicing', groups: [{ title: 'Accounts', fields: ['Account Receivable', 'Account Payable'] }, { title: 'Credit Limits', fields: ['Total Receivable|Total Receivable', 'Partner Limit', { f: 'Credit Limit', widget: 'money' }] }] },
    { label: 'Notes', html: 'Notes', blank: 'Internal notes...' },
  ],
};
export const contacts = {
  ws: 'Contacts', views: ['kanban', 'list'], active: 'Active', sort: 'Name',
  list: { columns: ['Display Name|Name', 'Phone', 'Email', { f: 'Salesperson', optional: 'show' }, '@activity', { f: 'City', optional: 'show' }, { f: 'State', optional: 'hide' }, { f: 'Country', optional: 'show' }, { f: 'Tags', optional: 'hide' }, { f: 'Tax ID', optional: 'hide' }] },
  kanban: { image: 'Image', person: true, title: 'Display Name', lines: ['Job Position', { f: 'City', icon: 'flag' }, { f: 'Email', icon: 'mail' }, { f: 'Phone', icon: 'phone' }], tags: 'Tags', activity: true },
  search: {
    fields: ['Name', 'Email', 'Phone', 'Company', 'Tags', 'Salesperson'],
    filters: [{ label: 'Individuals', domain: [['Company', 'set']] }, { label: 'Companies', domain: [['Company', 'not set']] }, '-', { label: 'Customers', domain: [['Sales Order Count', '>', 0]] }, { label: 'Vendors', domain: [['Purchase Order Count', '>', 0]] }, '-', { label: 'My Contacts', domain: [['Salesperson', '=', 'me']] }],
    groupBy: ['Salesperson', 'Company', 'Country', 'State', 'Industry', 'Address Type'],
  },
  form: contactForm, empty: { title: 'Create a contact in your address book', help: 'You can follow everything about a contact from one place.' },
};
