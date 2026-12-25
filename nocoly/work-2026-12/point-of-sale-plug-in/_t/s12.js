const pk = await api.find('Packaging Barcodes', '95512345', ['Barcode', 'Product', 'Unit', 'Quantity'].filter(f => has('Packaging Barcodes', f))); log(J(pk));
const pr = await api.find('POS Presets', 'TEST UAT POS', ['Preset Label', 'Return Mode', 'Manage Orders by Time', 'Slots per Interval', 'Interval (Minutes)', 'Work from', 'Work to', 'Days of Week', 'Linked POS Terminals']); log(J(pr));
const v = await api.find('Product Variants', 'TEST UAT POS', ['Display Name', 'Barcode', 'Internal Reference', 'On Hand']); log(J(v.map(x => [x['Display Name'], x.Barcode, x['On Hand']])));
