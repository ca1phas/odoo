// THIS EMAIL: a request for quotation, a purchase order, or a reminder of its delivery, to a vendor
var kind = text(input.kind), number = text(input.number) || 'n/a', date = day(input.arrival), name = { rfq: 'Request for quotation ', po: 'Purchase order ', reminder: 'Delivery reminder ' }[kind];
var amount = kind === 'rfq' ? '' : money(num(input.total), input.symbol);
var words = text(input.body).replace(/^Dear [^\n]*,/, 'Hello,')
  .replace(/Here is in attachment a request for quotation [^\n]+\./, function () { return 'Here is our request for quotation ' + number + '. Please send us your prices and delivery times.'; })
  .replace(/Here is in attachment a purchase order [^\n]+\.(\n\nThe receipt is expected for [^\n]+\.\n\nCould you please acknowledge the receipt of this order\?)?/, function (_, ask) { return 'Here is our purchase order ' + number + '.' + (ask ? ' Please confirm that you have received it.' : ''); })
  .replace(/Here is a reminder that the delivery of the purchase order [^\n]+ is expected for [^\n]+\.\n\nCould you please confirm it will be delivered on time\? An answer to this email is enough\./, function () {
    return date ? 'This is a friendly reminder of our purchase order ' + number + '. Please confirm that it will be delivered on time.' : 'Our purchase order ' + number + ' has no delivery date yet. Please tell us when you will deliver it.'; })
  .replace(/\n\nIf you have any questions, please do not hesitate to contact us\.(\n\nBest regards,)?/, '')
  .replace(/(\n\n--\n[\s\S]*)?$/, '\n\n' + ASK + '$1');
output = { html: design({
  company: input.company, email: input.company_email, phone: input.phone, address: input.address, words: words,
  title: name + number, preview: kind === 'rfq' ? 'Please send us your prices and delivery times.' : kind === 'po' ? 'Our purchase order for ' + amount + '.' : date ? 'Will it be delivered on ' + date + '?' : 'When will you deliver it?',
  facts: [['Total', amount, 1], ['Delivery date', date], ['Your reference', input.reference]], files: pdf(kind === 'rfq' ? 'request for quotation' : 'purchase order') }) };
