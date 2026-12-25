_errs.length = 0; log(await openReg()); const f = vf();
const pk = await api.find('Packaging Barcodes', 'TEST UAT POS', ['Barcode', 'Product', 'Packaging', 'Unit']).catch(e => e.message); log(J(pk).slice(0, 600));
log(errsNow());
