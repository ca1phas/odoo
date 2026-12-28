// THIS EMAIL: a quotation, or the confirmation of an order
var order = text(input.kind) === 'order', signing = /https?:\/\//.test(text(input.view)) && !order;
var words = text(input.body)
  .replace(/Your quotation (\S+) amounting in ([^\n]+?) is ready for review\./, signing ? 'Your quotation $1 is ready. Please look through it, and sign it online when everything is right.' : 'Your quotation $1 is ready for your review.')
  .replace(/Your order (\S+) amounting in ([^\n]+?) has been confirmed\.\nThank you for your trust!/, 'Thank you for your order. We have confirmed $1 and are getting it ready.')
  .replace('Do not hesitate to contact us if you have any questions.', 'Do you have a question, or should something be changed? Just reply to this email.');
output = { html: design({
  company: input.company, email: input.company_email, phone: input.phone, address: input.address, words: words + '\n\n' + text(input.signature),
  title: (order ? 'Order ' : 'Quotation ') + text(input.number) + (order ? ' is confirmed' : ''), button: signing ? 'Review and sign' : '',
  preview: (order ? 'Your order over ' : 'Your quotation over ') + text(input.amount) + (signing ? '. Review and sign it online.' : ''),
  facts: [[order ? 'Order total' : 'Total', input.amount, 1], [order ? 'Delivery date' : 'Valid until', day(order ? input.delivery : input.expiration)], ['Your reference', input.reference]],
  files: 'The ' + (order ? 'order confirmation' : 'quotation') + ' is attached as a PDF.' }) };
