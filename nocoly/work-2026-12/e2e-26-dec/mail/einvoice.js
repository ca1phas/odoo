// THIS EMAIL: the answer to a till customer who asked for an e-invoice: it cannot be made, or it takes longer
var ref = flat(input.ref), known = /^[\w\/ .-]{3,40}$/.test(ref), unknown = /We found no receipt/.test(text(input.body));          // unknown: whoever asks must not learn the date of a receipt he only guessed
var words = text(input.body).replace(/^Dear [^\n]*,/, 'Hello,').replace(/Thank you for asking for an e-invoice for receipt [^\n]*\.\n\n/, 'Thank you for asking for an e-invoice. ')
  .replace('We found no receipt with this number and code. Please check both on your receipt and ask again.', 'We could not find a receipt with this number and code. Please check both on your receipt, then ask again.')
  .replace('This is the receipt of a refund. Please ask the shop for its credit note.', 'This receipt is for a refund. Please ask the shop for the credit note instead.')
  .replace('This receipt is already part of a consolidated e-invoice, so it can no longer have an e-invoice of its own.', 'The shop has already put this receipt into one e-invoice together with other sales, so it can no longer have an e-invoice of its own.')
  .replace('An e-invoice can be asked for until the end of the month of the purchase.', 'You can ask for one until the end of the month in which you bought. For this receipt, that time has passed.')
  .replace('We could not finish your e-invoice yet. The shop will look at it and contact you.', 'We could not finish it yet. The shop will look into it and contact you.')
  .replace(/\n\nBest regards,(\n[^\n]*)?$/, '') + '\n\n' + ASK;
output = { html: design({
  company: flat(input.company) || 'The shop', email: flat(input.company_email), phone: flat(input.phone), address: flat(input.address), words: words,
  title: known ? 'E-invoice for receipt ' + ref : 'Your e-invoice', preview: 'About the e-invoice you asked for.',
  facts: [['Receipt date', unknown ? '' : day(flat(input.date))], ['Invoice', flat(input.invoice)], ['Receipt code you gave', unknown && flat(input.code) !== '-' ? flat(input.code).slice(0, 20) : '']] }) };
