// THIS EMAIL: a pro-forma invoice for a quotation or an order
var order = /Sales Order|df9b6145-8288-489c-b823-e572fd22a5cb/.test(text(input.status));                                  // its label, or its key
var words = text(input.body)
  .replace(/Your pro-forma invoice for (order|quotation) (\S+)( \([^\n]*\))? amounting in [^\n]+? is attached\./, 'Here is the pro-forma invoice for your $1 $2.')
  .replace('Do not hesitate to contact us if you have any questions.', ASK);
output = { html: design({
  company: input.company, email: input.company_email, phone: input.phone, address: input.address, words: words + '\n\n' + text(input.signature),
  title: 'Pro-forma invoice ' + text(input.number), preview: 'Your pro-forma invoice for ' + text(input.amount) + '.',
  facts: [['Total', input.amount, 1], [order ? 'Delivery date' : 'Valid until', day(order ? input.delivery : input.expiration)], ['Your reference', input.reference]],
  files: pdf('pro-forma invoice') }) };
