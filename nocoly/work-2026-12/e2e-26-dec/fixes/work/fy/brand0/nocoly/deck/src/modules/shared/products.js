// Products and variants as Sales, Purchase and Inventory show them.
const stock = [['Location Category', 'in', ['Internal', 'Transit']], ['On Hand', '!=', 0]]; const sold = [['Display Type', '=', 'Product'], ['Order Status', '=', 'Sales Order']]; const goods = [['Product Type', '=', 'Goods']];
export const productForm = {
  title: 'Name', image: 'Image', tags: 'Tags', subtitle: ['Internal Reference'],
  buttons: { more: ['Archive', 'Unarchive', 'Compute Cost from Bill'] },
  ribbons: [{ label: 'Archived', tone: 'danger', when: [['Active', '=', false]] }],
  stats: [{ label: 'Variants', icon: 'layers', relation: 'Variants', to: 'sales.variants' }, { label: 'On Hand', icon: 'box', field: 'On Hand', if: goods, always: true, ws: 'Stock', where: [['Product', '=', '$Variants'], ...stock], to: 'inventory.locationsReport' }, { label: 'Forecasted', icon: 'trend', field: 'Forecasted', if: goods, always: true }, { label: 'Sold', icon: 'trend', field: 'Sold', always: true, ws: 'Order Lines', where: [['Product Template', '=', '$id'], ...sold], to: 'sales.analysis' }],
  groups: [
    ['Product Type', 'Invoicing Policy', { f: 'Track Service', if: [['Product Type', '=', 'Service']] }, { f: 'Create on Order', if: [['Product Type', '=', 'Service']] }, 'Unit', 'Sales', 'Purchase'],
    ['Sales Price', 'Sales Taxes', 'Cost', 'Purchase Taxes', 'Category', 'Internal Reference', 'Malaysian classification code|Classification code'],
  ],
  tabs: [
    { label: 'Attributes & Variants', list: 'Attributes', columns: ['Attribute', 'Values'], empty: 'This product has no variants.', count: false },
    { label: 'Sales', groups: [{ title: 'Sales', fields: ['Packagings', 'Available in POS', 'Point of Sale Category'] }, { title: 'Sales Description', fields: ['Sales Description|Description', 'Sales Order Line Warning|Warning'] }] },
    { label: 'Purchase', list: 'Vendors', groups: [{ title: 'Purchase Description', fields: ['Purchase Description|Description', 'Control Policy'] }], empty: 'No vendor yet.' },
    { label: 'Inventory', groups: [{ title: 'Operations', fields: ['Routes'] }, { title: 'Logistics', fields: ['Weight', 'Volume', 'Delivery Time'] }] },
    { label: 'Accounting', groups: [{ title: 'Receivables', fields: ['Income Account'] }, { title: 'Payables', fields: ['Expense Account'] }] },
    { label: 'Notes', html: 'Internal Notes', blank: 'Internal notes...' },
  ],
};
export const products = {
  ws: 'Products', views: ['kanban', 'list'], active: 'Active', sort: 'Name',
  list: { columns: ['Name', { f: 'Internal Reference', optional: 'show' }, { f: 'Tags', optional: 'hide' }, 'Sales Price', { f: 'Cost', optional: 'show' }, { f: 'Category', optional: 'show' }, { f: 'Product Type', optional: 'hide' }, { f: 'On Hand', optional: 'show' }, { f: 'Forecasted', optional: 'hide' }, { f: 'Unit', optional: 'show' }] },
  kanban: { image: 'Image', title: 'Name', lines: ['Internal Reference', { f: 'Sales Price', label: 'Price', showLabel: true }, { f: 'On Hand', showLabel: true, if: [['Product Type', '=', 'Goods']] }], tags: 'Tags' },
  search: {
    fields: ['Name', 'Internal Reference', 'Category', 'Tags'],
    filters: [{ label: 'Goods', domain: [['Product Type', '=', 'Goods']] }, { label: 'Services', domain: [['Product Type', '=', 'Service']] }, { label: 'Combo', domain: [['Product Type', '=', 'Combo']] }, '-', { label: 'Can be Sold', domain: [['Sales', '=', true]] }, { label: 'Can be Purchased', domain: [['Purchase', '=', true]] }, { label: 'Available in POS', domain: [['Available in POS', '=', true]] }, '-', { label: 'Favorites', domain: [['Favorite', '=', true]] }],
    groupBy: ['Product Type', 'Category', 'Unit'],
  },
  form: productForm, empty: { title: 'Create a new product', help: 'You must define a product for everything you sell or purchase, whether it is a storable product, a consumable or a service.' },
};
export const variants = {
  ws: 'Product Variants', views: ['list', 'kanban'], active: 'Active', sort: 'Display Name',
  list: { columns: [{ f: 'Internal Reference', optional: 'show' }, 'Display Name|Name', { f: 'Variant Values', optional: 'show' }, 'Sales Price', { f: 'Cost', optional: 'show' }, 'On Hand', { f: 'Forecasted', optional: 'show' }, { f: 'Unit', optional: 'show' }, { f: 'Barcode', optional: 'hide' }] },
  kanban: { image: 'Variant Image', title: 'Display Name', lines: ['Variant Values', { f: 'Sales Price', label: 'Price', showLabel: true }, { f: 'On Hand', showLabel: true }] },
  search: { fields: ['Display Name|Product', 'Internal Reference', 'Barcode'], filters: [{ label: 'Goods', domain: [['Product Type', '=', 'Goods']] }, { label: 'Services', domain: [['Product Type', '=', 'Service']] }, '-', { label: 'Available', domain: [['On Hand', '>', 0]] }, { label: 'Negative Stock', domain: [['On Hand', '<', 0]] }], groupBy: ['Product', 'Product Type'] },
  form: {
    title: 'Display Name', image: 'Variant Image', subtitle: ['Internal Reference'], ribbons: [{ label: 'Archived', tone: 'danger', when: [['Active', '=', false]] }], stats: [
      { label: 'On Hand', icon: 'box', field: 'On Hand', if: goods, always: true, ws: 'Stock', where: [['Product', '=', '$id'], ...stock], to: 'inventory.locationsReport' }, { label: 'Forecasted', icon: 'trend', field: 'Forecasted', if: goods, always: true }, { label: 'Moves', icon: 'swap', if: goods, ws: 'Stock Move Lines', where: [['Product', '=', '$id'], ['Status', '=', 'Done']], to: 'inventory.movesHistory' },
      { label: 'Reordering Rules', icon: 'refresh', if: goods, ws: 'Reordering Rules', where: [['Product', '=', '$id'], ['Active', '=', true]], to: 'inventory.replenishment' }, { label: 'Sold', icon: 'trend', field: 'Sold', always: true, ws: 'Order Lines', where: [['Product', '=', '$id'], ...sold], to: 'sales.analysis' }],
    buttons: { primary: ['Replenish'], more: ['Archive', 'Unarchive'] }, groups: [['Product', 'Variant Values', 'Product Type', 'Unit', 'Barcode'], ['Sales Price', 'Cost', 'Weight', 'Volume', 'Total Value']], tabs: [{ label: 'Packaging', list: 'Packaging Barcodes', groups: [['Extra Packagings']] }],
  },
};
